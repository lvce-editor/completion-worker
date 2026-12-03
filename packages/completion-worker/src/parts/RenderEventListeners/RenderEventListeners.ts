import type { CompletionState } from '../CompletionState/CompletionState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import { getEventListeners } from '../GetEventListeners/GetEventListeners.ts'
import * as RenderMethod from '../RenderMethod/RenderMethod.ts'

export const renderEventListeners = (state: CompletionState): RenderCommand => {
  const { uid } = state
  const eventListeners = getEventListeners()
  return [RenderMethod.SetEventListeners, uid, eventListeners]
}
