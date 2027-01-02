import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-empty-padding'

// Skipped until the static app served by @lvce-editor/static-server includes the
// .EditorCompletionMessage rule from lvce-editor#17147. Enable it after that snapshot is integrated.
export const skip = 1

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-empty')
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
  await expect(completions).toHaveText('No completions')
  await expect(completions).toHaveCSS('top', '75px')
  await expect(completions).toHaveCSS('left', '0px')
  const message = Locator('.EditorCompletion .EditorCompletionMessage')
  await expect(message).toBeVisible()
  await expect(message).toHaveText('No completions')
  await expect(message).toHaveCSS('padding-left', '5px')
}
