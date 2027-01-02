import { expect, test } from '@jest/globals'
import { EditorWorker, ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { CompletionItem } from '../src/parts/CompletionItem/CompletionItem.ts'
import type { ExpandedSnippet } from '../src/parts/ExpandSnippet/ExpandSnippet.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getEdits } from '../src/parts/GetEdits/GetEdits.ts'

const { autoClosingCompletionPairs } = createDefaultState('test-application')

interface Options {
  readonly expanded?: ExpandedSnippet
  readonly item?: Partial<CompletionItem>
  readonly lines?: readonly string[]
  readonly resolved?: unknown
  readonly selections?: readonly number[]
}

const expandedCall: ExpandedSnippet = {
  tabStops: [
    { endOffset: 5, startOffset: 4 },
    { endOffset: 6, startOffset: 6 },
  ],
  text: 'add(a)',
}

const expandedEmptyCall: ExpandedSnippet = {
  tabStops: [
    { endOffset: 4, startOffset: 4 },
    { endOffset: 5, startOffset: 5 },
  ],
  text: 'add()',
}

const run = async ({
  expanded = expandedCall,
  item = { snippet: 'add(${1:a})', snippetPlaceholders: true },
  lines = ['ad'],
  resolved,
  selections = [0, 2, 0, 2],
}: Options): Promise<{ readonly edit: Awaited<ReturnType<typeof getEdits>>; readonly expandedSnippets: readonly string[] }> => {
  const expandedSnippets: string[] = []
  using _editorRpc = EditorWorker.registerMockRpc({
    'Editor.expandSnippet': (snippet: string) => {
      expandedSnippets.push(snippet)
      return expanded
    },
    'Editor.getLanguageId': () => 'typescript',
    'Editor.getLines2': () => lines,
    'Editor.getOffsetAtCursor': () => 2,
    'Editor.getSelections2': () => selections,
    'Editor.getUri': () => 'file:///test.ts',
  })
  using _extensionManagementRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': () => resolved,
  })
  const completionItem: CompletionItem = { flags: 0, kind: 1, label: 'add', matches: [], replacementRange: undefined, snippet: undefined, ...item }
  const edit = await getEdits(1, 'ad', completionItem, 'test-application', autoClosingCompletionPairs)
  return { edit, expandedSnippets }
}

test('getEdits - expands a marked snippet and selects the first placeholder', async () => {
  const { edit, expandedSnippets } = await run({ lines: ['x', 'ad'], selections: [1, 2, 1, 2] })
  expect(expandedSnippets).toStrictEqual(['add(${1:a})'])
  expect(edit.changes[0].inserted).toStrictEqual(['add(a)'])
  expect(edit.selectionChanges).toStrictEqual(new Uint32Array([1, 4, 1, 5]))
  expect(edit.tabStops).toStrictEqual([
    { endOffset: 7, startOffset: 6 },
    { endOffset: 8, startOffset: 8 },
  ])
})

test.each([undefined, false])('getEdits - inserts an unmarked snippet as text: %s', async (snippetPlaceholders) => {
  const snippet = 'add(${1:a}, $2, $)'
  const { edit, expandedSnippets } = await run({
    item: { snippet, ...(snippetPlaceholders !== undefined && { snippetPlaceholders }) },
  })
  expect(expandedSnippets).toStrictEqual([])
  expect(edit.changes[0].inserted).toStrictEqual([snippet])
  expect(edit.selectionChanges).toBeUndefined()
  expect(edit).not.toHaveProperty('tabStops')
})

test('getEdits - a resolved snippet needs its own marker', async () => {
  const { edit, expandedSnippets } = await run({ resolved: { snippet: 'add($1)' } })
  expect(expandedSnippets).toStrictEqual([])
  expect(edit.changes[0].inserted).toStrictEqual(['add($1)'])
})

test('getEdits - expands a marked resolved snippet', async () => {
  const { edit, expandedSnippets } = await run({ item: {}, resolved: { snippet: 'add(${1:a})', snippetPlaceholders: true } })
  expect(expandedSnippets).toStrictEqual(['add(${1:a})'])
  expect(edit.selectionChanges).toStrictEqual(new Uint32Array([0, 4, 0, 5]))
})

test('getEdits - the marker alone does not change the label', async () => {
  const { edit, expandedSnippets } = await run({ item: { label: '$1', snippetPlaceholders: true } })
  expect(expandedSnippets).toStrictEqual([])
  expect(edit.changes[0].inserted).toStrictEqual(['$1'])
})

test('getEdits - indents the lines of a marked snippet', async () => {
  const { expandedSnippets } = await run({
    item: { snippet: 'if ($1) {\r\n  $2\n}', snippetPlaceholders: true },
    lines: ['    if'],
    selections: [0, 6, 0, 6],
  })
  expect(expandedSnippets).toStrictEqual(['if ($1) {\n      $2\n    }'])
})

test('getEdits - uses the replacement range for the tab stops', async () => {
  const { edit } = await run({
    item: { replacementRange: { endOffset: 6, startOffset: 2 }, snippet: 'add(${1:a})', snippetPlaceholders: true },
    lines: ['x', 'a.ad'],
    selections: [1, 4, 1, 4],
  })
  expect(edit.changes[0]).toMatchObject({
    deleted: ['a.ad'],
    end: { columnIndex: 4, rowIndex: 1 },
    start: { columnIndex: 0, rowIndex: 1 },
  })
  expect(edit.tabStops?.[0]).toStrictEqual({ endOffset: 7, startOffset: 6 })
})

test('getEdits - combines additional edits and placeholders', async () => {
  const { edit } = await run({
    lines: ['', 'ad'],
    resolved: {
      additionalEdits: [{ endOffset: 0, inserted: 'import\n', startOffset: 0 }],
      selectionRange: { endOffset: 1, startOffset: 0 },
    },
    selections: [1, 2, 1, 2],
  })
  expect(edit.changes).toHaveLength(2)
  expect(edit.selectionChanges).toStrictEqual(new Uint32Array([2, 4, 2, 5]))
  expect(edit.tabStops).toStrictEqual([
    { endOffset: 13, startOffset: 12 },
    { endOffset: 14, startOffset: 14 },
  ])
})

test('getEdits - replaces an existing pair of parentheses', async () => {
  const { edit } = await run({ expanded: expandedEmptyCall, lines: ['ad()'] })
  expect(edit.changes[0]).toMatchObject({ deleted: ['ad()'], inserted: ['add()'] })
  expect(edit.selectionChanges).toStrictEqual(new Uint32Array([0, 4, 0, 4]))
  expect(edit.tabStops).toStrictEqual(expandedEmptyCall.tabStops)
})

test('getEdits - keeps existing arguments', async () => {
  const { edit } = await run({ expanded: expandedEmptyCall, lines: ['ad(x)'] })
  expect(edit.changes[0]).toMatchObject({ deleted: ['ad('], inserted: ['add('] })
  expect(edit.selectionChanges).toStrictEqual(new Uint32Array([0, 4, 0, 4]))
  expect(edit.tabStops).toStrictEqual([{ endOffset: 4, startOffset: 4 }])
})

test('getEdits - a marked snippet without placeholders moves the cursor to its end', async () => {
  const { edit } = await run({ expanded: { tabStops: [], text: '$add' } })
  expect(edit.changes[0].inserted).toStrictEqual(['$add'])
  expect(edit.selectionChanges).toBeUndefined()
  expect(edit.tabStops).toStrictEqual([])
})
