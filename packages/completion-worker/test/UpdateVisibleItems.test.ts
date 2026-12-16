import { expect, test } from '@jest/globals'
import type { CompletionItem } from '../src/parts/CompletionItem/CompletionItem.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { updateVisibleItems } from '../src/parts/UpdateVisibleItems/UpdateVisibleItems.ts'

const createItems = (count: number): CompletionItem[] =>
  Array.from({ length: count }, (_, index) => ({
    flags: 0,
    kind: 1,
    label: `item${index}`,
    matches: [],
    replacementRange: undefined,
    snippet: undefined,
  }))

test('updateVisibleItems stores scrollbar values derived from the new state', () => {
  const oldState = createDefaultState('test-application')
  const newState = updateVisibleItems(oldState, {
    ...oldState,
    deltaY: 100,
    height: 100,
    items: createItems(10),
    maxLineY: 5,
  })
  expect(newState.scrollBarHeight).toBe(50)
  expect(newState.scrollBarTop).toBe(50)
})

test('updateVisibleItems hides the scrollbar thumb when the list fits', () => {
  const oldState = { ...createDefaultState('test-application'), deltaY: 100, height: 100, items: createItems(10) }
  const newState = updateVisibleItems(oldState, { ...oldState, items: createItems(1) })
  expect(newState.scrollBarHeight).toBe(0)
})

test('updateVisibleItems keeps visible rows when only unrelated fields change', () => {
  const oldState = { ...createDefaultState('test-application'), deltaY: 100, height: 100, items: createItems(10) }
  const state = updateVisibleItems(oldState, { ...oldState, maxLineY: 5 })
  const { visibleItems } = state
  const newState = updateVisibleItems(state, { ...state, focused: true })
  expect(newState.visibleItems).toBe(visibleItems)
  expect(newState.scrollBarHeight).toBe(50)
  expect(newState.scrollBarTop).toBe(50)
})
