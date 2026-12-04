import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import type { CompletionState } from '../CompletionState/CompletionState.ts'
import * as ApplyEdit from '../ApplyEdit/ApplyEdit.ts'
import * as Close from '../Close/Close.ts'
import { getEdits } from '../GetEdits/GetEdits.ts'

export const select = async (state: CompletionState, completionItem: CompletionItem): Promise<CompletionState> => {
  const { applicationId, autoClosingCompletionPairs, editorUid, leadingWord } = state
  const { changes, selectionChanges } = await getEdits(editorUid, leadingWord, completionItem, applicationId, autoClosingCompletionPairs)
  await ApplyEdit.applyEdit(editorUid, changes, selectionChanges)
  return Close.close(state)
}
