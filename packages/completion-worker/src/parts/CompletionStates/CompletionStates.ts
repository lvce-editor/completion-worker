import type { StateTuple } from '@lvce-editor/viewlet-registry'
import * as ViewletRegistry from '@lvce-editor/viewlet-registry'
import type { CompletionState } from '../CompletionState/CompletionState.ts'
import { updateVisibleItems } from '../UpdateVisibleItems/UpdateVisibleItems.ts'

const registry = ViewletRegistry.create<CompletionState>()

export const { clear, dispose, get, set, wrapCommand } = registry

// Entries are removed on dispose, so a lookup by uid can miss.
export const find = (uid: number): StateTuple<CompletionState> | undefined => get(uid)

export const wrapListCommand = <Args extends readonly unknown[]>(
  fn: (state: CompletionState, ...args: Args) => CompletionState,
): ((uid: number, ...args: Args) => Promise<void>) => {
  return registry.wrapCommand((state, ...args: Args) => updateVisibleItems(state, fn(state, ...args)))
}
