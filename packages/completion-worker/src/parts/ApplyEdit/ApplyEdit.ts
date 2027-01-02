import { EditorWorker } from '@lvce-editor/rpc-registry'
import type { CompletionEdit } from '../CompletionEdit/CompletionEdit.ts'

export const applyEdit = async (editorUid: number, { changes, selectionChanges, tabStops }: CompletionEdit): Promise<void> => {
  if (tabStops) {
    await EditorWorker.invoke('Editor.applyEdit2', editorUid, changes, selectionChanges, tabStops)
  } else if (selectionChanges) {
    await EditorWorker.invoke('Editor.applyEdit2', editorUid, changes, selectionChanges)
  } else {
    await EditorWorker.invoke('Editor.applyEdit2', editorUid, changes)
  }
}
