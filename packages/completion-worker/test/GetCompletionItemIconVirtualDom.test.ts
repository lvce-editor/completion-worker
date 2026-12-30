import { expect, test } from '@jest/globals'
import * as GetCompletionItemIconVirtualDom from '../src/parts/GetCompletionItemIconVirtualDom/GetCompletionItemIconVirtualDom.ts'

test('getIconDom - symbol - default', () => {
  const fileIcon = ''
  const symbolName = 'SymbolDefault'
  expect(GetCompletionItemIconVirtualDom.getIconDom(fileIcon, symbolName)).toStrictEqual({
    childCount: 0,
    className: 'ColoredMaskIcon SymbolDefault',
    type: 4,
  })
})

test('getIconDom - fileIcon', () => {
  const fileIcon = '/test/xyz.svg'
  const symbolName = ''
  expect(GetCompletionItemIconVirtualDom.getIconDom(fileIcon, symbolName)).toStrictEqual({
    alt: '',
    childCount: 0,
    className: 'FileIcon',
    role: 'none',
    src: '/test/xyz.svg',
    type: 17,
  })
})

test('getIconDom - color swatch', () => {
  expect(GetCompletionItemIconVirtualDom.getIconDom('', 'SymbolValue', '#ff6347')).toStrictEqual({
    childCount: 0,
    className: 'ColorSwatch',
    // eslint-disable-next-line virtual-dom/no-inline-style -- asserts the dynamic swatch style
    style: 'background-color:#ff6347;',
    type: 4,
  })
})

test('getIconDom - color without a valid color keeps the symbol icon', () => {
  expect(GetCompletionItemIconVirtualDom.getIconDom('', 'SymbolValue')).toStrictEqual({
    childCount: 0,
    className: 'ColoredMaskIcon SymbolValue',
    type: 4,
  })
})
