import type { CompletionState } from '../CompletionState/CompletionState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as GetCompletionVirtualDom from '../GetCompletionVirtualDom/GetCompletionVirtualDom.ts'
import * as RenderMethod from '../RenderMethod/RenderMethod.ts'

export const renderItems = (oldState: CompletionState, newState: CompletionState): RenderCommand => {
  const { scrollBarHeight, scrollBarTop, uid, visibleItems } = newState
  const dom = GetCompletionVirtualDom.getCompletionVirtualDom(visibleItems, scrollBarHeight, scrollBarTop)
  return [RenderMethod.SetDom2, uid, dom]
}
