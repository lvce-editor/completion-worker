import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-additional-edits'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, KeyBoard, Locator, Main, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-additional-edits')
  await using _extension = await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file1.xyz`, '\nconst x = ad')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file1.xyz`)
  await Editor.setCursor(1, 12)
  await Editor.openCompletion()
  const completions = Locator('.EditorCompletion')
  const items = Locator('.EditorCompletionItem')
  await expect(completions).toBeVisible()
  await expect(items).toHaveText('add')

  // act
  await KeyBoard.press('Enter')

  // assert
  await expect(completions).toBeHidden()
  await Editor.shouldHaveText("import { add } from './add.js'\n\nconst x = add")
  await Editor.shouldHaveSelections(new Uint32Array([2, 13, 2, 13]))
}
