import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import type { VisibleCompletionItem } from '../VisibleCompletionItem/VisibleCompletionItem.ts'
import * as CompletionItemFlags from '../CompletionItemFlags/CompletionItemFlags.ts'
import * as EditorCompletionMap from '../EditorCompletionMap/EditorCompletionMap.ts'
import * as GetCompletionColor from '../GetCompletionColor/GetCompletionColor.ts'
import * as GetCompletionFileIcon from '../GetCompletionFileIcon/GetCompletionFileIcon.ts'
import * as GetCompletionItemHighlights from '../GetCompletionItemHighlights/GetCompletionItemHighlights.ts'
import { getLabel } from '../GetLabel/GetLabel.ts'

export const getVisibleItem = (item: CompletionItem, focused: boolean, offsetY: number): VisibleCompletionItem => {
  const color = GetCompletionColor.getCompletionColor(item)
  return {
    ...(color && { color }),
    deprecated: item.flags & CompletionItemFlags.Deprecated,
    fileIcon: GetCompletionFileIcon.getCompletionFileIcon(item.kind),
    focused,
    highlights: GetCompletionItemHighlights.getHighlights(item),
    label: getLabel(item),
    offsetY,
    symbolName: EditorCompletionMap.getSymbolName(item.kind),
  }
}
