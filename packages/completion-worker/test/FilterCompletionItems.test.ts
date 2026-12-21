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
