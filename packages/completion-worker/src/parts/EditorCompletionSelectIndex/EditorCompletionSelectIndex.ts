import type { CompletionState } from '../CompletionState/CompletionState.ts'
import * as Select from '../Select/Select.ts'

export const selectIndex = async (state: CompletionState, index: number): Promise<CompletionState> => {
  const { items } = state
  const completionItem = items[index]
  if (!completionItem) {
    return state
  }
  return Select.select(state, completionItem)
}
