import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-select-newer-item'

export const test: Test = async ({ Editor, EditorCompletion, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-select-newer-item')
  await using _extension = await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file1.xyz`, '')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file1.xyz`)
  await Editor.setCursor(0, 0)
  await Editor.openCompletion()
  const items = Locator('.EditorCompletionItem')
  await expect(items).toHaveCount(2)

  // act
  await Promise.all([EditorCompletion.selectIndex(0), EditorCompletion.selectIndex(1)])

  // assert
  await Editor.shouldHaveText('newer resolved')
}
