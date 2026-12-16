import type { CompletionState } from '../CompletionState/CompletionState.ts'
import { getScrollBarState } from '../GetScrollBarState/GetScrollBarState.ts'
import { getVisibleItems } from '../GetVisibleCompletionItems/GetVisibleCompletionItems.ts'

const visibleItemInputs = ['deltaY', 'focusedIndex', 'itemHeight', 'items', 'maxLineY', 'minLineY'] as const

// Runs after every state transition (see CompletionStates.wrapListCommand and WrapCompletionRequest),
// so the derived scrollbar values stored in state always match height, items and deltaY.
export const updateVisibleItems = (oldState: CompletionState, newState: CompletionState): CompletionState => {
  const scrollBarState = getScrollBarState(newState)
  if (visibleItemInputs.every((key) => oldState[key] === newState[key])) {
    return { ...newState, ...scrollBarState }
  }
  const { deltaY, focusedIndex, itemHeight, items, maxLineY, minLineY } = newState
  return {
    ...newState,
    ...scrollBarState,
    visibleItems: getVisibleItems(items, itemHeight, minLineY, maxLineY, focusedIndex, deltaY),
  }
}
