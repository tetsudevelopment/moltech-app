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
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          rules: [
            {
              from: { type: 'app' },
              allow: {
                to: {
                  type: [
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
                    // 'api' allowed at the app root only to wire setAuthFailureHandler
                    // (cross-layer side-effect setup at app boot). Screens must NOT
                    // import from 'api' directly — they go through queries/repositories.
                    'api',
                  ],
                },
              },
            },
            {
              from: { type: 'components' },
              allow: {
                to: {
                  type: [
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
              },
            },
            {
              from: { type: 'hooks' },
              allow: {
                to: {
                  type: [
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
              },
            },
            {
              from: { type: 'queries' },
              allow: {
                to: {
                  type: [
                    'queries',
                    'repositories',
                    'api',
                    'services',
                    'utils',
                    'types',
                    'constants',
                    'validators',
                  ],
                },
              },
            },
            {
              from: { type: 'stores' },
              allow: { to: { type: ['storage', 'utils', 'types', 'constants', 'validators'] } },
            },
            {
              from: { type: 'services' },
              allow: {
                to: {
                  type: ['repositories', 'storage', 'utils', 'types', 'validators', 'constants'],
                },
              },
            },
            {
              from: { type: 'repositories' },
              allow: {
                to: { type: ['api', 'storage', 'utils', 'types', 'validators', 'constants'] },
              },
            },
            {
              from: { type: 'api' },
              allow: {
                to: {
                  type: ['api', 'storage', 'config', 'types', 'validators', 'utils', 'constants'],
                },
              },
            },
            {
              from: { type: 'storage' },
              allow: { to: { type: ['storage', 'utils', 'types', 'constants'] } },
            },
            {
              from: { type: 'validators' },
              allow: { to: { type: ['validators', 'types', 'constants', 'utils'] } },
            },
            { from: { type: 'utils' }, allow: { to: { type: ['types', 'constants'] } } },
            { from: { type: 'types' }, allow: { to: { type: ['types'] } } },
            { from: { type: 'constants' }, allow: { to: { type: ['types'] } } },
            { from: { type: 'theme' }, allow: { to: { type: [] } } },
            { from: { type: 'i18n' }, allow: { to: { type: ['types', 'constants'] } } },
            {
              from: { type: 'mocks' },
              allow: { to: { type: ['mocks', 'validators', 'types', 'constants', 'utils'] } },
            },
            { from: { type: 'config' }, allow: { to: { type: ['types', 'constants'] } } },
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

  // Mocks can use devDependencies (msw, @mswjs/data are dev-only by design;
  // the entire src/mocks/ tree is excluded from production via Metro
  // tree-shaking + the __DEV__ guard at app/_layout.tsx).
  {
    files: ['src/mocks/**/*.{ts,tsx}'],
    rules: {
      'import/no-extraneous-dependencies': ['error', { devDependencies: true }],
      'import-x/no-extraneous-dependencies': ['error', { devDependencies: true }],
    },
  },

  // Prettier config (must be last)
  prettierConfig,
];
