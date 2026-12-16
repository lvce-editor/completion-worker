import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { VisibleCompletionItem } from '../VisibleCompletionItem/VisibleCompletionItem.ts'
import * as AriaRoles from '../AriaRoles/AriaRoles.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as EditorStrings from '../EditorStrings/EditorStrings.ts'
import * as GetCompletionItemsVirtualDom from '../GetCompletionItemsVirtualDom/GetCompletionItemsVirtualDom.ts'
import * as GetScrollBarVirtualDom from '../GetScrollBarVirtualDom/GetScrollBarVirtualDom.ts'
import * as Ids from '../Ids/Ids.ts'
import * as MergeClassNames from '../MergeClassNames/MergeClassNames.ts'

const completionViewlet = MergeClassNames.mergeClassNames(ClassNames.Viewlet, ClassNames.EditorCompletion)

export const getCompletionVirtualDom = (
  visibleItems: readonly VisibleCompletionItem[],
  scrollBarHeight: number,
  scrollBarTop: number,
): readonly VirtualDomNode[] => {
  const shouldShowScrollbar = scrollBarHeight > 0
  const scrollBarDom = GetScrollBarVirtualDom.getScrollBarVirtualDom(shouldShowScrollbar, scrollBarHeight, scrollBarTop)
  const childCount = shouldShowScrollbar ? 2 : 1
  return [
    {
      childCount: childCount,
      className: completionViewlet,
      id: Ids.Completions,
      type: VirtualDomElements.Div,
    },
    {
      ariaLabel: EditorStrings.suggest(),
      childCount: 1,
      className: ClassNames.ListItems,
      onPointerDown: DomEventListenerFunctions.HandlePointerDown,
      onWheel: DomEventListenerFunctions.HandleWheel,
      role: AriaRoles.ListBox,
      type: VirtualDomElements.Div,
    },
    ...GetCompletionItemsVirtualDom.getCompletionItemsVirtualDom(visibleItems),
    ...scrollBarDom,
  ]
}
