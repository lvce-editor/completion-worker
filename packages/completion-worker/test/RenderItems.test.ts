import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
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

test('renderItems renders the stored scrollbar thumb', () => {
  const oldState = createDefaultState('test-application')
  const newState = { ...oldState, scrollBarHeight: 50, scrollBarTop: 10 }
  const command = renderItems(oldState, newState)
  expect(command[2]).toContainEqual({
    childCount: 0,
    className: ClassNames.ScrollBarThumb,
    height: '50px',
    translate: '0px 10px',
    type: VirtualDomElements.Div,
  })
})
