import { activate as activateExtensionApi, registerCompletionProvider, type CompletionProvider } from '@lvce-editor/api'

const provider: CompletionProvider = {
  id: 'editor.completion-replacement-range-filter-provider',
  languageId: 'xyz',
  provideCompletions(textDocument, offset) {
    const startOffset = textDocument.text.lastIndexOf('\n', offset - 1) + 1
    return [
      {
        label: 'Auth::check',
        replacementRange: { endOffset: offset, startOffset },
        type: 1,
      },
    ]
  },
  resolveCompletionItem(_textDocument, _offset, _name, _completionItem) {
    return undefined
  },
}

await activateExtensionApi()
registerCompletionProvider(provider)
