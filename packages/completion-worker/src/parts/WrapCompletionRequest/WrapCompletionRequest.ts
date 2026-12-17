import type { CompletionState } from '../CompletionState/CompletionState.ts'
import * as CompletionStates from '../CompletionStates/CompletionStates.ts'
import { updateVisibleItems } from '../UpdateVisibleItems/UpdateVisibleItems.ts'

export const wrapCompletionRequest = <Args extends readonly unknown[]>(fn: (state: CompletionState, ...args: Args) => Promise<CompletionState>) => {
  return async (uid: number, ...args: Args): Promise<void> => {
    const instance = CompletionStates.find(uid)
    if (!instance) {
      return
    }
    // Each request owns a unique snapshot, even when multiple requests start before any finish.
    const pending = { ...instance.newState }
    CompletionStates.set(uid, instance.oldState, pending)
    const result = await fn(pending, ...args)
    const latest = CompletionStates.find(uid)
    if (latest?.newState !== pending) {
      return
    }
    CompletionStates.set(uid, latest.oldState, updateVisibleItems(pending, result))
  }
}
