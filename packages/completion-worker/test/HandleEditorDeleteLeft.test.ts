import { test, expect } from '@jest/globals'
import { EditorWorker } from '@lvce-editor/rpc-registry'
import type { CompletionItem } from '../src/parts/CompletionItem/CompletionItem.ts'
import type { CompletionState } from '../src/parts/CompletionState/CompletionState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleEditorDeleteLeft } from '../src/parts/HandleEditorDeleteLeft/HandleEditorDeleteLeft.ts'

test('handleEditorDeleteLeft returns state with updated items when focused item has matches', async () => {
  const item: CompletionItem = { flags: 0, kind: 1, label: 'test', matches: [0, 1, 2], replacementRange: undefined, snippet: undefined }
  const state: CompletionState = {
    ...createDefaultState('test-application'),
    focusedIndex: 0,
    items: [item],
    unfilteredItems: [item],
    width: 400,
  }
  using mockRpc = EditorWorker.registerMockRpc({
    'Editor.getCompletionContext': () => ({ wordBefore: 'test' }),
    'Editor.getCursorXAtColumn': () => 100,
    'Editor.getPositionAtCursor': () => ({ columnIndex: 4, editorWidth: 180, editorX: 80, rowIndex: 0, x: 100, y: 200 }),
  })

  const result = await handleEditorDeleteLeft(state)
  expect(result.items).toBeDefined()
  expect(result.width).toBe(180)
  expect(result.x).toBe(80)

  expect(mockRpc.invocations).toStrictEqual([
    ['Editor.getPositionAtCursor', 0],
    ['Editor.getCompletionContext', 0, false],
    ['Editor.getCursorXAtColumn', 0, 0, 0],
  ])
})

test('handleEditorDeleteLeft returns state with updated items when focused item has no matches', async () => {
  const item: CompletionItem = { flags: 0, kind: 1, label: 'test', matches: [], replacementRange: undefined, snippet: undefined }
  const state: CompletionState = {
    ...createDefaultState('test-application'),
    focusedIndex: 0,
    items: [item],
  }
  using mockRpc = EditorWorker.registerMockRpc({
    'Editor.getCompletionContext': () => ({ wordBefore: 'test' }),
    'Editor.getCursorXAtColumn': () => 100,
    'Editor.getPositionAtCursor': () => ({ columnIndex: 4, rowIndex: 0, x: 100, y: 200 }),
  })

  const result = await handleEditorDeleteLeft(state)
  expect(result.items).toBeDefined()

  expect(mockRpc.invocations).toStrictEqual([
    ['Editor.getPositionAtCursor', 0],
    ['Editor.getCompletionContext', 0, false],
    ['Editor.getCursorXAtColumn', 0, 0, 0],
  ])
})

test('handleEditorDeleteLeft returns state unchanged when focusedIndex is -1', async () => {
  const item: CompletionItem = { flags: 0, kind: 1, label: 'test', matches: [0, 1, 2], replacementRange: undefined, snippet: undefined }
  const state: CompletionState = {
    ...createDefaultState('test-application'),
    focusedIndex: -1,
    items: [item],
  }
  using mockRpc = EditorWorker.registerMockRpc({
    'Editor.getCompletionContext': () => ({ wordBefore: 'test' }),
    'Editor.getCursorXAtColumn': () => 100,
    'Editor.getPositionAtCursor': () => ({ columnIndex: 4, rowIndex: 0, x: 100, y: 200 }),
  })

  const result = await handleEditorDeleteLeft(state)
  expect(result.items).toBeDefined()

  expect(mockRpc.invocations).toStrictEqual([
    ['Editor.getPositionAtCursor', 0],
    ['Editor.getCompletionContext', 0, false],
    ['Editor.getCursorXAtColumn', 0, 0, 0],
  ])
})
