import * as Assert from '../Assert/Assert.ts'

export const getListHeight = (itemsLength: number, itemHeight: number, maxHeight: number): number => {
  Assert.number(itemsLength)
  Assert.number(itemHeight)
  Assert.number(maxHeight)
  if (itemsLength === 0) {
    return itemHeight
  }
  const totalHeight = itemsLength * itemHeight
  // only whole rows may be visible, so round the limit down to a multiple of the item height
  const roundedMaxHeight = Math.max(itemHeight, Math.floor(maxHeight / itemHeight) * itemHeight)
  return Math.min(totalHeight, roundedMaxHeight)
}
