import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-scroll-arrow-up-reveals-previous-item'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, KeyBoard, Locator, Main, Workspace }) => {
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
  await expect(firstItem).toHaveText('test 0')

  // act
  await KeyBoard.press('End')
  await expect(firstItem).toHaveText('test 92')
  for (let i = 0; i < 8; i++) {
    await KeyBoard.press('ArrowUp')
  }

  // assert
  const focusedItem = Locator('.EditorCompletionItemFocused')
  await expect(focusedItem).toHaveText('test 91')
  await expect(firstItem).toHaveText('test 91')
}
