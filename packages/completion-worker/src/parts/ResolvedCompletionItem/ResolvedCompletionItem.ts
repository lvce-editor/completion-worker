import type { CompletionSelectionRange } from '../CompletionSelectionRange/CompletionSelectionRange.ts'

export interface ResolvedCompletionItem {
  /**
  Edits outside of the completion range, for example an import statement
  that the accepted completion requires. Offsets refer to the document
  before the completion is applied.
  */
  readonly additionalEdits?: readonly unknown[]
  readonly selectionRange?: CompletionSelectionRange
  readonly snippet?: string
  /**
  Whether the `snippet` of this resolved item contains placeholders.
  */
  readonly snippetPlaceholders?: boolean
}
