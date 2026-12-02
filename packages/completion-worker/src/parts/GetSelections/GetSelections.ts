import { EditorWorker } from '@lvce-editor/rpc-registry'

export const getSelections = (editorUid: number): Promise<readonly number[]> => EditorWorker.getSelections(editorUid)
