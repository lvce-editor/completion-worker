import { expect, test } from '@jest/globals'
import { getNewOffsets } from '../src/parts/GetNewOffsets/GetNewOffsets.ts'

test('getNewOffsets - includes the last item when scrolled to the bottom', () => {
  const itemHeight = 20
  const itemCount = 100
  const height = 150
  const finalDeltaY = itemCount * itemHeight - height
  const result = getNewOffsets(itemHeight, finalDeltaY, 0, height, 0, 100_000, itemCount)
  expect(result).toStrictEqual({
    modified: true,
    newDeltaY: 1850,
    newMaxLineY: 100,
    newMinLineY: 92,
  })
})

test('getNewOffsets - limits visible items in the middle of the list', () => {
  const result = getNewOffsets(20, 1850, 0, 150, 0, 400, 100)
  expect(result).toStrictEqual({
    modified: true,
    newDeltaY: 400,
    newMaxLineY: 29,
    newMinLineY: 20,
  })
})

test('getNewOffsets - not modified when deltaY does not change', () => {
  const result = getNewOffsets(20, 1850, 0, 150, 0, -100, 100)
  expect(result.modified).toBe(false)
})
