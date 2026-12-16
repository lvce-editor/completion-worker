import type { CompletionState } from '../CompletionState/CompletionState.ts'
import * as GetScrollBarSize from '../GetScrollBarSize/GetScrollBarSize.ts'
import * as GetScrollBarTop from '../GetScrollBarTop/GetScrollBarTop.ts'

const minimumScrollBarHeight = 20

export const getScrollBarState = (state: CompletionState): { readonly scrollBarHeight: number; readonly scrollBarTop: number } => {
  const { deltaY, height, itemHeight, items } = state
  const contentHeight = items.length * itemHeight
  return {
    scrollBarHeight: GetScrollBarSize.getScrollBarSize(height, contentHeight, minimumScrollBarHeight),
    scrollBarTop: GetScrollBarTop.getScrollBarTop(height, contentHeight, deltaY),
  }
}
