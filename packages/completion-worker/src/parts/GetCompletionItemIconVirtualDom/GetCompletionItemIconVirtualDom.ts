import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as GetFileIconVirtualDom from '../GetFileIconVirtualDom/GetFileIconVirtualDom.ts'
import * as MergeClassNames from '../MergeClassNames/MergeClassNames.ts'

const getColorSwatchVirtualDom = (color: string): VirtualDomNode => {
  return {
    childCount: 0,
    className: ClassNames.ColorSwatch,
    // A per-item color cannot be a class. GetCompletionColor validates it first.
    // eslint-disable-next-line virtual-dom/no-inline-style -- dynamic color from the extension
    style: `background-color:${color};`,
    type: VirtualDomElements.Div,
  }
}

export const getIconDom = (fileIcon: string, symbolName: string, color?: string): VirtualDomNode => {
  if (fileIcon) {
    return GetFileIconVirtualDom.getFileIconVirtualDom(fileIcon)
  }
  if (color) {
    return getColorSwatchVirtualDom(color)
  }
  return {
    childCount: 0,
    className: MergeClassNames.mergeClassNames(ClassNames.ColoredMaskIcon, symbolName),
    type: VirtualDomElements.Div,
  }
}
