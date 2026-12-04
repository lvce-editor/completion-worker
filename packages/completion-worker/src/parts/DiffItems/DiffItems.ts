import type { CompletionState } from '../CompletionState/CompletionState.ts'

export const isEqual = (oldState: CompletionState, newState: CompletionState): boolean => {
  return (
    oldState.visibleItems === newState.visibleItems &&
    oldState.deltaY === newState.deltaY &&
    oldState.height === newState.height &&
    oldState.items.length * oldState.itemHeight === newState.items.length * newState.itemHeight
  )
}
