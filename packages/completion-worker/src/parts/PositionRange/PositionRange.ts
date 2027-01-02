import type { Range } from '../Change/Change.ts'

export interface PositionRange {
  readonly end: Range
  readonly start: Range
}
