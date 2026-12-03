import { expect, test } from '@jest/globals'
import { getIndexFromPosition } from '../src/parts/GetIndexFromPosition/GetIndexFromPosition.js'

test.each([
  ['basic functionality', 100, 150, 20, 2],
  ['click on first item', 100, 110, 20, 0],
  ['click on second item', 100, 130, 20, 1],
  ['click on third item', 100, 150, 20, 2],
  ['click before first item', 100, 90, 20, -1],
  ['click exactly on boundary', 100, 100, 20, 0],
  ['click near end of item', 100, 119, 20, 0],
  ['different item heights', 50, 100, 10, 5],
  ['fractional result should floor', 100, 125, 20, 1],
])('getIndexFromPosition - %s', (_description, y, clientY, itemHeight, index) => {
  expect(getIndexFromPosition(y, clientY, itemHeight)).toBe(index)
})
