import type { CompletionState } from '../CompletionState/CompletionState.ts'

export const createDefaultState = (applicationId: string | undefined): CompletionState => {
  return {
    applicationId,
    autoClosingCompletionPairs: { '(': ')' },
    automatic: false,
    columnIndex: undefined,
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
    maxHeight: 150,
    maxItems: 8,
    maxLineY: 0,
    minLineY: 0,
    rowIndex: undefined,
    uid: 0,
    unfilteredItems: [],
    version: 0,
    visibleItems: [],
    width: 0,
    x: 0,
    y: 0,
  }
}
