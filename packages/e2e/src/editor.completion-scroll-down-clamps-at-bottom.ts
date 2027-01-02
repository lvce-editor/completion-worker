import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-scroll-down-clamps-at-bottom'

export const test: Test = async ({ Editor, EditorCompletion, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-scroll')
  await using _extension = await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file1.xyz`, '')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file1.xyz`)
  await Editor.setCursor(0, 0)
  await Editor.openCompletion()
  const items = Locator('.EditorCompletionItem')
  const firstItem = items.nth(0)
  const eighthItem = items.nth(7)
  await expect(firstItem).toHaveText('test 0')

  // act
  await EditorCompletion.handleWheel(0, 100_000)

  // assert
  await expect(items).toHaveCount(8)
  await expect(firstItem).toHaveText('test 92')
  await expect(eighthItem).toHaveText('test 99')

  // act
  await EditorCompletion.handleWheel(0, -20)

  // assert
  await expect(firstItem).toHaveText('test 91')
}
