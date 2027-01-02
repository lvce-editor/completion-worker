import { beforeEach, expect, jest, test } from '@jest/globals'
import { EditorWorker, ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import { commandMap } from '../src/parts/CommandMap/CommandMap.ts'
import * as CompletionStates from '../src/parts/CompletionStates/CompletionStates.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { RenderItems } from '../src/parts/DiffType/DiffType.ts'
import { wrapCompletionRequest } from '../src/parts/WrapCompletionRequest/WrapCompletionRequest.ts'

beforeEach(() => {
  CompletionStates.clear()
})

test('newest completion request wins when responses arrive out of order', async () => {
  const state = createDefaultState('test-application')
  const { uid } = state
  CompletionStates.set(uid, state, state)
  const first = Promise.withResolvers<void>()
  const second = Promise.withResolvers<void>()
  const request = wrapCompletionRequest(async (snapshot, label: string, ready: Readonly<Promise<void>>) => {
    await ready
    return { ...snapshot, items: [{ flags: 0, kind: 1, label, matches: [], replacementRange: undefined, snippet: undefined }], maxLineY: 1 }
  })
  const older = request(uid, 'older', first.promise)
  const newer = request(uid, 'newer', second.promise)
  second.resolve()
  await newer
  first.resolve()
  await older
  expect(CompletionStates.get(uid).newState.visibleItems.map((item) => item.label)).toStrictEqual(['newer'])
  expect(CompletionStates.get(uid).oldState).toBe(state)
  CompletionStates.dispose(uid)
})

test('disposal during a pending request cannot recreate completion state', async () => {
  const state = createDefaultState('test-application')
  const { uid } = state
  CompletionStates.set(uid, state, state)
  const ready = Promise.withResolvers<void>()
  let calls = 0
  const request = wrapCompletionRequest(async (snapshot) => {
    calls++
    await ready.promise
    return snapshot
  })
  const pending = request(uid)
  CompletionStates.dispose(uid)
  ready.resolve()
  await pending
  await request(uid)
  expect(CompletionStates.get(uid)).toBeUndefined()
  expect(calls).toBe(1)
})

test('focus and pixel scrolling update the stored visible rows before diff and render', async () => {
  const state = createDefaultState('test-application')
  const { uid } = state
  CompletionStates.set(uid, state, state)
  const request = wrapCompletionRequest(async (snapshot) => ({
    ...snapshot,
    finalDeltaY: 20,
    focusedIndex: 0,
    height: 40,
    items: ['first', 'second', 'third'].map((label) => ({ flags: 0, kind: 1, label, matches: [], replacementRange: undefined, snippet: undefined })),
    maxLineY: 2,
  }))
  await request(uid)
  commandMap['Completions.render2'](uid, commandMap['Completions.diff2'](uid))

  await commandMap['Completions.focusNext'](uid)
  expect(CompletionStates.get(uid).newState.visibleItems.map((item) => item.focused)).toStrictEqual([false, true])
  commandMap['Completions.render2'](uid, commandMap['Completions.diff2'](uid))

  await commandMap['Completions.handleWheel'](uid, 0, 5)
  const { newState } = CompletionStates.get(uid)
  expect([newState.minLineY, newState.maxLineY]).toStrictEqual([0, 3])
  expect(newState.visibleItems.map((item) => item.offsetY)).toStrictEqual([-5, 15, 35])
  expect(commandMap['Completions.diff2'](uid)).toContain(RenderItems)
  CompletionStates.dispose(uid)
})

test.each(['resolves', 'rejects'] as const)('a completion list request that %s late does not replace the newer list', async (outcome) => {
  const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
  using _editorRpc = EditorWorker.registerMockRpc({
    'Editor.getCompletionContext': () => ({ wordBefore: '' }),
    'Editor.getCursorXAtColumn': () => 0,
    'Editor.getLines2': () => [''],
    'Editor.getOffsetAtCursor': () => 0,
    'Editor.getPositionAtCursor': () => ({ columnIndex: 0, rowIndex: 0, x: 0, y: 0 }),
    'Editor.getUri': () => 'file:///test.xyz',
  })
  const older = Promise.withResolvers<readonly unknown[]>()
  const newer = Promise.withResolvers<readonly unknown[]>()
  const responses = [older.promise, newer.promise]
  using extensionRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': () => responses.shift(),
  })
  const state = createDefaultState('test-application')
  const { uid } = state
  CompletionStates.set(uid, state, state)
  const olderRequest = commandMap['Completions.loadContent'](uid)
  const newerRequest = commandMap['Completions.loadContent'](uid)
  newer.resolve([
    { flags: 0, kind: 1, label: 'same', matches: [], providerExtensionId: 'one' },
    { flags: 0, kind: 1, label: 'same', matches: [], providerExtensionId: 'two' },
  ])
  await newerRequest
  if (outcome === 'resolves') {
    older.resolve([{ flags: 0, kind: 1, label: 'older', matches: [] }])
  } else {
    older.reject(new Error('older failed'))
  }
  await olderRequest

  const { items } = CompletionStates.get(uid).newState
  expect(items.map(({ label, providerExtensionId }) => [label, providerExtensionId])).toStrictEqual([
    ['same', 'one'],
    ['same', 'two'],
  ])
  expect(extensionRpc.invocations).toHaveLength(2)
  CompletionStates.dispose(uid)
  consoleErrorSpy.mockRestore()
})
