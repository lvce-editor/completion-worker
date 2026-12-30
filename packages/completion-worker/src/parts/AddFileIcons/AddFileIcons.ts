import { IconThemeWorker } from '@lvce-editor/rpc-registry'
import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import * as EditorCompletionType from '../EditorCompletionType/EditorCompletionType.ts'
import * as Logger from '../Logger/Logger.ts'

// Icon theme request types, see IconTheme.getIcons in icon-theme-worker.
const IconFileType = 1
const IconFolderType = 2

const pathSeparator = /[\\/]/

// Labels may be paths such as "./src/a.ts" or folders such as "src/". The icon is chosen by the last name segment.
export const getBaseName = (label: string): string => {
  return label.split(pathSeparator).findLast((segment) => segment !== '') ?? ''
}

const getIconType = (kind: number): number | undefined => {
  switch (kind) {
    case EditorCompletionType.File:
      return IconFileType
    case EditorCompletionType.Folder:
      return IconFolderType
    default:
      return undefined
  }
}

// Resolves icon theme icons for File and Folder items in one batched, de-duplicated request.
// A failed lookup leaves fileIcon empty so the symbol fallback is shown instead of dropping the completions.
export const addFileIcons = async (items: readonly CompletionItem[]): Promise<readonly CompletionItem[]> => {
  if (items.every((item) => getIconType(item.kind) === undefined)) {
    return items
  }
  const requests: { readonly name: string; readonly type: number }[] = []
  const requestIndexes = new Map<string, number>()
  // -1 marks File/Folder items without a name to look up. They get an empty icon.
  const itemRequestIndexes = items.map((item) => {
    const type = getIconType(item.kind)
    const name = type === undefined ? '' : getBaseName(item.label)
    if (type === undefined || name === '') {
      return -1
    }
    const key = `${type}:${name}`
    const existing = requestIndexes.get(key)
    if (existing !== undefined) {
      return existing
    }
    const index = requests.length
    requestIndexes.set(key, index)
    requests.push({ name, type })
    return index
  })
  let icons: readonly unknown[] = []
  if (requests.length > 0) {
    try {
      icons = await IconThemeWorker.getIcons(requests)
    } catch (error) {
      Logger.error('Failed to get file icons for completions:')
      Logger.error(error)
    }
  }
  return items.map((item, index) => {
    if (getIconType(item.kind) === undefined) {
      return item
    }
    const icon = icons[itemRequestIndexes[index] ?? -1]
    return { ...item, fileIcon: typeof icon === 'string' ? icon : '' }
  })
}
