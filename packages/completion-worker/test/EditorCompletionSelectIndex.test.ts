import { expect, test } from '@jest/globals'
import { EditorWorker, ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { CompletionState } from '../src/parts/CompletionState/CompletionState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.js'
import { selectIndex } from '../src/parts/EditorCompletionSelectIndex/EditorCompletionSelectIndex.js'

test('selectIndex - returns same state when index is -1', async () => {
  const state = createDefaultState('test-application')
  const result = await selectIndex(state, -1)
  expect(result).toBe(state)
})

test.each([1, 2])('selectIndex - ignores stale index %i after the list shrinks', async (index) => {
  using mockRpc = EditorWorker.registerMockRpc({})
  const state: CompletionState = {
    ...createDefaultState('test-application'),
    items: [{ flags: 0, kind: 1, label: 'remaining', matches: [], replacementRange: undefined, snippet: undefined }],
  }

  await expect(selectIndex(state, index)).resolves.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('selectIndex - selects item at given index', async () => {
  using mockRpc = EditorWorker.registerMockRpc({
    'Editor.applyEdit2': () => undefined,
    'Editor.closeWidget2': () => undefined,
    'Editor.getEdits': () => [],
    'Editor.getLines2': () => [''],
    'Editor.getSelections2': () => [0, 0, 0, 0],
  })

  const state: CompletionState = {
    ...createDefaultState('test-application'),
    editorUid: 1,
    items: [
      { flags: 0, kind: 1, label: 'item1', matches: [], replacementRange: undefined, snippet: undefined },
      { flags: 0, kind: 1, label: 'item2', matches: [], replacementRange: undefined, snippet: undefined },
    ],
    leadingWord: '',
  }
  const result = await selectIndex(state, 1)
  expect(result).toBe(state)

  expect(mockRpc.invocations).toStrictEqual([
    ['Editor.getOffsetAtCursor', 1],
    ['Editor.getLines2', 1],
    ['Editor.getSelections2', 1],
    [
      'Editor.applyEdit2',
      1,
      [
        {
          deleted: [''],
          end: { columnIndex: 0, rowIndex: 0 },
          inserted: ['item2'],
          origin: '',
          start: { columnIndex: 0, rowIndex: 0 },
        },
      ],
    ],
    ['Editor.closeWidget2', 1, 3, 'Completions', 9],
  ])
})

test('selectIndex - applies a resolved post-completion selection', async () => {
  using mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.applyEdit2': () => undefined,
    'Editor.closeWidget2': () => undefined,
    'Editor.getLanguageId': () => 'json',
    'Editor.getLines2': () => ['ena'],
    'Editor.getOffsetAtCursor': () => 3,
    'Editor.getSelections2': () => [0, 3, 0, 3],
    'Editor.getUri': () => 'file:///settings.json',
  })
  using mockExtensionManagementRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': () => ({
      selectionRange: { endOffset: 15, startOffset: 11 },
      snippet: '"enabled": true',
    }),
  })
  const state: CompletionState = {
    ...createDefaultState('test-application'),
    editorUid: 1,
    items: [{ flags: 0, kind: 1, label: 'enabled', matches: [], replacementRange: undefined, snippet: undefined }],
    leadingWord: 'ena',
  }

  const result = await selectIndex(state, 0)

  expect(result).toBe(state)
  expect(mockEditorRpc.invocations).toContainEqual([
    'Editor.applyEdit2',
    1,
    [
      {
        deleted: ['ena'],
        end: { columnIndex: 3, rowIndex: 0 },
        inserted: ['"enabled": true'],
        origin: '',
        start: { columnIndex: 0, rowIndex: 0 },
      },
    ],
    new Uint32Array([0, 11, 0, 15]),
  ])
  expect(mockExtensionManagementRpc.invocations).toHaveLength(1)
})

test.each([
  { autoClosingCompletionPairs: { '[': ']' }, inserted: 'items' },
  { autoClosingCompletionPairs: {}, inserted: 'items[]' },
] as const)('selectIndex - applies configured completion pairs $autoClosingCompletionPairs', async ({ autoClosingCompletionPairs, inserted }) => {
  using mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.applyEdit2': () => undefined,
    'Editor.closeWidget2': () => undefined,
    'Editor.getLanguageId': () => 'typescript',
    'Editor.getLines2': () => ['item[0]'],
    'Editor.getOffsetAtCursor': () => 3,
    'Editor.getSelections2': () => [0, 3],
    'Editor.getUri': () => 'file:///test.ts',
  })
  using mockExtensionManagementRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': () => ({ snippet: 'items[]' }),
  })
  const state: CompletionState = {
    ...createDefaultState('test-application'),
    autoClosingCompletionPairs,
    editorUid: 1,
    items: [{ flags: 0, kind: 1, label: 'items', matches: [], replacementRange: undefined, snippet: undefined }],
    leadingWord: 'ite',
  }

  await selectIndex(state, 0)

  expect(mockEditorRpc.invocations).toContainEqual([
    'Editor.applyEdit2',
    1,
    [
      {
        deleted: ['item'],
        end: { columnIndex: 4, rowIndex: 0 },
        inserted: [inserted],
        origin: '',
        start: { columnIndex: 0, rowIndex: 0 },
      },
    ],
  ])
  expect(mockExtensionManagementRpc.invocations).toHaveLength(1)
})
