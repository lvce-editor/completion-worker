import type { AutoClosingCompletionPairs } from '../AutoClosingCompletionPairs/AutoClosingCompletionPairs.ts'
import type { CompletionEdit } from '../CompletionEdit/CompletionEdit.ts'
import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import type { PositionRange } from '../PositionRange/PositionRange.ts'
import { getAdditionalEdits, shiftTabStops } from '../GetAdditionalEdits/GetAdditionalEdits.ts'
import { getInsertion } from '../GetInsertion/GetInsertion.ts'
import * as GetLines from '../GetLines/GetLines.ts'
import { getOffsetAtPosition } from '../GetOffsetAtPosition/GetOffsetAtPosition.ts'
import * as GetSelectionChanges from '../GetSelectionChanges/GetSelectionChanges.ts'
import * as GetSelections from '../GetSelections/GetSelections.ts'
import * as ReplaceRange from '../ReplaceRange/ReplaceRange.ts'
import { resolveCompletion } from '../ResolveCompletion/ResolveCompletion.ts'

const newLineRegex = /\r?\n/
const identifierPartRegex = /[$_\p{ID_Continue}]/u

const isIdentifierPart = (value: string): boolean => identifierPartRegex.test(value)

const getPositionAtOffset = (lines: readonly string[], offset: number): readonly [number, number] | undefined => {
  let remainingOffset = offset
  for (let rowIndex = 0; rowIndex < lines.length; rowIndex++) {
    const line = lines[rowIndex]
    if (remainingOffset <= line.length) {
      return [rowIndex, remainingOffset]
    }
    remainingOffset -= line.length + 1
  }
  return undefined
}

const getReplacementRange = (
  lines: readonly string[],
  completionItem: CompletionItem,
  cursorRow: number,
  cursorColumn: number,
  leadingWord: string,
): PositionRange => {
  const { replacementRange } = completionItem
  if (replacementRange) {
    const { endOffset, startOffset } = replacementRange
    const cursorOffset = getOffsetAtPosition(lines, cursorRow, cursorColumn)
    if (
      Number.isSafeInteger(startOffset) &&
      Number.isSafeInteger(endOffset) &&
      startOffset >= 0 &&
      endOffset >= startOffset &&
      cursorOffset >= startOffset
    ) {
      const start = getPositionAtOffset(lines, startOffset)
      // While the popup keeps filtering, typed characters move the cursor past the stale endOffset. The filter matches
      // the text up to the cursor, so the accepted item must replace that same text.
      const end = getPositionAtOffset(lines, Math.max(endOffset, cursorOffset))
      if (start && end) {
        return {
          end: { columnIndex: end[1], rowIndex: end[0] },
          start: { columnIndex: start[1], rowIndex: start[0] },
        }
      }
    }
  }
  const line = lines[cursorRow] || ''
  let endColumn = cursorColumn
  while (endColumn < line.length) {
    const value = String.fromCodePoint(line.codePointAt(endColumn)!)
    if (!isIdentifierPart(value)) {
      break
    }
    endColumn += value.length
  }
  return {
    end: { columnIndex: endColumn, rowIndex: cursorRow },
    start: { columnIndex: Math.max(0, cursorColumn - leadingWord.length), rowIndex: cursorRow },
  }
}

export const getEdits = async (
  editorUid: number,
  leadingWord: string,
  completionItem: CompletionItem,
  applicationId: string | undefined,
  autoClosingCompletionPairs: AutoClosingCompletionPairs,
): Promise<CompletionEdit> => {
  const word = completionItem.label
  const [resolvedItem, lines, selections] = await Promise.all([
    resolveCompletion(editorUid, word, completionItem, applicationId),
    GetLines.getLines(editorUid),
    GetSelections.getSelections(editorUid),
  ])
  const [startRowIndex, startColumnIndex] = selections
  const replacementRange = getReplacementRange(lines, completionItem, startRowIndex, startColumnIndex, leadingWord)
  const { inserted, range, tabStops } = await getInsertion(lines, replacementRange, completionItem, resolvedItem, autoClosingCompletionPairs)
  const selectionRange = tabStops?.[0] || resolvedItem?.selectionRange
  const startOffset = getOffsetAtPosition(lines, range.start.rowIndex, range.start.columnIndex)
  const combinedEdit = getAdditionalEdits(
    lines,
    {
      endOffset: getOffsetAtPosition(lines, range.end.rowIndex, range.end.columnIndex),
      inserted,
      startOffset,
    },
    resolvedItem?.additionalEdits,
    selectionRange,
    tabStops,
  )
  if (combinedEdit) {
    return combinedEdit
  }
  const replaceRange = new Uint32Array([range.start.rowIndex, range.start.columnIndex, range.end.rowIndex, range.end.columnIndex])
  const changes = ReplaceRange.replaceRange(lines, replaceRange, inserted.split(newLineRegex), '')
  const selectionChanges = GetSelectionChanges.getSelectionChanges(inserted, range.start.rowIndex, range.start.columnIndex, selectionRange)
  return { changes, selectionChanges, ...(tabStops && { tabStops: shiftTabStops(tabStops, startOffset) }) }
}
