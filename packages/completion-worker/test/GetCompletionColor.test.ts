import { expect, test } from '@jest/globals'
import * as EditorCompletionType from '../src/parts/EditorCompletionType/EditorCompletionType.ts'
import * as GetCompletionColor from '../src/parts/GetCompletionColor/GetCompletionColor.ts'

test('returns a hex color for a Color completion', () => {
  expect(GetCompletionColor.getCompletionColor({ color: '#ff6347', kind: EditorCompletionType.Color })).toBe('#ff6347')
})

test('accepts short hex, rgb and hsl values', () => {
  expect(GetCompletionColor.getCompletionColor({ color: '#fff', kind: EditorCompletionType.Color })).toBe('#fff')
  expect(GetCompletionColor.getCompletionColor({ color: '#ff000080', kind: EditorCompletionType.Color })).toBe('#ff000080')
  expect(GetCompletionColor.getCompletionColor({ color: 'rgb(102, 51, 153)', kind: EditorCompletionType.Color })).toBe('rgb(102, 51, 153)')
  expect(GetCompletionColor.getCompletionColor({ color: 'hsl(270 50% 40% / 0.5)', kind: EditorCompletionType.Color })).toBe('hsl(270 50% 40% / 0.5)')
})

test('returns undefined when the item has no color', () => {
  expect(GetCompletionColor.getCompletionColor({ kind: EditorCompletionType.Color })).toBeUndefined()
  expect(GetCompletionColor.getCompletionColor({ color: '', kind: EditorCompletionType.Color })).toBeUndefined()
})

test('returns undefined for an invalid color', () => {
  expect(GetCompletionColor.getCompletionColor({ color: 'tomato', kind: EditorCompletionType.Color })).toBeUndefined()
  expect(GetCompletionColor.getCompletionColor({ color: '#ggg', kind: EditorCompletionType.Color })).toBeUndefined()
  expect(GetCompletionColor.getCompletionColor({ color: '#12345', kind: EditorCompletionType.Color })).toBeUndefined()
  expect(GetCompletionColor.getCompletionColor({ color: 'red;background:url(x)', kind: EditorCompletionType.Color })).toBeUndefined()
})

test('ignores colors on items of other kinds', () => {
  expect(GetCompletionColor.getCompletionColor({ color: '#ff6347', kind: EditorCompletionType.Value })).toBeUndefined()
})
