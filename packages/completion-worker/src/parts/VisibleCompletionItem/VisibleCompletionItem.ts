export interface VisibleCompletionItem {
  readonly deprecated: number | boolean
  readonly fileIcon: string
  readonly focused: boolean
  readonly highlights: readonly number[]
  readonly label: string
  readonly offsetY: number
  readonly symbolName: string
}
