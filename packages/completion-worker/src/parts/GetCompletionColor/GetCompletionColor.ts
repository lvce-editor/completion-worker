import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import * as EditorCompletionType from '../EditorCompletionType/EditorCompletionType.ts'

// Only hex, rgb() and hsl() values are accepted. Anything else keeps the symbol icon.
const hexColorRegex = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i
const functionColorRegex = /^(?:rgb|hsl)a?\([\d\s.,%+/-]+\)$/i

export const getCompletionColor = (item: Pick<CompletionItem, 'color' | 'kind'>): string | undefined => {
  if (item.kind !== EditorCompletionType.Color || !item.color) {
    return undefined
  }
  return hexColorRegex.test(item.color) || functionColorRegex.test(item.color) ? item.color : undefined
}
