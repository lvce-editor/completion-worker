import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import type { CompletionState } from '../CompletionState/CompletionState.ts'
import * as ApplyEdit from '../ApplyEdit/ApplyEdit.ts'
import * as Close from '../Close/Close.ts'
import { getEdits } from '../GetEdits/GetEdits.ts'

// The newest selection of each editor that is still waiting for its resolved item.
const pendingSelections = new Map<number, symbol>()

export const select = async (state: CompletionState, completionItem: CompletionItem): Promise<CompletionState> => {
  const { applicationId, autoClosingCompletionPairs, editorUid, leadingWord } = state
  const selection = Symbol('selection')
  pendingSelections.set(editorUid, selection)
  try {
    const edit = await getEdits(editorUid, leadingWord, completionItem, applicationId, autoClosingCompletionPairs)
    if (pendingSelections.get(editorUid) !== selection) {
      // Another item was selected while this one was being resolved.
      return state
    }
    await ApplyEdit.applyEdit(editorUid, edit)
  } finally {
    if (pendingSelections.get(editorUid) === selection) {
      pendingSelections.delete(editorUid)
    }
  }
  return Close.close(state)
}
