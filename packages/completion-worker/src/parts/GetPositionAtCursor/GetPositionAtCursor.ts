import { EditorWorker } from '@lvce-editor/rpc-registry'

interface CompletionCursorPosition {
  readonly columnIndex: number
  readonly editorWidth: number
  readonly editorX: number
  readonly rowIndex: number
  readonly x: number
  readonly y: number
}

export const getPositionAtCursor = (editorUid: number): Promise<CompletionCursorPosition> => {
  return EditorWorker.getPositionAtCursor(editorUid) as Promise<CompletionCursorPosition>
}
