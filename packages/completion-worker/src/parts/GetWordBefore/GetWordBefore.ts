import { EditorWorker } from '@lvce-editor/rpc-registry'

export const getWordBefore = (editorUid: number, rowIndex: number, columnIndex: number): Promise<string> =>
  EditorWorker.getWordBefore(editorUid, rowIndex, columnIndex)
