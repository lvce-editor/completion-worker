import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as MergeClassNames from '../MergeClassNames/MergeClassNames.ts'

const focusedDeprecatedItem = MergeClassNames.mergeClassNames(
  ClassNames.EditorCompletionItem,
  ClassNames.EditorCompletionItemFocused,
  ClassNames.EditorCompletionItemDeprecated,
)
const focusedItem = MergeClassNames.mergeClassNames(ClassNames.EditorCompletionItem, ClassNames.EditorCompletionItemFocused)
const deprecatedItem = MergeClassNames.mergeClassNames(ClassNames.EditorCompletionItem, ClassNames.EditorCompletionItemDeprecated)

export const getCompletionItemClassName = (focused: boolean, deprecated: boolean | number): string => {
  if (focused && deprecated) {
    return focusedDeprecatedItem
  }
  if (focused) {
    return focusedItem
  }
  if (deprecated) {
    return deprecatedItem
  }
  return ClassNames.EditorCompletionItem
}
