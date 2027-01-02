import { test, expect } from '@jest/globals'
import type { CompletionItem } from '../src/parts/CompletionItem/CompletionItem.ts'
import * as CompletionItemFlags from '../src/parts/CompletionItemFlags/CompletionItemFlags.ts'
import * as EmptyMatches from '../src/parts/EmptyMatches/EmptyMatches.ts'
import { filterCompletionItems } from '../src/parts/FilterCompletionItems/FilterCompletionItems.ts'

test('filterCompletionItems returns all items with empty matches when word is empty', () => {
  const items: readonly CompletionItem[] = [
    { flags: CompletionItemFlags.None, kind: 0, label: 'test1', matches: [], replacementRange: undefined, snippet: undefined },
    { flags: CompletionItemFlags.Deprecated, kind: 0, label: 'test2', matches: [], replacementRange: undefined, snippet: undefined },
  ]
  const result = filterCompletionItems(items, '')
  expect(result).toStrictEqual([
    { flags: CompletionItemFlags.None, kind: 0, label: 'test1', matches: EmptyMatches.EmptyMatches, replacementRange: undefined, snippet: undefined },
    {
      flags: CompletionItemFlags.Deprecated,
      kind: 0,
      label: 'test2',
      matches: EmptyMatches.EmptyMatches,
      replacementRange: undefined,
      snippet: undefined,
    },
  ])
})

test('filterCompletionItems filters items based on fuzzy search', () => {
  const items: readonly CompletionItem[] = [
    { flags: CompletionItemFlags.None, kind: 0, label: 'test1', matches: [], replacementRange: undefined, snippet: undefined },
    { flags: CompletionItemFlags.None, kind: 0, label: 'other', matches: [], replacementRange: undefined, snippet: undefined },
    { flags: CompletionItemFlags.None, kind: 0, label: 'test2', matches: [], replacementRange: undefined, snippet: undefined },
  ]
  const result = filterCompletionItems(items, 'test')
  expect(result).toHaveLength(2)
  expect(result[0].label).toBe('test1')
  expect(result[1].label).toBe('test2')
})

test('filterCompletionItems prioritizes prefix matches over internal fuzzy matches', () => {
  const items: readonly CompletionItem[] = [
    { flags: CompletionItemFlags.None, kind: 0, label: 'column-gap', matches: [], replacementRange: undefined, snippet: undefined },
    { flags: CompletionItemFlags.None, kind: 0, label: 'gap', matches: [], replacementRange: undefined, snippet: undefined },
    { flags: CompletionItemFlags.None, kind: 0, label: 'row-gap', matches: [], replacementRange: undefined, snippet: undefined },
  ]
  const result = filterCompletionItems(items, 'ga')
  expect(result.map(({ label }) => label)).toStrictEqual(['gap', 'column-gap', 'row-gap'])
  expect(result[0].matches).toStrictEqual(expect.any(Array))
})

test('filterCompletionItems matches a dotted JSON property prefix', () => {
  const items: readonly CompletionItem[] = [
    { flags: CompletionItemFlags.None, kind: 0, label: 'simpleBrowser.workflows', matches: [], replacementRange: undefined, snippet: undefined },
    { flags: CompletionItemFlags.None, kind: 0, label: 'chat2.backendUrl', matches: [], replacementRange: undefined, snippet: undefined },
  ]
  const result = filterCompletionItems(items, 'simpleBrowser.')
  expect(result.map(({ label }) => label)).toStrictEqual(['simpleBrowser.workflows'])
})

test('filterCompletionItems puts deprecated items at the end', () => {
  const items = [
    { flags: CompletionItemFlags.Deprecated, kind: 0, label: 'test1', matches: [], replacementRange: undefined, snippet: undefined },
    { flags: CompletionItemFlags.None, kind: 0, label: 'test2', matches: [], replacementRange: undefined, snippet: undefined },
    { flags: CompletionItemFlags.Deprecated, kind: 0, label: 'test3', matches: [], replacementRange: undefined, snippet: undefined },
  ]
  const result = filterCompletionItems(items, 'test')
  expect(result).toStrictEqual([
    { flags: CompletionItemFlags.None, kind: 0, label: 'test2', matches: expect.any(Array), replacementRange: undefined, snippet: undefined },
    { flags: CompletionItemFlags.Deprecated, kind: 0, label: 'test1', matches: expect.any(Array), replacementRange: undefined, snippet: undefined },
    { flags: CompletionItemFlags.Deprecated, kind: 0, label: 'test3', matches: expect.any(Array), replacementRange: undefined, snippet: undefined },
  ])
})

test('filterCompletionItems returns empty array when no matches found', () => {
  const items = [
    { flags: CompletionItemFlags.None, kind: 0, label: 'test1', matches: [], replacementRange: undefined, snippet: undefined },
    { flags: CompletionItemFlags.None, kind: 0, label: 'test2', matches: [], replacementRange: undefined, snippet: undefined },
  ]
  const result = filterCompletionItems(items, 'xyz')
  expect(result).toHaveLength(0)
})

const createItem = (label: string, extra: Partial<CompletionItem> = {}): CompletionItem => ({
  flags: CompletionItemFlags.None,
  kind: 0,
  label,
  matches: [],
  replacementRange: undefined,
  snippet: undefined,
  ...extra,
})

const createRange = (startOffset: number, endOffset: number): CompletionItem['replacementRange'] => ({ endOffset, startOffset })

