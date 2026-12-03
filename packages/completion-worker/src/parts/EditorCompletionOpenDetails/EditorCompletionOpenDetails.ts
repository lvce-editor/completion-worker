import type { CompletionState } from '../CompletionState/CompletionState.ts'

export const openDetails = async (state: CompletionState): Promise<CompletionState> => {
  // TODO ask editor worker to add completion details widget
  return state
}
