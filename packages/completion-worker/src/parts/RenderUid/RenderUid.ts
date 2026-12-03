import type { CompletionState } from '../CompletionState/CompletionState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as RenderMethod from '../RenderMethod/RenderMethod.ts'

export const renderUid = (oldState: CompletionState, newState: CompletionState): RenderCommand => {
  const { editorUid, uid } = newState
  return [RenderMethod.SetUid, uid, editorUid]
}