test('filterCompletionItems keeps Auth::check for the text from the range start to the cursor', () => {
  const text = 'const x = Auth::ch'
  const items = [createItem('Auth::check', { replacementRange: createRange(10, 18) }), createItem('other', { replacementRange: createRange(10, 18) })]
  const result = filterCompletionItems(items, 'ch', { cursorOffset: 18, text })
  expect(result.map(({ label }) => label)).toStrictEqual(['Auth::check'])
})

test('filterCompletionItems keeps random-float for random-f even when the shared word is only the last part', () => {
  const items = [createItem('random-float', { replacementRange: createRange(0, 8) })]
  const result = filterCompletionItems(items, 'f', { cursorOffset: 8, text: 'random-f' })
  expect(result.map(({ label }) => label)).toStrictEqual(['random-float'])
})

test('filterCompletionItems matches filterText instead of the label and keeps highlights on the label', () => {
  const items = [createItem('🚀 rocket', { filterText: '::rocket', replacementRange: createRange(0, 4) })]
  const result = filterCompletionItems(items, '::ro', { cursorOffset: 4, text: '::ro' })
  expect(result.map(({ label }) => label)).toStrictEqual(['🚀 rocket'])
  expect(result[0].matches).toStrictEqual([])
})

test('filterCompletionItems hides an item whose filterText does not match the text', () => {
  const items = [createItem('Auth::check', { filterText: 'check', replacementRange: createRange(0, 2) })]
  const result = filterCompletionItems(items, 'xy', { cursorOffset: 2, text: 'xy' })
  expect(result).toHaveLength(0)
})

test('filterCompletionItems uses the shared word when the cursor is before the range start', () => {
  const items = [createItem('test1', { replacementRange: createRange(5, 9) })]
  const result = filterCompletionItems(items, 'test', { cursorOffset: 3, text: 'abcdefghi' })
  expect(result.map(({ label }) => label)).toStrictEqual(['test1'])
})

test('filterCompletionItems shows every item with a range when the text from the range start is empty', () => {
  const items = [createItem('a'), createItem('b', { replacementRange: createRange(2, 4) })]
  const result = filterCompletionItems(items, '', { cursorOffset: 2, text: 'x.y' })
  expect(result.map(({ label }) => label)).toStrictEqual(['a', 'b'])
  expect(result[1].matches).toStrictEqual([])
})

test('filterCompletionItems orders equally good matches by sortText', () => {
  const items = [createItem('row-a', { sortText: '0' }), createItem('abc', { sortText: '2' }), createItem('ab', { sortText: '1' })]
  const result = filterCompletionItems(items, 'a')
  expect(result.map(({ label }) => label)).toStrictEqual(['ab', 'abc', 'row-a'])
})

test('filterCompletionItems keeps provider order when no item has sortText', () => {
  const items = [createItem('test2'), createItem('test1')]
  const result = filterCompletionItems(items, 'test')
  expect(result.map(({ label }) => label)).toStrictEqual(['test2', 'test1'])
})

test('filterCompletionItems keeps deprecated items last even when they sort first', () => {
  const items = [createItem('test1', { flags: CompletionItemFlags.Deprecated, sortText: '0' }), createItem('test2', { sortText: '9' })]
  const result = filterCompletionItems(items, 'test')
  expect(result.map(({ label }) => label)).toStrictEqual(['test2', 'test1'])
})

test('filterCompletionItems keeps provider order for items with equal sortText', () => {
  const items = [createItem('test2', { sortText: '1' }), createItem('test1', { sortText: '1' })]
  const result = filterCompletionItems(items, 'test')
  expect(result.map(({ label }) => label)).toStrictEqual(['test2', 'test1'])
})

test('filterCompletionItems uses the shared word when the range start is negative', () => {
  const items = [createItem('test1', { replacementRange: createRange(-1, 4) })]
  const result = filterCompletionItems(items, 'test', { cursorOffset: 4, text: 'test' })
  expect(result.map(({ label }) => label)).toStrictEqual(['test1'])
})

test('filterCompletionItems uses the shared word when the range start is not an integer', () => {
  const items = [createItem('test1', { replacementRange: createRange(0.5, 4) })]
  const result = filterCompletionItems(items, 'test', { cursorOffset: 4, text: 'test' })
  expect(result.map(({ label }) => label)).toStrictEqual(['test1'])
})

test('filterCompletionItems uses the shared word when the range spans lines', () => {
  const items = [createItem('test1', { replacementRange: createRange(0, 9) })]
  const result = filterCompletionItems(items, 'test', { cursorOffset: 9, text: 'a\ntest' })
  expect(result.map(({ label }) => label)).toStrictEqual(['test1'])
})

test('filterCompletionItems sorts items without sortText before items with sortText in either order', () => {
  const withSortFirst = filterCompletionItems([createItem('test1', { sortText: '1' }), createItem('test2')], 'test')
  expect(withSortFirst.map(({ label }) => label)).toStrictEqual(['test2', 'test1'])
  const withoutSortFirst = filterCompletionItems([createItem('test2'), createItem('test1', { sortText: '1' })], 'test')
  expect(withoutSortFirst.map(({ label }) => label)).toStrictEqual(['test2', 'test1'])
})

test('filterCompletionItems puts deprecated items with an empty range pattern last', () => {
  const items = [
    createItem('old', { flags: CompletionItemFlags.Deprecated, replacementRange: createRange(2, 2) }),
    createItem('new', { replacementRange: createRange(2, 2) }),
  ]
  const result = filterCompletionItems(items, '', { cursorOffset: 2, text: 'a.' })
  expect(result.map(({ label }) => label)).toStrictEqual(['new', 'old'])
  expect(result[1].matches).toStrictEqual([])
})
