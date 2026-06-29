import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import love from 'eslint-config-love'
import prettier from 'eslint-config-prettier'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'src/shared/components/ui/**', 'docs/**', 'node_modules/**', 'public/**']),
  {
    ...love,
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ...love.languageOptions,
      globals: globals.browser,
    },
    plugins: {
      ...love.plugins,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...love.rules,
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
      // TS already infers JSX.Element — too noisy for React components
      '@typescript-eslint/explicit-function-return-type': 'off',
      // impractical in UI code (404, 0, 1 are self-evident)
      '@typescript-eslint/no-magic-numbers': 'off',
      // project convention is `type`, not `interface`
      '@typescript-eslint/consistent-type-definitions': 'off',
      // conflicts with React JSX patterns like `{value && <Component />}`
      '@typescript-eslint/strict-boolean-expressions': 'off',
      // too strict for React event handler patterns
      '@typescript-eslint/strict-void-return': 'off',
      // false positives with React conditional rendering and RHF
      '@typescript-eslint/no-unnecessary-condition': 'off',
      // stylistic — destructuring preference varies by context
      '@typescript-eslint/prefer-destructuring': 'off',
      // () => onClose() is perfectly readable — no need to force braces
      '@typescript-eslint/no-confusing-void-expression': 'off',
      // project uses regular imports — no `import type` enforcement
      '@typescript-eslint/consistent-type-imports': 'off',
      '@typescript-eslint/no-import-type-side-effects': 'off',
      '@typescript-eslint/no-floating-promises': 'off', // too noisy for React event handlers and effects
      'complexity': 'off', // too noisy for React components
      '@typescript-eslint/no-unsafe-type-assertion': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-misused-promises': 'off',
      // i++ is common and readable
      'no-plusplus': 'off',
      // () => {} as noop callback is common in React
      'no-empty-function': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      // () => void is valid for callback typings in React
      '@typescript-eslint/no-invalid-void-type': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
    },
  },
  prettier,
])
