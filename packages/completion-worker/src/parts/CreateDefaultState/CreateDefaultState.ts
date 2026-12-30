import type { CompletionState } from '../CompletionState/CompletionState.ts'

export const createDefaultState = (applicationId: string | undefined): CompletionState => {
  return {
    applicationId,
    autoClosingCompletionPairs: { '(': ')' },
    automatic: false,
    columnIndex: -1,
    deltaY: 0,
    disposed: false,
    editorLanguageId: '',
    editorUid: 0,
    finalDeltaY: 0,
    focused: false,
    focusedIndex: -1,
    headerHeight: 0,
    height: 0,
    itemHeight: 20,
    items: [],
    leadingWord: '',
    // list viewport height for maxItems rows; the 1px popup border is added when the bounds are rendered
    maxHeight: 160,
    maxItems: 8,
    maxLineY: 0,
    minLineY: 0,
    rowIndex: -1,
    scrollBarHeight: 0,
    scrollBarTop: 0,
    uid: 0,
    unfilteredItems: [],
    version: 0,
    visibleItems: [],
    width: 0,
    x: 0,
    y: 0,
  }
}
