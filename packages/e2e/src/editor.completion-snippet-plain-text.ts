import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-snippet-plain-text'

export const test: Test = async ({ Editor, EditorCompletion, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-snippet-placeholders')
  await using _extension = await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file1.xyz`, 'add')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file1.xyz`)
  await Editor.setCursor(0, 3)
  await Editor.openCompletion()
  const items = Locator('.EditorCompletionItem')
  await expect(items).toHaveCount(2)

  // act
  await EditorCompletion.selectIndex(1)

  // assert
  await Editor.shouldHaveText('add(${1:first}, $2)')
  await Editor.shouldHaveSelections(new Uint32Array([0, 19, 0, 19]))
}
