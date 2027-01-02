import { expect, jest, test } from '@jest/globals'
import { EditorWorker, ExtensionHost, ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { CompletionState } from '../src/parts/CompletionState/CompletionState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { loadContent } from '../src/parts/LoadContent/LoadContent.ts'

const textDocument = {
  documentId: 0,
  languageId: '',
  text: 'line1\nline2',
  uri: 'file:///test.txt',
}

test('loadContent clamps completion width to a narrow editor pane', async () => {
  const mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.getCompletionContext': () => ({ wordBefore: 'test' }),
    'Editor.getLines2': () => ['line1', 'line2'],
    'Editor.getOffsetAtCursor': () => 0,
    'Editor.getPositionAtCursor': () => ({
      columnIndex: 2,
      editorWidth: 180,
      editorX: 80,
      rowIndex: 1,
      x: 100,
      y: 200,
    }),
    'Editor.getUri': () => 'file:///test.txt',
    'Editor.getWordAtOffset': () => 'test',
  })
  const mockExtensionHostRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostCompletion.execute': () => {
      throw new Error('should not use extension host worker')
    },
  })
  const mockExtensionManagementRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': () => [
      {
        flags: 0,
        kind: 1,
        label: 'test1',
        matches: [0, 4],
        replacementRange: undefined,
        snippet: undefined,
      },
      {
        flags: 0,
        kind: 1,
        label: 'test2',
        matches: [0, 4],
        replacementRange: undefined,
        snippet: undefined,
      },
    ],
  })
  EditorWorker.set(mockEditorRpc)

  const state: CompletionState = createDefaultState('test-application')
  const newState = await loadContent(state)

  expect(newState.items).toHaveLength(2)
  expect(newState.unfilteredItems).toHaveLength(2)
  expect(newState.leadingWord).toBe('test')
  expect(newState.x).toBe(80)
  expect(newState.y).toBe(200)
  expect(newState.focusedIndex).toBe(0)
  expect(newState.maxLineY).toBe(2)
  expect(newState.version).toBe(1)
  expect(newState.width).toBe(180)

  expect(mockEditorRpc.invocations).toStrictEqual([
    ['Editor.getPositionAtCursor', 0],
    ['Editor.getOffsetAtCursor', 0],
    ['Editor.getCompletionContext', 0, false],
    ['Editor.getLines2', 0],
    ['Editor.getUri', 0],
    ['Editor.getCursorXAtColumn', 0, 1, 0],
  ])
  expect(mockExtensionManagementRpc.invocations).toStrictEqual([
    ['Extensions.invokeForApplication', 'test-application', 'Extensions.executeCompletionProvider', textDocument, 0],
  ])
  expect(mockExtensionHostRpc.invocations).toStrictEqual([])
})

test('loadContent with completions', async () => {
  const mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.getCompletionContext': () => ({ wordBefore: 'test' }),
    'Editor.getLines2': () => ['line1', 'line2'],
    'Editor.getOffsetAtCursor': () => 0,
    'Editor.getPositionAtCursor': () => ({
      columnIndex: 2,
      rowIndex: 1,
      x: 100,
      y: 200,
    }),
    'Editor.getUri': () => 'file:///test.txt',
    'Editor.getWordAtOffset': () => 'test',
  })
  const mockExtensionHostRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostCompletion.execute': () => {
      throw new Error('should not use extension host worker')
    },
  })
  const mockExtensionManagementRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': () => [
      {
        flags: 0,
        kind: 1,
        label: 'test1',
        matches: [0, 4],
        replacementRange: undefined,
        snippet: undefined,
      },
      {
        flags: 0,
        kind: 1,
        label: 'test2',
        matches: [0, 4],
        replacementRange: undefined,
        snippet: undefined,
      },
    ],
  })
  EditorWorker.set(mockEditorRpc)

  const state = createDefaultState('test-application')
  const newState = await loadContent(state)

  expect(newState.items).toHaveLength(2)
  expect(newState.unfilteredItems).toHaveLength(2)
  expect(newState.leadingWord).toBe('test')
  expect(newState.x).toBe(100)
  expect(newState.y).toBe(200)
  expect(newState.focusedIndex).toBe(0)
  expect(newState.maxLineY).toBe(2)
  expect(newState.version).toBe(1)
  expect(newState.width).toBe(200)

  expect(mockEditorRpc.invocations).toStrictEqual([
    ['Editor.getPositionAtCursor', 0],
    ['Editor.getOffsetAtCursor', 0],
    ['Editor.getCompletionContext', 0, false],
    ['Editor.getLines2', 0],
    ['Editor.getUri', 0],
    ['Editor.getCursorXAtColumn', 0, 1, 0],
  ])
  expect(mockExtensionManagementRpc.invocations).toStrictEqual([
    ['Extensions.invokeForApplication', 'test-application', 'Extensions.executeCompletionProvider', textDocument, 0],
  ])
  expect(mockExtensionHostRpc.invocations).toStrictEqual([])
})

