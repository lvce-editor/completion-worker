import type { CompletionState } from '../CompletionState/CompletionState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as RenderMethod from '../RenderMethod/RenderMethod.ts'

// .EditorCompletion has a 1px border and the global box-sizing is border-box,
// so the outer height must include both borders to leave the list height for whole rows.
const borderHeight = 2

export const renderBounds = (oldState: CompletionState, newState: CompletionState): RenderCommand => {
  const { height, items, uid, width, x, y } = newState
  // the empty-result popup keeps its existing outer height
  const outerHeight = items.length === 0 ? height : height + borderHeight
  return [RenderMethod.SetBounds, uid, x, y, width, outerHeight]
}
