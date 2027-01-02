import type { Change } from '../Change/Change.ts'
import type { CompletionEdit } from '../CompletionEdit/CompletionEdit.ts'
import type { CompletionTabStop } from '../CompletionTabStop/CompletionTabStop.ts'
import type { CompletionTextEdit } from '../CompletionTextEdit/CompletionTextEdit.ts'

interface OrderedEdit extends CompletionTextEdit {
  readonly isMain: boolean
}

const crlfRegex = /\r\n/g

const normalizeNewLines = (value: string): string => {
  return value.replaceAll(crlfRegex, '\n')
}

const isInteger = (value: unknown): value is number => {
  return typeof value === 'number' && Number.isSafeInteger(value)
}

const isValidEdit = (value: unknown, textLength: number): value is CompletionTextEdit => {
  if (!value || typeof value !== 'object') {
    return false
  }
  const { endOffset, inserted, startOffset } = value as Record<string, unknown>
  return (
    isInteger(startOffset) &&
    isInteger(endOffset) &&
    typeof inserted === 'string' &&
    startOffset >= 0 &&
    endOffset >= startOffset &&
    endOffset <= textLength
  )
}

const compareEdits = (a: OrderedEdit, b: OrderedEdit): number => {
  return a.startOffset - b.startOffset || a.endOffset - b.endOffset
}

const getOrderedEdits = (text: string, mainEdit: CompletionTextEdit, additionalEdits: readonly unknown[]): readonly OrderedEdit[] | undefined => {
  const validEdits: OrderedEdit[] = []
  for (const edit of additionalEdits) {
    if (!isValidEdit(edit, text.length)) {
      return undefined
    }
    const { endOffset, inserted, startOffset } = edit
    if (startOffset === endOffset && inserted === '') {
      continue
    }
    validEdits.push({ endOffset, inserted: normalizeNewLines(inserted), isMain: false, startOffset })
  }
  if (validEdits.length === 0) {
    return undefined
  }
  const edits = [...validEdits, { ...mainEdit, inserted: normalizeNewLines(mainEdit.inserted), isMain: true }].toSorted(compareEdits)
  for (let i = 1; i < edits.length; i++) {
    const previous = edits[i - 1]
    const current = edits[i]
    // Edits must not overlap. Two insertions at the same offset would have
    // an ambiguous order, so they are rejected as well.
    if (previous.endOffset > current.startOffset || previous.startOffset === current.startOffset) {
      return undefined
    }
  }
  return edits
}

const getPositionAtOffset = (text: string, offset: number): readonly [number, number] => {
  let rowIndex = 0
  let lineStart = 0
  let newLineIndex = text.indexOf('\n')
  while (newLineIndex !== -1 && newLineIndex < offset) {
    rowIndex++
    lineStart = newLineIndex + 1
    newLineIndex = text.indexOf('\n', lineStart)
  }
  return [rowIndex, offset - lineStart]
}

const createChange = (text: string, startOffset: number, endOffset: number, inserted: string): Change => {
  const [startRowIndex, startColumnIndex] = getPositionAtOffset(text, startOffset)
  const [endRowIndex, endColumnIndex] = getPositionAtOffset(text, endOffset)
  return {
    deleted: text.slice(startOffset, endOffset).split('\n'),
    end: { columnIndex: endColumnIndex, rowIndex: endRowIndex },
    inserted: inserted.split('\n'),
    origin: '',
    start: { columnIndex: startColumnIndex, rowIndex: startRowIndex },
  }
}

const getChanges = (text: string, edits: readonly OrderedEdit[]): readonly Change[] => {
  // The editor adjusts the rows of later changes, but not their columns, so
  // edits that touch the same line are merged into a single change.
  const changes: Change[] = []
  let groupStart = edits[0].startOffset
  let groupEnd = edits[0].endOffset
  let groupInserted = edits[0].inserted
  for (let i = 1; i < edits.length; i++) {
    const edit = edits[i]
    const [groupEndRowIndex] = getPositionAtOffset(text, groupEnd)
    const [editStartRowIndex] = getPositionAtOffset(text, edit.startOffset)
    if (editStartRowIndex <= groupEndRowIndex) {
      groupInserted += text.slice(groupEnd, edit.startOffset) + edit.inserted
      groupEnd = edit.endOffset
      continue
    }
    changes.push(createChange(text, groupStart, groupEnd, groupInserted))
    groupStart = edit.startOffset
    groupEnd = edit.endOffset
    groupInserted = edit.inserted
  }
  changes.push(createChange(text, groupStart, groupEnd, groupInserted))
  return changes
}

const getSelectionOffsets = (inserted: string, selectionRange: unknown): readonly [number, number] => {
  if (selectionRange && typeof selectionRange === 'object') {
    const { endOffset, startOffset } = selectionRange as Record<string, unknown>
    if (isInteger(startOffset) && isInteger(endOffset) && startOffset >= 0 && endOffset >= startOffset && endOffset <= inserted.length) {
      return [startOffset, endOffset]
    }
  }
  return [inserted.length, inserted.length]
}

const getFinalText = (text: string, edits: readonly OrderedEdit[]): string => {
  let result = ''
  let offset = 0
  for (const edit of edits) {
    result += text.slice(offset, edit.startOffset) + edit.inserted
    offset = edit.endOffset
  }
  return result + text.slice(offset)
}

const getMainInsertedStart = (edits: readonly OrderedEdit[]): number => {
  let delta = 0
  for (const edit of edits) {
    if (edit.isMain) {
      return edit.startOffset + delta
    }
    delta += edit.inserted.length - (edit.endOffset - edit.startOffset)
  }
  return delta
}

const getSelectionChanges = (text: string, edits: readonly OrderedEdit[], selectionRange: unknown): Uint32Array => {
  const finalText = getFinalText(text, edits)
  const mainEdit = edits.find((edit) => edit.isMain)!
  const insertedStart = getMainInsertedStart(edits)
  const [selectionStart, selectionEnd] = getSelectionOffsets(mainEdit.inserted, selectionRange)
  const [startRowIndex, startColumnIndex] = getPositionAtOffset(finalText, insertedStart + selectionStart)
  const [endRowIndex, endColumnIndex] = getPositionAtOffset(finalText, insertedStart + selectionEnd)
  return new Uint32Array([startRowIndex, startColumnIndex, endRowIndex, endColumnIndex])
}

export const shiftTabStops = (tabStops: readonly CompletionTabStop[], delta: number): readonly CompletionTabStop[] => {
  return tabStops.map(({ endOffset, startOffset }) => ({ endOffset: endOffset + delta, startOffset: startOffset + delta }))
}

/**
Combines the completion edit with additional edits from a resolved
completion item, for example an auto import. Returns undefined when there
are no usable additional edits, so that the completion is applied on its own.
*/
export const getAdditionalEdits = (
  lines: readonly string[],
  mainEdit: CompletionTextEdit,
  additionalEdits: unknown,
  selectionRange: unknown,
  tabStops?: readonly CompletionTabStop[],
): CompletionEdit | undefined => {
  if (!Array.isArray(additionalEdits) || additionalEdits.length === 0) {
    return undefined
  }
  const text = lines.join('\n')
  const edits = getOrderedEdits(text, mainEdit, additionalEdits)
  if (!edits) {
    return undefined
  }
  return {
    changes: getChanges(text, edits),
    selectionChanges: getSelectionChanges(text, edits, selectionRange),
    ...(tabStops && { tabStops: shiftTabStops(tabStops, getMainInsertedStart(edits)) }),
  }
}
