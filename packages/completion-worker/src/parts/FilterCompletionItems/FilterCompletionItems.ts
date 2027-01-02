import * as FuzzySearch from '@lvce-editor/fuzzy-search'
import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import { addEmptyMatch } from '../AddEmptyMatch/AddEmptyMatch.ts'
import * as Character from '../Character/Character.ts'
import * as CompletionItemFlags from '../CompletionItemFlags/CompletionItemFlags.ts'
import * as EmptyMatches from '../EmptyMatches/EmptyMatches.ts'

export interface FilterContext {
  // Offset of the cursor in `text`, using the same offsets as replacementRange.
  readonly cursorOffset: number
  // The document text, lines joined with newlines.
  readonly text: string
}

const hasReplacementRange = (completionItem: CompletionItem): boolean => completionItem.replacementRange !== undefined

// Items with a replacementRange are matched against the text from the start of that range to the cursor.
// Other items, and items whose range does not end at the cursor on this line, use the shared word.
const getPattern = (completionItem: CompletionItem, word: string, filterContext: FilterContext | undefined): string => {
  const { replacementRange } = completionItem
  if (!filterContext || !replacementRange) {
    return word
  }
  const { startOffset } = replacementRange
  const { cursorOffset, text } = filterContext
  if (!Number.isSafeInteger(startOffset) || startOffset < 0 || startOffset > cursorOffset) {
    return word
  }
  const pattern = text.slice(startOffset, cursorOffset)
  return pattern.includes('\n') ? word : pattern
}

const compareSortText = (a: CompletionItem, b: CompletionItem): number => {
  const sortTextA = a.sortText ?? ''
  const sortTextB = b.sortText ?? ''
  if (sortTextA < sortTextB) {
    return -1
  }
  return sortTextA > sortTextB ? 1 : 0
}

// Only orders equally good matches within a group. Groups without sortText keep the provider order.
const sortGroup = (group: readonly CompletionItem[]): readonly CompletionItem[] => {
  if (group.every((completionItem) => completionItem.sortText === undefined)) {
    return group
  }
  return group.toSorted(compareSortText)
}

type MatchGroup = 'prefix' | 'fuzzy' | 'deprecated'

// Returns the group of a matching item and sets its highlights, or undefined when the item does not match.
const matchItem = (completionItem: CompletionItem, pattern: string): MatchGroup | undefined => {
  const { filterText, flags, label } = completionItem
  const isDeprecated = (flags & CompletionItemFlags.Deprecated) !== 0
  if (pattern === Character.EmptyString) {
    Object.assign(completionItem, { matches: EmptyMatches.EmptyMatches })
    return isDeprecated ? 'deprecated' : 'prefix'
  }
  const filterTarget = filterText ?? label
  const result = FuzzySearch.fuzzySearch(pattern, filterTarget)
  if (result.length === 0) {
    return undefined
  }
  if (isDeprecated) {
    Object.assign(completionItem, { matches: EmptyMatches.EmptyMatches })
    return 'deprecated'
  }
  // Highlights are positions in the label, so they are never taken from filterText.
  const matches = filterTarget === label ? result : FuzzySearch.fuzzySearch(pattern, label)
  Object.assign(completionItem, { matches })
  return filterTarget.toLowerCase().startsWith(pattern.toLowerCase()) ? 'prefix' : 'fuzzy'
}

export const filterCompletionItems = (
  completionItems: readonly CompletionItem[],
  word: string,
  filterContext?: FilterContext,
): readonly CompletionItem[] => {
  if (word === Character.EmptyString && !completionItems.some(hasReplacementRange)) {
    return completionItems.map(addEmptyMatch)
  }
  const groups: Record<MatchGroup, CompletionItem[]> = { deprecated: [], fuzzy: [], prefix: [] }
  for (const completionItem of completionItems) {
    const group = matchItem(completionItem, getPattern(completionItem, word, filterContext))
    if (group) {
      groups[group].push(completionItem)
    }
  }
  return [...sortGroup(groups.prefix), ...sortGroup(groups.fuzzy), ...sortGroup(groups.deprecated)]
}
