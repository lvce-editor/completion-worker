import { activate as activateExtensionApi, registerCompletionProvider, type CompletionProvider } from '@lvce-editor/api'

const newerResolved = Promise.withResolvers<void>()

const provider: CompletionProvider = {
  id: 'editor.completion-select-newer-item-provider',
  languageId: 'xyz',
  provideCompletions() {
    return [
      { type: 1, label: 'older' },
      { type: 1, label: 'newer' },
    ]
  },
  async resolveCompletionItem(_textDocument, _offset, name) {
    if (name === 'older') {
      // Answers after the item that is selected later
      await newerResolved.promise
      await new Promise((resolve) => setTimeout(resolve, 200))
    } else {
      newerResolved.resolve()
    }
    return { snippet: `${name} resolved` }
  },
}

await activateExtensionApi()
registerCompletionProvider(provider)
