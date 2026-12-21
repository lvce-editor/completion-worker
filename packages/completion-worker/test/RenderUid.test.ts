import { test, expect } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as RenderMethod from '../src/parts/RenderMethod/RenderMethod.ts'
import { renderUid } from '../src/parts/RenderUid/RenderUid.ts'

test('renderUid', () => {
  const oldState = createDefaultState('test-application')
  const newState = {
    ...createDefaultState('test-application'),
    editorUid: 456,
    uid: 123,
  }
  const result = renderUid(oldState, newState)
  expect(result).toStrictEqual([RenderMethod.SetUid, 123, 456])
})
