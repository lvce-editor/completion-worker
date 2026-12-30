import { expect, jest, test } from '@jest/globals'
import { IconThemeWorker } from '@lvce-editor/rpc-registry'
import type { CompletionItem } from '../src/parts/CompletionItem/CompletionItem.ts'
import { addFileIcons, getBaseName } from '../src/parts/AddFileIcons/AddFileIcons.ts'
import * as EditorCompletionType from '../src/parts/EditorCompletionType/EditorCompletionType.ts'

interface IconRequest {
  readonly name: string
  readonly type: number
}

const createItem = (label: string, kind: number, fileIcon?: string): CompletionItem => ({
  ...(fileIcon !== undefined && { fileIcon }),
  flags: 0,
  kind,
  label,
  matches: [],
  replacementRange: undefined,
  snippet: undefined,
})

test('getBaseName returns the last name segment', () => {
  expect(getBaseName('config.yaml')).toBe('config.yaml')
  expect(getBaseName('./src/a.ts')).toBe('a.ts')
  expect(getBaseName('src/')).toBe('src')
  expect(getBaseName('src\\nested\\b.ts')).toBe('b.ts')
  expect(getBaseName('dir//')).toBe('dir')
  expect(getBaseName('/')).toBe('')
  expect(getBaseName('')).toBe('')
})

test('addFileIcons sets icon theme icons for file and folder items', async () => {
  using mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': (requests: readonly IconRequest[]) => requests.map((request) => `/icons/${request.type}-${request.name}.svg`),
  })
  const items = [
    createItem('config.yaml', EditorCompletionType.File),
    createItem('src/', EditorCompletionType.Folder),
    createItem('./guide.md', EditorCompletionType.File),
  ]
  const result = await addFileIcons(items)
  expect(result).toStrictEqual([
    { ...items[0], fileIcon: '/icons/1-config.yaml.svg' },
    { ...items[1], fileIcon: '/icons/2-src.svg' },
    { ...items[2], fileIcon: '/icons/1-guide.md.svg' },
  ])
  expect(mockRpc.invocations).toStrictEqual([
    [
      'IconTheme.getIcons',
      [
        { name: 'config.yaml', type: 1 },
        { name: 'src', type: 2 },
        { name: 'guide.md', type: 1 },
      ],
    ],
  ])
})

test('addFileIcons de-duplicates requests for the same name and type', async () => {
  using mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': (requests: readonly IconRequest[]) => requests.map(() => '/icons/a.svg'),
  })
  const items = [
    createItem('./a.ts', EditorCompletionType.File),
    createItem('a.ts', EditorCompletionType.File),
    createItem('a.ts', EditorCompletionType.Folder),
  ]
  const result = await addFileIcons(items)
  expect(result.map((item) => item.fileIcon)).toStrictEqual(['/icons/a.svg', '/icons/a.svg', '/icons/a.svg'])
  expect(mockRpc.invocations).toStrictEqual([
    [
      'IconTheme.getIcons',
      [
        { name: 'a.ts', type: 1 },
        { name: 'a.ts', type: 2 },
      ],
    ],
  ])
})

test('addFileIcons leaves other kinds untouched and skips the request', async () => {
  using mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => {
      throw new Error('should not be called')
    },
  })
  const items = [createItem('test', EditorCompletionType.Keyword, '/icons/injected.svg')]
  const result = await addFileIcons(items)
  expect(result).toBe(items)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('addFileIcons does not request icons for items without a name', async () => {
  using mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => {
      throw new Error('should not be called')
    },
  })
  const items = [createItem('/', EditorCompletionType.File, '/icons/injected.svg')]
  const result = await addFileIcons(items)
  expect(result).toStrictEqual([{ ...items[0], fileIcon: '' }])
  expect(mockRpc.invocations).toStrictEqual([])
})

test('addFileIcons replaces a fileIcon supplied by the provider for file items', async () => {
  using _mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => [''],
  })
  const items = [createItem('a', EditorCompletionType.File, '/icons/injected.svg')]
  const result = await addFileIcons(items)
  expect(result).toStrictEqual([{ ...items[0], fileIcon: '' }])
})

test('addFileIcons uses an empty icon for non-string results and missing results', async () => {
  using _mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => [42],
  })
  const items = [createItem('a.ts', EditorCompletionType.File), createItem('b.ts', EditorCompletionType.File)]
  const result = await addFileIcons(items)
  expect(result).toStrictEqual([
    { ...items[0], fileIcon: '' },
    { ...items[1], fileIcon: '' },
  ])
})

test('addFileIcons returns empty icons when the icon theme fails', async () => {
  const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
  using _mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => {
      throw new Error('icon theme unavailable')
    },
  })
  const items = [createItem('a.ts', EditorCompletionType.File)]
  const result = await addFileIcons(items)
  expect(result).toStrictEqual([{ ...items[0], fileIcon: '' }])
  expect(consoleErrorSpy).toHaveBeenCalledTimes(2)
  consoleErrorSpy.mockRestore()
})

test('addFileIcons handles an empty list', async () => {
  const result = await addFileIcons([])
  expect(result).toStrictEqual([])
})
