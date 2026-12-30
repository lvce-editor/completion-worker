import { expect, test } from '@jest/globals'
import type { CompletionItem } from '../src/parts/CompletionItem/CompletionItem.ts'
import * as EditorCompletionType from '../src/parts/EditorCompletionType/EditorCompletionType.ts'
import * as GetCompletionFileIcon from '../src/parts/GetCompletionFileIcon/GetCompletionFileIcon.ts'

const createItem = (kind: number, fileIcon?: string): CompletionItem => ({
  ...(fileIcon !== undefined && { fileIcon }),
  flags: 0,
  kind,
  label: 'item',
  matches: [],
  replacementRange: undefined,
  snippet: undefined,
})

test('file returns the icon theme icon', () => {
  const item = createItem(EditorCompletionType.File, '/icons/file.svg')
  expect(GetCompletionFileIcon.getCompletionFileIcon(item)).toBe('/icons/file.svg')
})

test('folder returns the icon theme icon', () => {
  const item = createItem(EditorCompletionType.Folder, '/icons/folder.svg')
  expect(GetCompletionFileIcon.getCompletionFileIcon(item)).toBe('/icons/folder.svg')
})

test('file without an icon theme icon returns an empty string', () => {
  expect(GetCompletionFileIcon.getCompletionFileIcon(createItem(EditorCompletionType.File))).toBe('')
  expect(GetCompletionFileIcon.getCompletionFileIcon(createItem(EditorCompletionType.File, ''))).toBe('')
})

test('folder without an icon theme icon returns an empty string', () => {
  expect(GetCompletionFileIcon.getCompletionFileIcon(createItem(EditorCompletionType.Folder))).toBe('')
})

test('other kinds ignore fileIcon', () => {
  const item = createItem(EditorCompletionType.Keyword, '/icons/file.svg')
  expect(GetCompletionFileIcon.getCompletionFileIcon(item)).toBe('')
})
