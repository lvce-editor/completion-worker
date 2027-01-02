import { expect, test } from '@jest/globals'
import { EditorWorker, ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import { get } from '../src/parts/CompletionStates/CompletionStates.ts'
import { create } from '../src/parts/Create/Create.ts'
import { loadContent } from '../src/parts/LoadContent/LoadContent.ts'
import { select } from '../src/parts/Select/Select.ts'

test('completion discovery and resolution stay in the owning application', async () => {
  const editorRpc = EditorWorker.registerMockRpc({
    'Editor.applyEdit2': () => undefined,
    'Editor.closeWidget2': () => undefined,
    'Editor.getCompletionContext': () => ({ wordBefore: 'gr' }),
    'Editor.getLanguageId': () => 'plaintext',
    'Editor.getLines2': () => ['gr'],
    'Editor.getOffsetAtCursor': () => 2,
    'Editor.getPositionAtCursor': () => ({ columnIndex: 2, rowIndex: 0, x: 0, y: 0 }),
    'Editor.getSelections2': () => new Uint32Array([0, 2, 0, 2]),
    'Editor.getUri': () => 'memfs:///preview/example.txt',
  })
  const extensionRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': (applicationId: string, command: string): unknown => {
      if (command === 'Extensions.executeCompletionProvider') {
        return [{ label: applicationId === 'preview' ? 'green' : 'grass' }]
      }
      expect(command).toBe('Extensions.executeResolveCompletionItemProvider')
      return { snippet: applicationId === 'preview' ? 'green-resolved' : 'blue-resolved' }
    },
  })
  create(8, 0, 0, 0, 0, 7, 'plaintext', 'preview')
  create(9, 0, 0, 0, 0, 7, 'plaintext', 'other-application')
  const previewState = await loadContent(get(8).newState)
  const otherState = await loadContent(get(9).newState)
  expect(previewState.applicationId).toBe('preview')
  expect(otherState.applicationId).toBe('other-application')
  expect(previewState.items.map((item) => item.label)).toStrictEqual(['green'])
  expect(otherState.items.map((item) => item.label)).toStrictEqual(['grass'])
  await select(previewState, previewState.items[0])
  expect(extensionRpc.invocations.map((call) => call.slice(0, 3))).toStrictEqual([
    ['Extensions.invokeForApplication', 'preview', 'Extensions.executeCompletionProvider'],
    ['Extensions.invokeForApplication', 'other-application', 'Extensions.executeCompletionProvider'],
    ['Extensions.invokeForApplication', 'preview', 'Extensions.executeResolveCompletionItemProvider'],
  ])
  const applied = editorRpc.invocations.find((call) => call[0] === 'Editor.applyEdit2')
  expect(applied).toBeDefined()
  expect(JSON.stringify(applied)).toContain('green-resolved')
})
