import { activate as activateExtensionApi, registerCompletionProvider, type CompletionProvider } from '@lvce-editor/api'

const snippet = 'add(${1:first}, $2)'

const provider: CompletionProvider = {
  id: 'editor.completion-snippet-placeholders-provider',
  languageId: 'xyz',
  provideCompletions(textDocument, offset) {
    const startOffset = textDocument.text.lastIndexOf('\n', offset - 1) + 1
    return [
      {
        label: 'addPlaceholders',
        replacementRange: { endOffset: offset, startOffset },
        snippet,
        snippetPlaceholders: true,
        type: 1,
      },
      {
        label: 'addText',
        snippet,
        type: 1,
      },
    ]
  },
  resolveCompletionItem(_textDocument, _offset, name) {
    if (name !== 'addPlaceholders') {
      return undefined
    }
    return {
      additionalEdits: [
        {
          endOffset: 0,
          inserted: "import { add } from './add.js'\n",
          startOffset: 0,
        },
      ],
    }
  },
}

await activateExtensionApi()
registerCompletionProvider(provider)
