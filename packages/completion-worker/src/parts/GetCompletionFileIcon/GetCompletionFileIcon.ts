import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import * as Character from '../Character/Character.ts'
import * as EditorCompletionType from '../EditorCompletionType/EditorCompletionType.ts'

// Only File and Folder items show an icon theme icon. Other kinds keep their symbol icon.
export const getCompletionFileIcon = (item: CompletionItem): string => {
  switch (item.kind) {
    case EditorCompletionType.File:
    case EditorCompletionType.Folder:
      return item.fileIcon || Character.EmptyString
    default:
      return Character.EmptyString
  }
}
