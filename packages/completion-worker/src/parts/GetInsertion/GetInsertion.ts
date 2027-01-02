import type { AutoClosingCompletionPairs } from '../AutoClosingCompletionPairs/AutoClosingCompletionPairs.ts'
import type { Range } from '../Change/Change.ts'
import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import type { CompletionTabStop } from '../CompletionTabStop/CompletionTabStop.ts'
import type { PositionRange } from '../PositionRange/PositionRange.ts'
import type { ResolvedCompletionItem } from '../ResolvedCompletionItem/ResolvedCompletionItem.ts'
import { expandSnippet } from '../ExpandSnippet/ExpandSnippet.ts'

interface Insertion {
  readonly inserted: string
  readonly range: PositionRange
  // Only set for snippets with placeholders. Offsets refer to the inserted text.
  readonly tabStops?: readonly CompletionTabStop[]
}

const newLinesRegex = /\r?\n/g
const indentRegex = /^\s*/

// Like other editor snippets, the lines after the first one get the indentation of the current line.
const indentSnippet = (snippet: string, lines: readonly string[], start: Range): string => {
  const line = lines[start.rowIndex] || ''
  const [indent] = indentRegex.exec(line.slice(0, start.columnIndex))!
  return snippet.replaceAll(newLinesRegex, () => '\n' + indent)
}

// Returns the pair at the end of the inserted text that is already started in the document.
const getExistingPair = (lines: readonly string[], end: Range, inserted: string, autoClosingCompletionPairs: AutoClosingCompletionPairs): string => {
  const nextCharacter = lines[end.rowIndex]?.charAt(end.columnIndex)
  const closingCharacter = nextCharacter && autoClosingCompletionPairs[nextCharacter]
  if (!closingCharacter) {
    return ''
  }
  const pair = nextCharacter + closingCharacter
  return inserted.endsWith(pair) ? pair : ''
}

const moveEnd = ({ end, start }: PositionRange, delta: number): PositionRange => ({
  end: { columnIndex: end.columnIndex + delta, rowIndex: end.rowIndex },
  start,
})

export const getInsertion = async (
  lines: readonly string[],
  range: PositionRange,
  completionItem: CompletionItem,
  resolvedItem: ResolvedCompletionItem | undefined,
  autoClosingCompletionPairs: AutoClosingCompletionPairs,
): Promise<Insertion> => {
  // The marker belongs to the snippet next to it: a resolved snippet does not inherit the marker of the item.
  const { snippet, snippetPlaceholders } = typeof resolvedItem?.snippet === 'string' ? resolvedItem : completionItem
  if (typeof snippet !== 'string' || snippetPlaceholders !== true) {
    const inserted = typeof snippet === 'string' ? snippet : completionItem.label
    const pair = getExistingPair(lines, range.end, inserted, autoClosingCompletionPairs)
    return { inserted: inserted.slice(0, inserted.length - pair.length), range }
  }
  const { tabStops, text } = await expandSnippet(indentSnippet(snippet, lines, range.start))
  const pair = getExistingPair(lines, range.end, text, autoClosingCompletionPairs)
  if (!pair) {
    return { inserted: text, range, tabStops }
  }
  // Tab stops can be inside of the pair, so replace the existing characters instead of omitting the inserted ones.
  if (lines[range.end.rowIndex].startsWith(pair, range.end.columnIndex)) {
    return { inserted: text, range: moveEnd(range, pair.length), tabStops }
  }
  const inserted = text.slice(0, -1)
  return {
    inserted,
    range: moveEnd(range, 1),
    tabStops: tabStops.filter((tabStop) => tabStop.endOffset <= inserted.length),
  }
}
