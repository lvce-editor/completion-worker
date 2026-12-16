import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { isEqual } from '../src/parts/DiffItems/DiffItems.ts'
import { updateVisibleItems } from '../src/parts/UpdateVisibleItems/UpdateVisibleItems.ts'

test('isEqual preserves rows when only the widget position changes', () => {
  const state = createDefaultState('test-application')
  expect(isEqual(state, { ...state, x: 5 })).toBe(true)
})

test('isEqual detects a change in visible rows with the same scrollbar inputs', () => {
  const state = createDefaultState('test-application')
  const before = updateVisibleItems(state, {
    ...state,
    items: [{ flags: 0, kind: 1, label: 'item', matches: [], replacementRange: undefined, snippet: undefined }],
    maxLineY: 1,
  })
  const after = updateVisibleItems(before, { ...before, focusedIndex: 0 })
  expect(isEqual(before, after)).toBe(false)
})

test('isEqual detects a scrollbar offset change', () => {
  const state = createDefaultState('test-application')
  expect(isEqual(state, { ...state, deltaY: 1 })).toBe(false)
})
