export interface VisibleCompletionItem {
  // Valid CSS color shown as a swatch instead of the symbol icon.
  readonly color?: string
  readonly deprecated: number | boolean
  readonly fileIcon: string
  readonly focused: boolean
  readonly highlights: readonly number[]
  readonly label: string
  readonly offsetY: number
  readonly symbolName: string
}
