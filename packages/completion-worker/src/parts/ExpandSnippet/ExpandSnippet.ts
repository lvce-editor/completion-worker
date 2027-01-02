import { EditorWorker } from '@lvce-editor/rpc-registry'
import type { CompletionTabStop } from '../CompletionTabStop/CompletionTabStop.ts'

export interface ExpandedSnippet {
  /**
  Ranges in the text, in the order in which the tab key visits them.
  */
  readonly tabStops: readonly CompletionTabStop[]
  readonly text: string
}

export const expandSnippet = (snippet: string): Promise<ExpandedSnippet> => {
  return EditorWorker.invoke('Editor.expandSnippet', snippet)
}
