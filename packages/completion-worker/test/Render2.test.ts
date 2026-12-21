import { beforeEach, expect, test } from '@jest/globals'
import * as CompletionStates from '../src/parts/CompletionStates/CompletionStates.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as Diff2 from '../src/parts/Diff2/Diff2.ts'
import * as DiffType from '../src/parts/DiffType/DiffType.ts'
import { render2 } from '../src/parts/Render2/Render2.ts'

beforeEach(() => {
  CompletionStates.clear()
})

test('render2 returns commands from applyRender', () => {
  const oldState = createDefaultState('test-application')
  const diffResult = [DiffType.RenderItems]
  const uid = 1

  CompletionStates.set(uid, oldState, oldState)
  const result = render2(uid, diffResult)

  expect(result).toBeDefined()
  expect(Array.isArray(result)).toBe(true)
})

test('render2 renders state changes made between diff2 and render2', () => {
  const uid = 2
  const state = createDefaultState('test-application')
  CompletionStates.set(uid, state, state)
  const diffResult = Diff2.diff2(uid)
  expect(diffResult).toStrictEqual([])
  const { height } = state
  CompletionStates.set(uid, state, { ...state, height: height + 100 })

  const result = render2(uid, diffResult)

  expect(result.length).toBeGreaterThan(0)
  expect(Diff2.diff2(uid)).toStrictEqual([])
})
