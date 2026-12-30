import { EditorWorker } from '@lvce-editor/rpc-registry'

// Measures the horizontal position of the start of the word before the cursor.
// Returns undefined when the editor worker does not support the command yet,
// so that callers can fall back to the cursor position.
export const getWordStartX = async (editorUid: number, rowIndex: number, columnIndex: number, word: string): Promise<number | undefined> => {
  try {
    return (await EditorWorker.invoke('Editor.getCursorXAtColumn', editorUid, rowIndex, Math.max(0, columnIndex - word.length))) as number
  } catch {
    return undefined
  }
}
