export interface CompletionItem {
  // Set for Color completions, for example "#ff6347" for tomato.
  readonly color?: string
  readonly filterText?: string
  readonly flags: number
  readonly kind: number
  readonly label: string
  readonly matches: readonly number[]
  // Set when several extensions provide completions. Must be kept, so that the item is resolved by the same extension.
  readonly providerExtensionId?: string
  readonly replacementRange:
    | {
        readonly endOffset: number
        readonly startOffset: number
      }
    | undefined
  readonly snippet: string | undefined
  /**
  When true, `snippet` contains placeholders: `$1`, `${1}`, `${1:default}` and
  `$0` for the last position. Use a backslash to insert `$`, `}` or `\` as text.
  Otherwise `snippet` is inserted as it is.
  */
  readonly snippetPlaceholders?: boolean
  // Order of equally good matches, compared as a string. Items without it keep their provider order among themselves.
  readonly sortText?: string
}
