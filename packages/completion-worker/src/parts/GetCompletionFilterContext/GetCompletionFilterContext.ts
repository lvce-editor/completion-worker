import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import type { FilterContext } from '../FilterCompletionItems/FilterCompletionItems.ts'
import * as GetLines from '../GetLines/GetLines.ts'
import * as GetOffsetAtPosition from '../GetOffsetAtPosition/GetOffsetAtPosition.ts'

// Only reads the document when some item has a replacementRange, so that other completions cost no extra request.
export const getFilterContext = async (
  editorUid: number,
  completionItems: readonly CompletionItem[],
  rowIndex: number,
  columnIndex: number,
): Promise<FilterContext | undefined> => {
  if (completionItems.every((completionItem) => completionItem.replacementRange === undefined)) {
    return undefined
  }
  const lines = await GetLines.getLines(editorUid)
  return {
    cursorOffset: GetOffsetAtPosition.getOffsetAtPosition(lines, rowIndex, columnIndex),
    text: lines.join('\n'),
  }
}
