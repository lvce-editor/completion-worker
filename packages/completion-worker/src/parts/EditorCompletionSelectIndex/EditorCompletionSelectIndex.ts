import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import type { CompletionState } from '../CompletionState/CompletionState.ts'
import * as Select from '../Select/Select.ts'

export const selectIndex = async (state: CompletionState, index: number): Promise<CompletionState> => {
  const { items } = state
  // index comes from the renderer and can be out of range
  const completionItem = items[index] as CompletionItem | undefined
  if (!completionItem) {
    return state
  }
  return Select.select(state, completionItem)
}
