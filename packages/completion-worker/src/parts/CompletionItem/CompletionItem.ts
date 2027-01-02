export interface CompletionItem {
  // Set for Color completions, for example "#ff6347" for tomato.
  readonly color?: string
  readonly flags: number
  readonly kind: number
  readonly label: string
  readonly matches: readonly number[]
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
}
