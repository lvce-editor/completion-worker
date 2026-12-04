import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import * as GetCompletionHorizontalBounds from '../GetCompletionHorizontalBounds/GetCompletionHorizontalBounds.ts'
import * as GetFinalDeltaY from '../GetFinalDeltaY/GetFinalDeltaY.ts'
import * as GetListHeight from '../GetListHeight/GetListHeight.ts'

export const getCompletionBounds = (
  items: readonly CompletionItem[],
  itemHeight: number,
  maxHeight: number,
  cursorX: number,
  editorX?: number,
  editorWidth?: number,
): { finalDeltaY: number; height: number; width: number; x: number } => {
  const height = GetListHeight.getListHeight(items.length, itemHeight, maxHeight)
  const { width, x } = GetCompletionHorizontalBounds.getCompletionHorizontalBounds(items, cursorX, editorX, editorWidth)
  const finalDeltaY = GetFinalDeltaY.getFinalDeltaY(height, itemHeight, items.length)
  return { finalDeltaY, height, width, x }
}
