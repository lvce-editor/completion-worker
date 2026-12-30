import { expect, test } from '@jest/globals'
import * as GetCompletionItemVirtualDom from '../src/parts/GetCompletionItemVirtualDom/GetCompletionItemVirtualDom.ts'

test('focused', () => {
  const visibleItem = {
    deprecated: true,
    fileIcon: '',
    focused: true,
    highlights: [],
    label: 'test',
    offsetY: 0,
    symbolName: 'test',
  }
  expect(GetCompletionItemVirtualDom.getCompletionItemVirtualDom(visibleItem)).toStrictEqual([
    {
      childCount: 2,
      className: 'EditorCompletionItem EditorCompletionItemFocused EditorCompletionItemDeprecated',
      role: 'option',
      translate: '0px 0px',
      type: 4,
    },
    {
      childCount: 0,
      className: 'ColoredMaskIcon test',
      type: 4,
    },
    {
      childCount: 1,
      className: 'Label',
      type: 4,
    },
    {
      childCount: 0,
      text: 'test',
      type: 12,
    },
  ])
})

test('color swatch replaces the symbol icon', () => {
  const visibleItem = {
    color: '#ff6347',
    deprecated: false,
    fileIcon: '',
    focused: false,
    highlights: [],
    label: 'tomato',
    offsetY: 0,
    symbolName: 'SymbolValue',
  }
  const [, icon] = GetCompletionItemVirtualDom.getCompletionItemVirtualDom(visibleItem)
  expect(icon).toMatchObject({ className: 'ColorSwatch', style: 'background-color:#ff6347;' })
})
