import type { CompletionState } from '../CompletionState/CompletionState.ts'
import * as FilterCompletionItems from '../FilterCompletionItems/FilterCompletionItems.ts'
import * as GetCompletionAnchorX from '../GetCompletionAnchorX/GetCompletionAnchorX.ts'
import * as GetCompletionFilterContext from '../GetCompletionFilterContext/GetCompletionFilterContext.ts'
import * as GetCompletionHorizontalBounds from '../GetCompletionHorizontalBounds/GetCompletionHorizontalBounds.ts'
import * as GetCompletionWord from '../GetCompletionWord/GetCompletionWord.ts'
import * as GetListHeight from '../GetListHeight/GetListHeight.ts'
import * as GetPositionAtCursor from '../GetPositionAtCursor/GetPositionAtCursor.ts'
import * as LoadContent from '../LoadContent/LoadContent.ts'

export const handleEditorDeleteLeft = async (state: CompletionState): Promise<CompletionState> => {
  const { automatic } = state
  if (automatic) {
    return LoadContent.loadContent(state)
  }
  const { editorLanguageId, editorUid, itemHeight, maxHeight, maxItems, unfilteredItems } = state
  const { columnIndex, editorWidth, editorX, rowIndex, x: cursorX, y } = await GetPositionAtCursor.getPositionAtCursor(editorUid)
  const wordAtOffset = await GetCompletionWord.getCompletionWord(editorUid, editorLanguageId, rowIndex, columnIndex)
  if (!wordAtOffset) {
    return {
      // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- runs through wrapCompletionRequest, which discards the result when the view state changed while this request was pending
      ...state,
      disposed: true,
    }
  }
  const filterContext = await GetCompletionFilterContext.getFilterContext(editorUid, unfilteredItems, rowIndex, columnIndex)
  const items = FilterCompletionItems.filterCompletionItems(unfilteredItems, wordAtOffset, filterContext)
  const newMaxLineY = Math.min(items.length, maxItems)
  const height = GetListHeight.getListHeight(items.length, itemHeight, maxHeight)
  const anchorX = await GetCompletionAnchorX.getCompletionAnchorX(editorUid, rowIndex, columnIndex, wordAtOffset, cursorX)
  const { width, x } = GetCompletionHorizontalBounds.getCompletionHorizontalBounds(items, anchorX, editorX, editorWidth)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- runs through wrapCompletionRequest, which discards the result when the view state changed while this request was pending
    ...state,
    height,
    items,
    leadingWord: wordAtOffset,
    maxLineY: newMaxLineY,
    width,
    x,
    y,
  }
}
