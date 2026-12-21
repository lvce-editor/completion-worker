import { expect, test } from '@jest/globals'
import type { CompletionItem } from '../src/parts/CompletionItem/CompletionItem.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getScrollBarState } from '../src/parts/GetScrollBarState/GetScrollBarState.ts'

const createItems = (count: number): CompletionItem[] =>
  Array.from({ length: count }, (_, index) => ({
    flags: 0,
    kind: 1,
    label: `item${index}`,
    matches: [],
    replacementRange: undefined,
    snippet: undefined,
  }))

test('getScrollBarState returns no thumb size for a list that fits its height', () => {
  const state = { ...createDefaultState('test-application'), height: 100, items: createItems(2) }
  expect(getScrollBarState(state)).toStrictEqual({ scrollBarHeight: 0, scrollBarTop: 0 })
})

test('getScrollBarState computes thumb size and top from height, items and deltaY', () => {
  const state = { ...createDefaultState('test-application'), deltaY: 100, height: 100, items: createItems(10) }
  // contentHeight = 10 * 20 = 200 -> thumb = max(round(100 ** 2 / 200), 20) = 50, top = round(100 / 200 * 100) = 50
  expect(getScrollBarState(state)).toStrictEqual({ scrollBarHeight: 50, scrollBarTop: 50 })
})
