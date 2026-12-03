import { test, expect } from '@jest/globals'
import { getFinalDeltaY } from '../src/parts/GetFinalDeltaY/GetFinalDeltaY.ts'

test.each([
  ['content fits in height', 100, 20, 4, 0],
  ['content exceeds height', 50, 20, 4, 30],
  ['empty items', 100, 20, 0, 0],
  ['single item', 100, 20, 1, 0],
  ['exact fit', 100, 20, 5, 0],
])('getFinalDeltaY handles %s', (_description, height, itemHeight, count, delta) => {
  expect(getFinalDeltaY(height, itemHeight, count)).toBe(delta)
})
