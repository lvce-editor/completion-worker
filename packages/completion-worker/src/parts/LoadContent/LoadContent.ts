import type { CompletionState } from '../CompletionState/CompletionState.ts'
import * as Completions from '../Completions/Completions.ts'
import * as FilterCompletionItems from '../FilterCompletionItems/FilterCompletionItems.ts'
import * as GetCompletionBounds from '../GetCompletionBounds/GetCompletionBounds.ts'
import * as GetCompletionWord from '../GetCompletionWord/GetCompletionWord.ts'
import * as GetPositionAtCursor from '../GetPositionAtCursor/GetPositionAtCursor.ts'

export const loadContent = async (state: CompletionState, automatic?: boolean): Promise<CompletionState> => {
  const { applicationId, automatic: previousAutomatic = false, editorLanguageId, editorUid, itemHeight, maxHeight, version } = state
  const { columnIndex, editorWidth, editorX, rowIndex, x: cursorX, y } = await GetPositionAtCursor.getPositionAtCursor(editorUid)
  const unfilteredItems = await Completions.getCompletions(editorUid, editorLanguageId, applicationId)
  const wordAtOffset = await GetCompletionWord.getCompletionWord(editorUid, editorLanguageId, rowIndex, columnIndex)
  const items = FilterCompletionItems.filterCompletionItems(unfilteredItems, wordAtOffset)
  const maxLineY = Math.min(items.length, 8)
  const focusedIndex = items.length === 0 ? -1 : 0
  const { finalDeltaY, height, width, x } = GetCompletionBounds.getCompletionBounds(items, itemHeight, maxHeight, cursorX, editorX, editorWidth)
  return {
    ...state,
    automatic: automatic ?? previousAutomatic,
    columnIndex,
    finalDeltaY,
    focusedIndex,
    height,
    items,
    leadingWord: wordAtOffset,
    maxLineY,
    rowIndex,
    unfilteredItems,
    version: version + 1,
    width,
    x,
    y,
  }
}
