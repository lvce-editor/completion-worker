import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-snippet-placeholders'

// Requires a server with an editor worker that supports snippet placeholders.
export const skip = 1

export const test: Test = async ({ Editor, EditorCompletion, expect, Extension, FileSystem, KeyBoard, Locator, Main, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/editor.completion-snippet-placeholders')
  await using _extension = await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file1.xyz`, '\nx.add')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file1.xyz`)
  await Editor.setCursor(1, 5)
  await Editor.openCompletion()
  const completions = Locator('.EditorCompletion')
  const items = Locator('.EditorCompletionItem')
  const firstItem = items.nth(0)
  await expect(items).toHaveCount(2)
  await expect(firstItem).toHaveText('addPlaceholders')

  // act
  await KeyBoard.press('Enter')

  // assert
  await expect(completions).toBeHidden()
  await Editor.shouldHaveText("import { add } from './add.js'\n\nadd(first, )")
  await Editor.shouldHaveSelections(new Uint32Array([2, 4, 2, 9]))

  // act
  await Editor.handleTab()

  // assert
  await Editor.shouldHaveText("import { add } from './add.js'\n\nadd(first, )")
  await Editor.shouldHaveSelections(new Uint32Array([2, 11, 2, 11]))

  // act
  await Editor.undo()

  // assert
  await Editor.shouldHaveText('\nx.add')

  // act
  await Editor.openCompletion()
  await expect(items).toHaveCount(2)
  await EditorCompletion.selectIndex(0)
  await Editor.type('value')
  await Editor.handleTab()

  // assert
  await Editor.shouldHaveText("import { add } from './add.js'\n\nadd(value, )")
  await Editor.shouldHaveSelections(new Uint32Array([2, 11, 2, 11]))

  // act
  await Editor.type('2')
  await Editor.handleTab()

  // assert
  await Editor.shouldHaveText("import { add } from './add.js'\n\nadd(value, 2)")
  await Editor.shouldHaveSelections(new Uint32Array([2, 13, 2, 13]))
}
