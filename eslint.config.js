import { defineConfig } from 'eslint/config'
import * as config from '@lvce-editor/eslint-config'
import * as tsconfig from '@lvce-editor/eslint-plugin-tsconfig'

export default defineConfig([
  ...config.default,
  ...config.recommendedVirtualDom,
  ...config.recommendedVirtualDomStrict,
  ...config.recommendedActions,
  ...tsconfig.default,
  ...config.recommendedRegex,
  {
    files: ['packages/e2e/src/**/*.ts'],
    rules: {
      '@typescript-eslint/prefer-readonly-parameter-types': [
        'error',
        {
          // The Playwright test context includes the test worker's filesystem handle.
          allow: [{ from: 'package', name: 'OriginPrivateFileSystem', package: '@lvce-editor/test-worker' }],
        },
      ],
    },
  },
  {
    files: ['**/test/**/*.ts'],
    rules: {
      'virtual-dom/prefer-constants': 'off',
      'virtual-dom/prefer-merge-class-names': 'off',
    },
  },
])
