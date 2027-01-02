import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-replacement-range-filter'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, KeyBoard, Locator, Main, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-replacement-range-filter')
  await using _extension = await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file1.xyz`, '\nAuth::ch')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file1.xyz`)
  await Editor.setCursor(1, 8)

  // act
  await Editor.openCompletion()

  // assert
  const completions = Locator('.EditorCompletion')
  const items = Locator('.EditorCompletionItem')
  await expect(completions).toBeVisible()
  await expect(items).toHaveCount(1)
  await expect(items).toHaveText('Auth::check')

  // act
  await Editor.type('e')

  // assert
  await expect(items).toHaveCount(1)
  await expect(items).toHaveText('Auth::check')

  // act
  await KeyBoard.press('Enter')

  // assert
  await expect(completions).toBeHidden()
  await Editor.shouldHaveText('\nAuth::check')
}
