import * as GetCompletionContext from '../GetCompletionContext/GetCompletionContext.ts'
import * as GetLines from '../GetLines/GetLines.ts'

/* eslint-disable sonarjs/super-linear-regex */
const RE_JSON_COMPLETION_WORD = /[\w.-]+$/

const getJsonCompletionWord = async (editorUid: number, rowIndex: number, columnIndex: number, currentLine?: string): Promise<string> => {
  let line = currentLine
  if (line === undefined) {
    const lines = await GetLines.getLines(editorUid)
    line = lines[rowIndex] || ''
  }
  line ||= ''
  const match = RE_JSON_COMPLETION_WORD.exec(line.slice(0, columnIndex))
  return match?.[0] || ''
}

export const getCompletionWord = async (
  editorUid: number,
  editorLanguageId: string,
  rowIndex: number,
  columnIndex: number,
  getFallbackWord?: () => Promise<string>,
  currentLine?: string,
): Promise<string> => {
  if (editorLanguageId === 'json' || editorLanguageId === 'jsonc') {
    return getJsonCompletionWord(editorUid, rowIndex, columnIndex, currentLine)
  }
  if (getFallbackWord) {
    return getFallbackWord()
  }
  // The word before the cursor is what typing uses, so opening and filtering completions use it too.
  const { wordBefore = '' } = await GetCompletionContext.getCompletionContext(editorUid, false)
  return wordBefore
}
