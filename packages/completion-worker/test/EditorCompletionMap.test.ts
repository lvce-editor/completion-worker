import { expect, test } from '@jest/globals'
import * as EditorCompletionMap from '../src/parts/EditorCompletionMap/EditorCompletionMap.ts'
import * as EditorCompletionType from '../src/parts/EditorCompletionType/EditorCompletionType.ts'
import * as SymbolName from '../src/parts/SymbolName/SymbolName.ts'

test('property', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Property)).toBe(SymbolName.SymbolProperty)
})

test('value', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Value)).toBe(SymbolName.SymbolValue)
})

test('function', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Function)).toBe(SymbolName.SymbolFunction)
})

test('variable', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Variable)).toBe(SymbolName.SymbolVariable)
})

test('keyword', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Keyword)).toBe(SymbolName.SymbolKeyword)
})

test('field', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Field)).toBe(SymbolName.SymbolField)
})

test('file', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.File)).toBe(SymbolName.SymbolNone)
})

test('other', () => {
  expect(EditorCompletionMap.getSymbolName(123)).toBe(SymbolName.SymbolDefault)
})

test('class', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Class)).toBe(SymbolName.SymbolClass)
})

test('interface', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Interface)).toBe(SymbolName.SymbolInterface)
})

test('module', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Module)).toBe(SymbolName.SymbolModule)
})

test('enum', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Enum)).toBe(SymbolName.SymbolEnum)
})

test('enum member', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.EnumMember)).toBe(SymbolName.SymbolEnumMember)
})

test('constant', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Constant)).toBe(SymbolName.SymbolConstant)
})

test('struct', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Struct)).toBe(SymbolName.SymbolStruct)
})

test('unknown kind falls back to default symbol', () => {
  expect(EditorCompletionMap.getSymbolName(0)).toBe(SymbolName.SymbolDefault)
  expect(EditorCompletionMap.getSymbolName(17)).toBe(SymbolName.SymbolDefault)
})

test('color', () => {
  expect(EditorCompletionMap.getSymbolName(EditorCompletionType.Color)).toBe(SymbolName.SymbolValue)
})
