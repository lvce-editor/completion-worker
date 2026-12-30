import { expect, test } from '@jest/globals'
import { EditorWorker } from '@lvce-editor/rpc-registry'
import { getCompletionAnchorX } from '../src/parts/GetCompletionAnchorX/GetCompletionAnchorX.ts'

test('anchors the popup so that its labels start at the word start', async () => {
  const mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.getCursorXAtColumn': () => 100,
  })
  EditorWorker.set(mockEditorRpc)

  expect(await getCompletionAnchorX(3, 2, 8, 'content', 175)).toBe(73)
  expect(mockEditorRpc.invocations).toStrictEqual([['Editor.getCursorXAtColumn', 3, 2, 1]])
})

test('measures the cursor column when there is no word', async () => {
  const mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.getCursorXAtColumn': () => 100,
  })
  EditorWorker.set(mockEditorRpc)

  expect(await getCompletionAnchorX(3, 2, 8, '', 175)).toBe(73)
  expect(mockEditorRpc.invocations).toStrictEqual([['Editor.getCursorXAtColumn', 3, 2, 8]])
})

test('falls back to the cursor position for an older editor worker', async () => {
  const mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.getCursorXAtColumn': () => {
      throw new Error('unknown command')
    },
  })
  EditorWorker.set(mockEditorRpc)

  expect(await getCompletionAnchorX(3, 2, 8, 'content', 175)).toBe(175)
})
