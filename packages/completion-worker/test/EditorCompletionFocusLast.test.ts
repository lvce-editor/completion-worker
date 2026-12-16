import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { focusLast } from '../src/parts/EditorCompletionFocusLast/EditorCompletionFocusLast.ts'

test('focusLast', () => {
  const state = {
    ...createDefaultState('test-application'),
    finalDeltaY: 140,
    height: 60,
    items: Array.from({ length: 10 }, () => ({ flags: 0, kind: 1, label: '', matches: [], replacementRange: undefined, snippet: undefined })),
    maxLineY: 3,
  }
  const result = focusLast(state)
  expect(result).toMatchObject({
    deltaY: 140,
    focused: true,
    focusedIndex: 9,
    maxLineY: 10,
    minLineY: 7,
  })
})
