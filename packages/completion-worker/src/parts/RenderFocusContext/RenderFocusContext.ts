import type { CompletionState } from '../CompletionState/CompletionState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as WhenExpression from '../WhenExpression/WhenExpression.ts'

export const renderFocusContext = (oldState: CompletionState, newState: CompletionState): RenderCommand => {
  return [/* method */ 'Viewlet.setFocusContext', WhenExpression.FocusEditorCompletions]
}
