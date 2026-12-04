import * as CompletionStates from '../CompletionStates/CompletionStates.ts'
import { createDefaultState } from '../CreateDefaultState/CreateDefaultState.ts'

export const create = (
  uid: number,
  x: number,
  y: number,
  width: number,
  height: number,
  editorUid: number,
  editorLanguageId: string,
  applicationId: string | undefined,
): void => {
  if (applicationId !== undefined && typeof applicationId !== 'string') {
    throw new TypeError('applicationId must be a string when provided')
  }
  const state = {
    ...createDefaultState(applicationId),
    editorLanguageId,
    editorUid,
    uid,
  }
  CompletionStates.set(uid, state, state)
}
