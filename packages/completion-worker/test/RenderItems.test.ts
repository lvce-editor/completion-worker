import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { renderItems } from '../src/parts/RenderItems/RenderItems.ts'
import { updateVisibleItems } from '../src/parts/UpdateVisibleItems/UpdateVisibleItems.ts'

test('renderItems uses the stored visible rows', () => {
  const oldState = createDefaultState('test-application')
  const newState = updateVisibleItems(oldState, {
    ...oldState,
    focusedIndex: 0,
    items: [{ flags: 0, kind: 1, label: 'test', matches: [], replacementRange: undefined, snippet: undefined }],
    maxLineY: 1,
  })
  const command = renderItems(oldState, newState)
  expect(command[2]).toContainEqual(expect.objectContaining({ text: 'test' }))
})
