import { expect, test } from '@jest/globals'
import { EditorWorker, ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { CompletionItem } from '../src/parts/CompletionItem/CompletionItem.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { select } from '../src/parts/Select/Select.ts'

const createItem = (label: string, providerExtensionId: string): CompletionItem => ({
  flags: 0,
  kind: 1,
  label,
  matches: [],
  providerExtensionId,
  replacementRange: undefined,
  snippet: undefined,
})

const registerEditor = (): ReturnType<typeof EditorWorker.registerMockRpc> =>
  EditorWorker.registerMockRpc({
    'Editor.applyEdit2': () => undefined,
    'Editor.closeWidget2': () => undefined,
    'Editor.getLanguageId': () => 'xyz',
    'Editor.getLines2': () => [''],
    'Editor.getOffsetAtCursor': () => 0,
    'Editor.getSelections2': () => [0, 0, 0, 0],
    'Editor.getUri': () => 'file:///test.xyz',
  })

const getInsertedTexts = (invocations: readonly (readonly unknown[])[]): readonly unknown[] =>
  invocations
    .filter(([method]) => method === 'Editor.applyEdit2')
    .map((invocation) => (invocation[2] as readonly { readonly inserted: unknown }[])[0].inserted)

test.each(['resolves', 'rejects'] as const)('select ignores an older item that %s after a newer one was applied', async (outcome) => {
  using editorRpc = registerEditor()
  const older = Promise.withResolvers<unknown>()
  const newer = Promise.withResolvers<unknown>()
  using extensionRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': (...args: readonly unknown[]) => (args[4] === 'older' ? older.promise : newer.promise),
  })
  const state = { ...createDefaultState('test-application'), editorUid: 1 }
  const olderSelection = select(state, createItem('older', 'one'))
  const newerSelection = select(state, createItem('newer', 'two'))
  newer.resolve({ snippet: 'newer resolved' })
  await newerSelection
  if (outcome === 'resolves') {
    older.resolve({ snippet: 'older resolved' })
  } else {
    older.reject(new Error('older failed'))
  }
  await olderSelection

  expect(getInsertedTexts(editorRpc.invocations)).toStrictEqual([['newer resolved']])
  expect(editorRpc.invocations.filter(([method]) => method === 'Editor.closeWidget2')).toHaveLength(1)
  expect(extensionRpc.invocations.map((invocation) => invocation[6])).toStrictEqual([createItem('older', 'one'), createItem('newer', 'two')])
})

test('select ignores an older item that is resolved before the newer one', async () => {
  using editorRpc = registerEditor()
  const newer = Promise.withResolvers<unknown>()
  using _extensionRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': (...args: readonly unknown[]) => (args[4] === 'older' ? { snippet: 'older resolved' } : newer.promise),
  })
  const state = { ...createDefaultState('test-application'), editorUid: 1 }
  const olderSelection = select(state, createItem('older', 'one'))
  const newerSelection = select(state, createItem('newer', 'two'))
  await olderSelection
  expect(getInsertedTexts(editorRpc.invocations)).toStrictEqual([])
  newer.resolve({ snippet: 'newer resolved' })
  await newerSelection
  expect(getInsertedTexts(editorRpc.invocations)).toStrictEqual([['newer resolved']])
})

test('select applies the items of different editors independently', async () => {
  using editorRpc = registerEditor()
  using _extensionRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': (...args: readonly unknown[]) => ({ snippet: args[4] }),
  })
  const state = createDefaultState('test-application')
  await Promise.all([select({ ...state, editorUid: 1 }, createItem('a', 'one')), select({ ...state, editorUid: 2 }, createItem('b', 'one'))])
  expect(getInsertedTexts(editorRpc.invocations)).toStrictEqual([['a'], ['b']])
})
