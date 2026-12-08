import { activate as activateExtensionApi, registerCompletionProvider, type CompletionProvider } from '@lvce-editor/api'

const provider: CompletionProvider = {
  id: 'editor.completion-additional-edits-provider',
  languageId: 'xyz',
  provideCompletions() {
    return [
      {
        type: 1,
        label: 'add',
      },
    ]
  },
  resolveCompletionItem() {
    return {
      additionalEdits: [
        {
          endOffset: 0,
          inserted: "import { add } from './add.ts'\n",
          startOffset: 0,
        },
      ],
      snippet: 'add',
    }
  },
}

await activateExtensionApi()
registerCompletionProvider(provider)
