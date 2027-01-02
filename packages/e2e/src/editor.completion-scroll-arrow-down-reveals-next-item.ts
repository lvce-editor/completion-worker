import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-scroll-arrow-down-reveals-next-item'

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
  for (let i = 0; i < 8; i++) {
    await KeyBoard.press('ArrowDown')
  }

  // assert
  const focusedItem = Locator('.EditorCompletionItemFocused')
  await expect(focusedItem).toHaveText('test 8')
  await expect(firstItem).toHaveText('test 1')
}
