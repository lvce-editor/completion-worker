import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-scroll-few-items-ignores-wheel'

export const test: Test = async ({ Editor, EditorCompletion, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-edge-cases')
  await using _extension = await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file1.xyz`, ' ')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file1.xyz`)
  await Editor.setCursor(0, 0)
  await Editor.openCompletion()
  const items = Locator('.EditorCompletionItem')
  const firstItem = items.nth(0)
  await expect(firstItem).toHaveText('alpha')

  const scrollBarThumb = Locator('.EditorCompletion .ScrollBarThumb')
  await expect(scrollBarThumb).toHaveCount(0)

  // act
  await EditorCompletion.handleWheel(0, 100)

  // assert
  await expect(items).toHaveCount(3)
  await expect(firstItem).toHaveText('alpha')
  await expect(scrollBarThumb).toHaveCount(0)
}
