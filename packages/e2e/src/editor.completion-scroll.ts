import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-scroll'

export const test: Test = async ({ Command, Editor, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-scroll')
  await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file1.xyz`, 'content 1')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file1.xyz`)
  await Editor.setCursor(0, 0)

  // act
  await Editor.openCompletion()

  // assert
  const items = Locator('.EditorCompletionItem')
  const firstItem = items.nth(0)
  const secondItem = items.nth(1)
  await expect(firstItem).toHaveText('test 0')

  // act
  await Command.execute('EditorCompletion.handleWheel', 0, 5)

  await expect(firstItem).toHaveText('test 0')
  await expect(firstItem).toHaveCSS('translate', '0px -5px')
  await expect(secondItem).toHaveCSS('translate', '0px 15px')

  await Command.execute('EditorCompletion.handleWheel', 0, 15)

  // assert
  await expect(firstItem).toHaveText('test 1')
  await expect(firstItem).toHaveCSS('translate', '0px')
}
