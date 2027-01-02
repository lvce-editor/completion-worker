import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-full-rows-on-open'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-scroll')
  await using _extension = await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file1.xyz`, 'content 1')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file1.xyz`)
  await Editor.setCursor(0, 0)

  // act
  await Editor.openCompletion()

  // assert
  const completion = Locator('.EditorCompletion')
  await expect(completion).toBeVisible()
  const items = Locator('.EditorCompletionItem')
  await expect(items).toHaveCount(8)
  // 8 rows of 20px, plus the 1px top and bottom border of the border-box popup
  await expect(completion).toHaveCSS('height', '162px')
}
