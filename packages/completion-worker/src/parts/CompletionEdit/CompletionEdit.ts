import type { Change } from '../Change/Change.ts'
import type { CompletionTabStop } from '../CompletionTabStop/CompletionTabStop.ts'

export interface CompletionEdit {
  readonly changes: readonly Change[]
  readonly selectionChanges: Uint32Array | undefined
  /**
  Ranges in the document after the edit, in the order in which the tab key visits them.
  */
  readonly tabStops?: readonly CompletionTabStop[]
}
