import { expect, test } from '@jest/globals'
import { EditorWorker } from '@lvce-editor/rpc-registry'
import { applyEdit } from '../src/parts/ApplyEdit/ApplyEdit.ts'

test('applyEdit - sends the tab stops together with the changes', async () => {
  using editorRpc = EditorWorker.registerMockRpc({
    'Editor.applyEdit2': () => undefined,
  })
  const selectionChanges = new Uint32Array([0, 4, 0, 5])
  const tabStops = [{ endOffset: 5, startOffset: 4 }]

  await applyEdit(1, { changes: [], selectionChanges, tabStops })

  expect(editorRpc.invocations).toStrictEqual([['Editor.applyEdit2', 1, [], selectionChanges, tabStops]])
})
