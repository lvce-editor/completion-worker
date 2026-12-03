import { expect, test } from '@jest/globals'
import type { CompletionState } from '../src/parts/CompletionState/CompletionState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { isEqual } from '../src/parts/DiffItems/DiffItems.ts'

test('isEqual - same items and focusedIndex', () => {
  const oldState: CompletionState = {
    ...createDefaultState('test-application'),
    focusedIndex: 1,
    items: [
      { flags: 0, kind: 1, label: 'item1', matches: [] },
      { flags: 0, kind: 1, label: 'item2', matches: [] },
    ],
  }
  const newState: CompletionState = {
    ...oldState,
    focusedIndex: 1,
  }

  const result = isEqual(oldState, newState)

  expect(result).toBe(true)
})

test('isEqual - different items', () => {
  const oldState: CompletionState = {
    ...createDefaultState('test-application'),
    focusedIndex: 1,
    items: [
      { flags: 0, kind: 1, label: 'item1', matches: [] },
      { flags: 0, kind: 1, label: 'item2', matches: [] },
    ],
  }
  const newState: CompletionState = {
    ...createDefaultState('test-application'),
    focusedIndex: 1,
    items: [
      { flags: 0, kind: 1, label: 'item1', matches: [] },
      { flags: 0, kind: 1, label: 'item3', matches: [] },
    ],
  }

  const result = isEqual(oldState, newState)

  expect(result).toBe(false)
})

test('isEqual - different focusedIndex', () => {
  const oldState: CompletionState = {
    ...createDefaultState('test-application'),
    focusedIndex: 1,
    items: [
      { flags: 0, kind: 1, label: 'item1', matches: [] },
      { flags: 0, kind: 1, label: 'item2', matches: [] },
    ],
  }
  const newState: CompletionState = {
    ...createDefaultState('test-application'),
    focusedIndex: 0,
    items: [
      { flags: 0, kind: 1, label: 'item1', matches: [] },
      { flags: 0, kind: 1, label: 'item2', matches: [] },
    ],
  }

  const result = isEqual(oldState, newState)

  expect(result).toBe(false)
})
