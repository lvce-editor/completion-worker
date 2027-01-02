import type { CompletionState } from '../CompletionState/CompletionState.ts'
import * as FilterCompletionItems from '../FilterCompletionItems/FilterCompletionItems.ts'
import * as GetCompletionAnchorX from '../GetCompletionAnchorX/GetCompletionAnchorX.ts'
import * as GetCompletionContext from '../GetCompletionContext/GetCompletionContext.ts'
import * as GetCompletionFilterContext from '../GetCompletionFilterContext/GetCompletionFilterContext.ts'
import * as GetCompletionHorizontalBounds from '../GetCompletionHorizontalBounds/GetCompletionHorizontalBounds.ts'
import * as GetCompletionWord from '../GetCompletionWord/GetCompletionWord.ts'
import * as GetListHeight from '../GetListHeight/GetListHeight.ts'
import * as LoadContent from '../LoadContent/LoadContent.ts'

export const handleEditorType = async (state: CompletionState): Promise<CompletionState> => {
  const { automatic } = state
  if (automatic) {
    return LoadContent.loadContent(state)
  }
  const { editorLanguageId, editorUid, itemHeight, maxHeight, unfilteredItems } = state
  const {
    columnIndex,
    editorWidth,
    editorX,
    line,
    rowIndex,
    wordBefore = '',
    x: cursorX,
    y,
  } = await GetCompletionContext.getCompletionContext(editorUid, editorLanguageId === 'json' || editorLanguageId === 'jsonc')
  const wordAtOffset = await GetCompletionWord.getCompletionWord(
    editorUid,
    editorLanguageId,
    rowIndex,
    columnIndex,
    () => Promise.resolve(wordBefore),
    line,
  )
  const filterContext = await GetCompletionFilterContext.getFilterContext(editorUid, unfilteredItems, rowIndex, columnIndex)
  const items = FilterCompletionItems.filterCompletionItems(unfilteredItems, wordAtOffset, filterContext)
  const newMinLineY = 0
  const newMaxLineY = Math.min(items.length, 8)
  const height = GetListHeight.getListHeight(items.length, itemHeight, maxHeight)
  const anchorX = await GetCompletionAnchorX.getCompletionAnchorX(editorUid, rowIndex, columnIndex, wordAtOffset, cursorX)
  const { width, x } = GetCompletionHorizontalBounds.getCompletionHorizontalBounds(items, anchorX, editorX, editorWidth)
  const finalDeltaY = items.length * itemHeight - height
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- runs through wrapCompletionRequest, which discards the result when the view state changed while this request was pending
    ...state,
    finalDeltaY,
    height,
    items,
    leadingWord: wordAtOffset,
    maxLineY: newMaxLineY,
    minLineY: newMinLineY,
    width,
    x,
    y,
  }
}
