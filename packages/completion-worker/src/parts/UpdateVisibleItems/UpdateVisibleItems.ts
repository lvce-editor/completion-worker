import type { CompletionState } from '../CompletionState/CompletionState.ts'
import { getVisibleItems } from '../GetVisibleCompletionItems/GetVisibleCompletionItems.ts'

const visibleItemInputs = ['deltaY', 'focusedIndex', 'itemHeight', 'items', 'leadingWord', 'maxLineY', 'minLineY'] as const

export const updateVisibleItems = (oldState: CompletionState, newState: CompletionState): CompletionState => {
  if (visibleItemInputs.every((key) => oldState[key] === newState[key])) {
    return newState
  }
  const { deltaY, focusedIndex, itemHeight, items, leadingWord, maxLineY, minLineY } = newState
  return {
    ...newState,
    visibleItems: getVisibleItems(items, itemHeight, leadingWord, minLineY, maxLineY, focusedIndex, deltaY),
  }
}
