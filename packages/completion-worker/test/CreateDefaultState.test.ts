import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'

test('createDefaultState uses -1 for rowIndex and columnIndex when no cursor position is known', () => {
  const { columnIndex, rowIndex } = createDefaultState('test-application')
  expect(rowIndex).toBe(-1)
  expect(columnIndex).toBe(-1)
})
