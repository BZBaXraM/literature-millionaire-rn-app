import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  {
    ignores: [
      'node_modules/**',
      '.expo/**',
      'ios/**',
      'android/**',
      'coverage/**',
      'jest.config.js',
      'metro.config.js',
      'babel.config.js',
      'postcss.config.mjs',
      '__mocks__/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
    },
  },
  // Clean Architecture boundary: domain layer MUST be pure TypeScript.
  {
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react-*',
                'expo',
                'expo-*',
                'axios',
                'zod',
                'zustand',
                '@tanstack/*',
                '@application/*',
                '@infrastructure/*',
                '@features/*',
                '@shared/*',
              ],
              message:
                'Domain layer must remain pure TypeScript with zero framework, HTTP, or outer-layer imports.',
            },
          ],
        },
      ],
    },
  },
  // Clean Architecture boundary: application layer depends only on domain & zustand.
  {
    files: ['src/application/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react-*',
                'expo',
                'expo-*',
                'axios',
                '@infrastructure/*',
                '@features/*',
                '@shared/*',
              ],
              message:
                'Application layer may depend only on @domain/* and zustand (use ports for IO/native capabilities).',
            },
          ],
        },
      ],
    },
  },
  // Clean Architecture boundary: features must not import axios or Expo SDK storage/browser/haptics directly.
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['axios', 'expo-secure-store', 'expo-haptics', 'expo-web-browser'],
              message:
                'Features must access HTTP and native capabilities through application use-cases or DI ports.',
            },
          ],
        },
      ],
    },
  },
);
