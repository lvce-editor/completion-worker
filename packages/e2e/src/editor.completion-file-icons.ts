import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-file-icons'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, IconTheme, Locator, Main, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-file-icons')
  await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file1.xyz`, 'content 1')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file1.xyz`)
  await Editor.setCursor(0, 0)
  const configIcon = await IconTheme.getFileIcon({ name: 'config.yaml' })
  if (typeof configIcon !== 'string' || configIcon === '') {
    throw new Error('Expected the icon theme to provide an icon for config.yaml')
  }

  // act
  await Editor.openCompletion()

  // assert
  const completions = Locator('.EditorCompletion')
  await expect(completions).toBeVisible()
  const items = Locator('.EditorCompletionItem')
  await expect(items).toHaveCount(3)
  // The file item shows the icon theme icon instead of a solid mask box.
  const fileIcon = Locator('.EditorCompletionItem .FileIcon').nth(0)
  await expect(fileIcon).toHaveAttribute('src', configIcon)
  // Other kinds keep their symbol icon.
  const symbolIcon = Locator('.EditorCompletionItem .ColoredMaskIcon').nth(0)
  await expect(symbolIcon).toHaveClass('SymbolProperty')
}
