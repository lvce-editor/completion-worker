import { expect, test } from '@jest/globals'
import { EditorWorker } from '@lvce-editor/rpc-registry'
import type { CompletionItem } from '../src/parts/CompletionItem/CompletionItem.ts'
import { getFilterContext } from '../src/parts/GetCompletionFilterContext/GetCompletionFilterContext.ts'

const createItem = (replacementRange: CompletionItem['replacementRange']): CompletionItem => ({
  flags: 0,
  kind: 0,
  label: 'item',
  matches: [],
  replacementRange,
  snippet: undefined,
})

test('getFilterContext does not read the document when no item has a replacementRange', async () => {
  using mockRpc = EditorWorker.registerMockRpc({
    'Editor.getLines2': () => ['line1'],
  })
  const result = await getFilterContext(1, [createItem(undefined)], 0, 2)
  expect(result).toBeUndefined()
  expect(mockRpc.invocations).toStrictEqual([])
})

test('getFilterContext returns the cursor offset and the joined document text', async () => {
  using mockRpc = EditorWorker.registerMockRpc({
    'Editor.getLines2': () => ['const x = 1', 'Auth::ch'],
  })
  const result = await getFilterContext(1, [createItem({ endOffset: 23, startOffset: 20 })], 1, 8)
  expect(result).toStrictEqual({ cursorOffset: 20, text: 'const x = 1\nAuth::ch' })
  expect(mockRpc.invocations).toStrictEqual([['Editor.getLines2', 1]])
})
