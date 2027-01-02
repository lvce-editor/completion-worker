import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-file-icons'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-file-icons')
  await using _extension = await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file1.xyz`, 'content 1')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file1.xyz`)
  await Editor.setCursor(0, 0)

  // act
  await Editor.openCompletion()

  // assert
  const completions = Locator('.EditorCompletion')
  await expect(completions).toBeVisible()
  const items = Locator('.EditorCompletionItem')
  await expect(items).toHaveCount(3)
  // The file item uses the symbol-file mask, which has a mask image. Without it the icon is a solid box.
  const fileIcon = Locator('.EditorCompletionItem .ColoredMaskIcon').nth(0)
  await expect(fileIcon).toHaveClass('MaskIconSymbolFile')
  // Other kinds keep their symbol icon.
  const propertyIcon = Locator('.EditorCompletionItem .ColoredMaskIcon').nth(2)
  await expect(propertyIcon).toHaveClass('SymbolProperty')
}
