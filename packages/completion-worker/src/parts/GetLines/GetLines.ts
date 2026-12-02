import { EditorWorker } from '@lvce-editor/rpc-registry'

export const getLines = (editorUid: number): Promise<readonly string[]> => EditorWorker.getLines(editorUid)
