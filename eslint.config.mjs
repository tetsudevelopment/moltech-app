import { configs as airbnbConfigs, plugins as airbnbPlugins } from 'eslint-config-airbnb-extended';
import typescriptParser from '@typescript-eslint/parser';
import reactNativePlugin from 'eslint-plugin-react-native';
import importPlugin from 'eslint-plugin-import';
import boundariesPlugin from 'eslint-plugin-boundaries';
import prettierPlugin from 'eslint-plugin-prettier';
import prettierConfig from 'eslint-config-prettier';

export default [
  // Ignore patterns (replaces .eslintignore in flat config)
  {
    ignores: [
      'node_modules/**',
      '.expo/**',
      'dist/**',
      'build/**',
      'ios/**',
      'android/**',
      'theme-starter/**',
      'expo-env.d.ts',
      '*.lock',
      'package-lock.json',
      'babel.config.js',
      'metro.config.js',
      '.prettierrc.mjs',
      'eslint.config.mjs',
    ],
  },

  // Airbnb-provided plugins (each is a flat config segment with its own
  // plugins/files/rules — must be spread at top level, NOT inside another
  // config object's plugins block)
  airbnbPlugins.stylistic,
  airbnbPlugins.importX,
  airbnbPlugins.node,
  airbnbPlugins.typescriptEslint,
  airbnbPlugins.react,
  airbnbPlugins.reactA11y,
  airbnbPlugins.reactHooks,

  // Airbnb base + react (TypeScript-aware variants — depend on the plugins
  // registered above)
  ...airbnbConfigs.base.typescript,
  ...airbnbConfigs.react.typescript,

  // Project-wide config — only plugins that airbnb-extended doesn't provide
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      'react-native': reactNativePlugin,
      import: importPlugin,
      boundaries: boundariesPlugin,
      prettier: prettierPlugin,
    },
    settings: {
      react: { version: 'detect' },
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
        node: { extensions: ['.js', '.jsx', '.ts', '.tsx'] },
      },
      'boundaries/elements': [
        { type: 'app', pattern: 'app/**/*' },
        { type: 'components', pattern: 'src/components/**/*' },
        { type: 'hooks', pattern: 'src/hooks/**/*' },
        { type: 'queries', pattern: 'src/queries/**/*' },
        { type: 'stores', pattern: 'src/stores/**/*' },
        { type: 'services', pattern: 'src/services/**/*' },
        { type: 'repositories', pattern: 'src/repositories/**/*' },
        { type: 'api', pattern: 'src/api/**/*' },
        { type: 'storage', pattern: 'src/storage/**/*' },
        { type: 'validators', pattern: 'src/validators/**/*' },
        { type: 'utils', pattern: 'src/utils/**/*' },
        { type: 'types', pattern: 'src/types/**/*' },
        { type: 'constants', pattern: 'src/constants/**/*' },
        { type: 'theme', pattern: 'src/theme/**/*' },
        { type: 'i18n', pattern: 'src/i18n/**/*' },
        { type: 'mocks', pattern: 'src/mocks/**/*' },
        { type: 'config', pattern: 'src/config/**/*' },
      ],
    },
    rules: {
      // ===== Prettier integration =====
      'prettier/prettier': 'error',

      // ===== TypeScript strict =====
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      // Function declarations are fully hoisted in JS — using them before
      // declaration is semantically safe. We disable the check for functions
      // only to preserve the project convention: main component on top of file,
      // helper factories (e.g., createStyles) at the bottom for readability.
      // classes and variables remain checked because their hoisting is partial.
      '@typescript-eslint/no-use-before-define': [
        'error',
        { functions: false, classes: true, variables: true },
      ],

      // ===== React =====
      'react/react-in-jsx-scope': 'off',
      'react/jsx-filename-extension': ['error', { extensions: ['.tsx', '.jsx'] }],
      'react/function-component-definition': [
        'error',
        { namedComponents: 'function-declaration', unnamedComponents: 'arrow-function' },
      ],
      'react/require-default-props': 'off',
      'react/jsx-props-no-spreading': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',

      // ===== React Native =====
      // Disabled because the eslint-plugin-react-native rule cannot analyze the
      // factory pattern `function createStyles(theme: Theme) { return StyleSheet.create(...) }`
      // which is mandatory for reactive dark mode support per DESIGN_SYSTEM.md.
      // Unused styles are caught via TypeScript, code review, and Metro tree shaking.
      'react-native/no-unused-styles': 'off',
      'react-native/split-platform-components': 'off',
      'react-native/no-inline-styles': 'warn',
      'react-native/no-color-literals': 'warn',
      'react-native/no-raw-text': 'off',
      'react-native/no-single-element-style-arrays': 'error',

      // ===== Imports (our custom rules using legacy import plugin) =====
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling'], 'index', 'type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'import/no-default-export': 'off',
      'import/prefer-default-export': 'off',
      'import/extensions': ['error', 'ignorePackages', { ts: 'never', tsx: 'never' }],
      'import/no-unresolved': 'error',

      // ===== Accessibility =====
      'jsx-a11y/anchor-is-valid': 'off',

      // ===== Layer boundaries =====
      'boundaries/element-types': [
        'error',
        {
          default: 'disallow',
          rules: [
            {
              from: 'app',
              allow: [
                'components',
                'hooks',
                'queries',
                'stores',
                'types',
                'theme',
                'i18n',
                'utils',
                'constants',
                'validators',
              ],
            },
            {
              from: 'components',
              allow: [
                'components',
                'hooks',
                'theme',
                'utils',
                'types',
                'i18n',
                'constants',
                'validators',
              ],
            },
            {
              from: 'hooks',
              allow: [
                'hooks',
                'queries',
                'stores',
                'services',
                'utils',
                'types',
                'constants',
                'theme',
                'validators',
              ],
            },
            {
              from: 'queries',
              allow: ['api', 'services', 'utils', 'types', 'constants', 'validators'],
            },
            { from: 'stores', allow: ['storage', 'utils', 'types', 'constants', 'validators'] },
            {
              from: 'services',
              allow: ['repositories', 'storage', 'utils', 'types', 'validators', 'constants'],
            },
            {
              from: 'repositories',
              allow: ['api', 'storage', 'utils', 'types', 'validators', 'constants'],
            },
            { from: 'api', allow: ['types', 'validators', 'utils', 'constants'] },
            { from: 'storage', allow: ['utils', 'types', 'constants'] },
            { from: 'validators', allow: ['types', 'constants', 'utils'] },
            { from: 'utils', allow: ['types', 'constants'] },
            { from: 'types', allow: ['types'] },
            { from: 'constants', allow: ['types'] },
            { from: 'theme', allow: [] },
            { from: 'i18n', allow: ['types', 'constants'] },
            { from: 'mocks', allow: ['validators', 'types', 'constants', 'utils'] },
            { from: 'config', allow: ['types', 'constants'] },
          ],
        },
      ],

      // ===== General =====
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      'prefer-const': 'error',
      'no-var': 'error',
    },
  },

  // Test files
  {
    files: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}', '**/__tests__/**'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'import/no-extraneous-dependencies': 'off',
    },
  },

  // App router files: must allow default exports
  {
    files: ['app/**/*.{ts,tsx}'],
    rules: {
      'import/no-default-export': 'off',
    },
  },

  // Prettier config (must be last)
  prettierConfig,
];
