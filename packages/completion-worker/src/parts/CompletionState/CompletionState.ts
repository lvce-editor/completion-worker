import type { AutoClosingCompletionPairs } from '../AutoClosingCompletionPairs/AutoClosingCompletionPairs.ts'
import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import type { VirtualListState } from '../VirtualListState/VirtualListState.ts'
import type { VisibleCompletionItem } from '../VisibleCompletionItem/VisibleCompletionItem.ts'

export interface CompletionState extends VirtualListState<CompletionItem> {
  readonly applicationId: string | undefined
  readonly autoClosingCompletionPairs: AutoClosingCompletionPairs
  readonly automatic: boolean
  readonly columnIndex: number
  readonly disposed: boolean
  readonly editorLanguageId: string
  readonly editorUid: number
  readonly focused: boolean
  readonly focusedIndex: number
  readonly leadingWord: string
  readonly maxHeight: number
  readonly maxItems: number
  readonly rowIndex: number
  readonly scrollBarHeight: number
  readonly scrollBarTop: number
  readonly uid: number
  readonly unfilteredItems: readonly CompletionItem[]
  readonly version: number
  readonly visibleItems: readonly VisibleCompletionItem[]
}
