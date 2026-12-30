export interface CompletionItem {
  // Set for Color completions, for example "#ff6347" for tomato.
  readonly color?: string
  // Icon theme icon for File and Folder completions. Set by AddFileIcons after the request, empty when the theme has none.
  readonly fileIcon?: string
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
}