test('loadContent waits for the cursor position and offset before requesting completions', async () => {
  const position = {
    columnIndex: 2,
    rowIndex: 1,
    x: 100,
    y: 200,
  }
  const { promise: positionPromise, resolve: resolvePosition } = Promise.withResolvers<typeof position>()
  const mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.getCompletionContext': () => ({ wordBefore: 'test' }),
    'Editor.getLines2': () => ['line1', 'line2'],
    'Editor.getOffsetAtCursor': () => 8,
    'Editor.getPositionAtCursor': () => positionPromise,
    'Editor.getUri': () => 'file:///test.txt',
  })
  const mockExtensionManagementRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': () => [],
  })
  EditorWorker.set(mockEditorRpc)

  const loading = loadContent(createDefaultState('test-application'))
  await new Promise<void>((resolve) => setImmediate(resolve))
  const providerCallsBeforePosition = mockExtensionManagementRpc.invocations.length
  resolvePosition(position)
  const { columnIndex, rowIndex } = await loading

  expect(providerCallsBeforePosition).toBe(0)
  expect(mockExtensionManagementRpc.invocations).toStrictEqual([
    ['Extensions.invokeForApplication', 'test-application', 'Extensions.executeCompletionProvider', textDocument, 8],
  ])
  expect(rowIndex).toBe(position.rowIndex)
  expect(columnIndex).toBe(position.columnIndex)
})

test('loadContent requests the word at the cursor while completion providers are still running', async () => {
  const { promise: completionsPromise, resolve: resolveCompletions } = Promise.withResolvers<[]>()
  const mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.getCompletionContext': () => ({ wordBefore: 'test' }),
    'Editor.getLines2': () => ['line1', 'line2'],
    'Editor.getOffsetAtCursor': () => 0,
    'Editor.getPositionAtCursor': () => ({
      columnIndex: 2,
      rowIndex: 1,
      x: 100,
      y: 200,
    }),
    'Editor.getUri': () => 'file:///test.txt',
  })
  const mockExtensionManagementRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': () => completionsPromise,
  })
  EditorWorker.set(mockEditorRpc)

  const loading = loadContent(createDefaultState('test-application'))
  await new Promise<void>((resolve) => setImmediate(resolve))
  const wordRequestsWhileProvidersPending = mockEditorRpc.invocations.filter(([method]) => method === 'Editor.getCompletionContext').length
  const providerCallsWhileProvidersPending = mockExtensionManagementRpc.invocations.length
  resolveCompletions([])
  const newState = await loading

  expect(providerCallsWhileProvidersPending).toBe(1)
  expect(wordRequestsWhileProvidersPending).toBe(1)
  expect(newState.leadingWord).toBe('test')
})

test('loadContent with no completions', async () => {
  const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

  const mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.getCompletionContext': () => ({ wordBefore: 'test' }),
    'Editor.getLines2': () => ['line1', 'line2'],
    'Editor.getOffsetAtCursor': () => 0,
    'Editor.getPositionAtCursor': () => ({
      columnIndex: 2,
      rowIndex: 1,
      x: 100,
      y: 200,
    }),
    'Editor.getUri': () => 'file:///test.txt',
    'Editor.getWordAtOffset': () => 'test',
  })
  const mockExtensionHostRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostCompletion.execute': () => {
      throw new Error('should not use extension host worker')
    },
  })
  const mockExtensionManagementRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': () => [],
  })
  EditorWorker.set(mockEditorRpc)

  const state = createDefaultState('test-application')
  const newState = await loadContent(state)

  expect(newState.items).toHaveLength(0)
  expect(newState.unfilteredItems).toHaveLength(0)
  expect(newState.leadingWord).toBe('test')
  expect(newState.focusedIndex).toBe(-1)
  expect(newState.maxLineY).toBe(0)

  expect(mockEditorRpc.invocations).toStrictEqual([
    ['Editor.getPositionAtCursor', 0],
    ['Editor.getOffsetAtCursor', 0],
    ['Editor.getCompletionContext', 0, false],
    ['Editor.getLines2', 0],
    ['Editor.getUri', 0],
    ['Editor.getCursorXAtColumn', 0, 1, 0],
  ])
  expect(mockExtensionManagementRpc.invocations).toStrictEqual([
    ['Extensions.invokeForApplication', 'test-application', 'Extensions.executeCompletionProvider', textDocument, 0],
  ])
  expect(mockExtensionHostRpc.invocations).toStrictEqual([])

  consoleErrorSpy.mockRestore()
})

test('loadContent with error in getPositionAtCursor', async () => {
  const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

  const mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.getCompletionContext': () => ({ wordBefore: 'test' }),
    'Editor.getLines2': () => ['line1', 'line2'],
    'Editor.getOffsetAtCursor': () => 0,
    'Editor.getPositionAtCursor': () => {
      throw new Error('Failed to get position')
    },
    'Editor.getUri': () => 'file:///test.txt',
    'Editor.getWordAtOffset': () => 'test',
  })
  const mockExtensionManagementRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': () => [],
  })
  EditorWorker.set(mockEditorRpc)
  const state = createDefaultState('test-application')
  await expect(loadContent(state)).rejects.toThrow('Failed to get position')

  expect(mockEditorRpc.invocations).toStrictEqual([['Editor.getPositionAtCursor', 0]])
  expect(mockExtensionManagementRpc.invocations).toStrictEqual([])

  consoleErrorSpy.mockRestore()
})
