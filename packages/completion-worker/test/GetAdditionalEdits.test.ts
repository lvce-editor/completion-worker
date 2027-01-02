import { expect, test } from '@jest/globals'
import { getAdditionalEdits } from '../src/parts/GetAdditionalEdits/GetAdditionalEdits.ts'

const lines = ["import { b } from './b.ts'", '', 'export const x = ad']
const text = lines.join('\n')
const mainStart = text.length - 2
const mainEdit = { endOffset: text.length, inserted: 'add', startOffset: mainStart }

test('getAdditionalEdits - returns undefined without additional edits', () => {
  expect(getAdditionalEdits(lines, mainEdit, undefined, undefined)).toBeUndefined()
  expect(getAdditionalEdits(lines, mainEdit, [], undefined)).toBeUndefined()
  expect(getAdditionalEdits(lines, mainEdit, {}, undefined)).toBeUndefined()
})

test('getAdditionalEdits - inserts an import above the completion and moves the cursor to the completed word', () => {
  const additionalEdits = [{ endOffset: 0, inserted: "import { add } from './add.ts'\n", startOffset: 0 }]
  const result = getAdditionalEdits(lines, mainEdit, additionalEdits, undefined)
  expect(result).toStrictEqual({
    changes: [
      {
        deleted: [''],
        end: { columnIndex: 0, rowIndex: 0 },
        inserted: ["import { add } from './add.ts'", ''],
        origin: '',
        start: { columnIndex: 0, rowIndex: 0 },
      },
      {
        deleted: ['ad'],
        end: { columnIndex: 19, rowIndex: 2 },
        inserted: ['add'],
        origin: '',
        start: { columnIndex: 17, rowIndex: 2 },
      },
    ],
    selectionChanges: new Uint32Array([3, 20, 3, 20]),
  })
})

test('getAdditionalEdits - adds a specifier to an existing import', () => {
  const additionalEdits = [{ endOffset: 10, inserted: ', add', startOffset: 10 }]
  const result = getAdditionalEdits(lines, mainEdit, additionalEdits, undefined)
  expect(result?.changes[0]).toStrictEqual({
    deleted: [''],
    end: { columnIndex: 10, rowIndex: 0 },
    inserted: [', add'],
    origin: '',
    start: { columnIndex: 10, rowIndex: 0 },
  })
  expect(result?.selectionChanges).toStrictEqual(new Uint32Array([2, 20, 2, 20]))
})

test('getAdditionalEdits - merges edits on the same line into one change', () => {
  const sameLine = ['let y = 1; ad']
  const additionalEdits = [{ endOffset: 3, inserted: 'const', startOffset: 0 }]
  const result = getAdditionalEdits(sameLine, { endOffset: 13, inserted: 'add', startOffset: 11 }, additionalEdits, undefined)
  expect(result).toStrictEqual({
    changes: [
      {
        deleted: ['let y = 1; ad'],
        end: { columnIndex: 13, rowIndex: 0 },
        inserted: ['const y = 1; add'],
        origin: '',
        start: { columnIndex: 0, rowIndex: 0 },
      },
    ],
    selectionChanges: new Uint32Array([0, 16, 0, 16]),
  })
})

test('getAdditionalEdits - supports edits after the completion', () => {
  const twoLines = ['ad', 'last']
  const additionalEdits = [{ endOffset: 7, inserted: '\nexport {}', startOffset: 7 }]
  const result = getAdditionalEdits(twoLines, { endOffset: 2, inserted: 'add', startOffset: 0 }, additionalEdits, undefined)
  expect(result?.changes).toStrictEqual([
    {
      deleted: ['ad'],
      end: { columnIndex: 2, rowIndex: 0 },
      inserted: ['add'],
      origin: '',
      start: { columnIndex: 0, rowIndex: 0 },
    },
    {
      deleted: [''],
      end: { columnIndex: 4, rowIndex: 1 },
      inserted: ['', 'export {}'],
      origin: '',
      start: { columnIndex: 4, rowIndex: 1 },
    },
  ])
  expect(result?.selectionChanges).toStrictEqual(new Uint32Array([0, 3, 0, 3]))
})

test('getAdditionalEdits - maps the resolved selection range after an import', () => {
  const additionalEdits = [{ endOffset: 0, inserted: "import { add } from './add.ts'\n", startOffset: 0 }]
  const result = getAdditionalEdits(lines, { ...mainEdit, inserted: 'add(a, b)' }, additionalEdits, { endOffset: 5, startOffset: 4 })
  expect(result?.selectionChanges).toStrictEqual(new Uint32Array([3, 21, 3, 22]))
})

test('getAdditionalEdits - normalizes windows line endings', () => {
  const additionalEdits = [{ endOffset: 0, inserted: "import { add } from './add.ts'\r\n", startOffset: 0 }]
  const result = getAdditionalEdits(lines, mainEdit, additionalEdits, undefined)
  expect(result?.changes[0].inserted).toStrictEqual(["import { add } from './add.ts'", ''])
  expect(result?.selectionChanges).toStrictEqual(new Uint32Array([3, 20, 3, 20]))
})

test('getAdditionalEdits - ignores empty additional edits', () => {
  expect(getAdditionalEdits(lines, mainEdit, [{ endOffset: 0, inserted: '', startOffset: 0 }], undefined)).toBeUndefined()
})

test('getAdditionalEdits - ignores additional edits that overlap the completion', () => {
  const additionalEdits = [{ endOffset: text.length - 1, inserted: 'x', startOffset: text.length - 3 }]
  expect(getAdditionalEdits(lines, mainEdit, additionalEdits, undefined)).toBeUndefined()
})

test('getAdditionalEdits - ignores insertions at the start of the completion', () => {
  const additionalEdits = [{ endOffset: mainStart, inserted: 'x', startOffset: mainStart }]
  expect(getAdditionalEdits(lines, mainEdit, additionalEdits, undefined)).toBeUndefined()
})

test('getAdditionalEdits - ignores invalid additional edits', () => {
  expect(getAdditionalEdits(lines, mainEdit, [{ endOffset: 0, inserted: 1, startOffset: 0 }], undefined)).toBeUndefined()
  expect(getAdditionalEdits(lines, mainEdit, [{ endOffset: 0, inserted: 'x', startOffset: 1 }], undefined)).toBeUndefined()
  expect(getAdditionalEdits(lines, mainEdit, [{ endOffset: text.length + 1, inserted: 'x', startOffset: 0 }], undefined)).toBeUndefined()
  expect(getAdditionalEdits(lines, mainEdit, [null], undefined)).toBeUndefined()
})

test('getAdditionalEdits - moves tab stops behind edits in front of the completion', () => {
  const edit = getAdditionalEdits(
    ['', 'ad', ''],
    { endOffset: 3, inserted: 'add(a)', startOffset: 1 },
    [
      { endOffset: 0, inserted: 'import\n', startOffset: 0 },
      { endOffset: 4, inserted: '// end', startOffset: 4 },
    ],
    { endOffset: 5, startOffset: 4 },
    [
      { endOffset: 5, startOffset: 4 },
      { endOffset: 6, startOffset: 6 },
    ],
  )
  expect(edit?.selectionChanges).toStrictEqual(new Uint32Array([2, 4, 2, 5]))
  expect(edit?.tabStops).toStrictEqual([
    { endOffset: 13, startOffset: 12 },
    { endOffset: 14, startOffset: 14 },
  ])
})
