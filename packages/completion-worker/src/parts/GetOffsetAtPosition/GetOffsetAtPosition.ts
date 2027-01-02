export const getOffsetAtPosition = (lines: readonly string[], rowIndex: number, columnIndex: number): number => {
  let offset = columnIndex
  for (let i = 0; i < rowIndex; i++) {
    offset += lines[i].length + 1
  }
  return offset
}
