import * as GetWordStartX from '../GetWordStartX/GetWordStartX.ts'

// Left edge of a completion label relative to the popup: 1px border, 1px item padding,
// a 20px ColoredMaskIcon and the 5px gap before the label (see ViewletEditorCompletion.css).
const labelInset = 1 + 1 + 20 + 5

// Returns the x position that the completion popup should be anchored to, so that its labels
// line up with the start of the word being completed. Falls back to the cursor position for
// editor workers that cannot measure a column.
export const getCompletionAnchorX = async (
  editorUid: number,
  rowIndex: number,
  columnIndex: number,
  word: string,
  cursorX: number,
): Promise<number> => {
  const wordStartX = await GetWordStartX.getWordStartX(editorUid, rowIndex, columnIndex, word)
  if (wordStartX === undefined) {
    return cursorX
  }
  return wordStartX - labelInset
}
