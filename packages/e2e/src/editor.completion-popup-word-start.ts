import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.completion-popup-word-start'

// Skipped: the app under test runs the completion worker from the published lvce-editor static
// bundle (static/7941967), which predates this change, so the popup falls back to the cursor (627px).
// Enable after lvce-editor bundles a completion worker with the anchor fix.
export const skip = 1

export const test: Test = async ({ Command, Editor, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/editor.completion-popup-width'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file.xyz`, ' '.repeat(100))
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file.xyz`)
  await Command.execute('Editor.resize', { height: 400, width: 800, x: 100, y: 100 })
  const popup = Locator('.EditorCompletion')

  // Empty word: the labels line up with the cursor, 27px to the right of the popup edge.
  await Editor.setCursor(0, 90)
  await Editor.openCompletion()
  await expect(popup).toHaveCSS('left', '600px')
  const completionItem = Locator('.EditorCompletionItem')
  await expect(completionItem).toHaveText('window.titleBarStyle')

  // Typing inside the word keeps the popup at the word start instead of following the cursor.
  await Editor.type('wi')
  await expect(popup).toHaveCSS('left', '600px')
  await Editor.deleteCharacterLeft()
  await expect(popup).toHaveCSS('left', '600px')
  await Editor.closeCompletion()
  await expect(popup).toBeHidden()
}
