import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { renderBounds } from '../src/parts/RenderBounds/RenderBounds.ts'
import * as RenderMethod from '../src/parts/RenderMethod/RenderMethod.ts'

test('renderBounds', () => {
  const oldState = createDefaultState('test-application')
  const newState = {
    ...createDefaultState('test-application'),
    height: 400,
    uid: 1,
    width: 300,
    x: 100,
    y: 200,
  }

  const result = renderBounds(oldState, newState)

  expect(result).toStrictEqual([RenderMethod.SetBounds, 1, 100, 200, 300, 400])
})

test('renderBounds adds the popup border to a non-empty list height', () => {
  const oldState = createDefaultState('test-application')
  const newState = {
    ...createDefaultState('test-application'),
    height: 160,
    items: [{ flags: 0, kind: 0, label: 'a', matches: [], replacementRange: undefined, snippet: undefined }],
    uid: 1,
    width: 300,
    x: 100,
    y: 200,
  }

  const result = renderBounds(oldState, newState)

  expect(result).toStrictEqual([RenderMethod.SetBounds, 1, 100, 200, 300, 162])
})
