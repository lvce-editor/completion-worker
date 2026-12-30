import { test, expect } from '@jest/globals'
import { getListHeight } from '../src/parts/GetListHeight/GetListHeight.ts'

test('getListHeight returns itemHeight when itemsLength is 0', () => {
  const result = getListHeight(0, 20, 100)
  expect(result).toBe(20)
})

test('getListHeight returns total height when less than maxHeight', () => {
  const result = getListHeight(3, 20, 100)
  expect(result).toBe(60)
})

test('getListHeight returns maxHeight when total height exceeds maxHeight', () => {
  const result = getListHeight(10, 20, 100)
  expect(result).toBe(100)
})

test('getListHeight rounds maxHeight down to whole rows', () => {
  expect(getListHeight(10, 20, 150)).toBe(140)
  expect(getListHeight(10, 20, 160)).toBe(160)
})

test('getListHeight keeps at least one row when maxHeight is smaller than itemHeight', () => {
  expect(getListHeight(10, 20, 15)).toBe(20)
})

test('getListHeight throws error for invalid inputs', () => {
  for (const [count, itemHeight, maxHeight] of [
    ['invalid', 20, 100],
    [5, 'invalid', 100],
    [5, 20, 'invalid'],
  ]) {
    // @ts-expect-error Verify callers without TypeScript receive an error for nonnumeric dimensions.
    expect(() => getListHeight(count, itemHeight, maxHeight)).toThrow('expected value to be of type number')
  }
})
