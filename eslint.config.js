import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      globals: {
        ...globals.browser,
        ...globals.es2022,
      },
    },
    rules: {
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
  {
    files: ['src/__tests__/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          property: 'innerHTML',
          message: 'Use Preact TSX components under src/ui/ instead of innerHTML.',
        },
        {
          property: 'outerHTML',
          message: 'Use Preact TSX components under src/ui/ instead of outerHTML.',
        },
        {
          property: 'insertAdjacentHTML',
          message: 'Use Preact TSX components under src/ui/ instead of insertAdjacentHTML.',
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/__tests__/**'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          property: 'innerHTML',
          message: 'Use Preact TSX components under src/ui/ instead of innerHTML.',
        },
        {
          property: 'outerHTML',
          message: 'Use Preact TSX components under src/ui/ instead of outerHTML.',
        },
        {
          property: 'insertAdjacentHTML',
          message: 'Use Preact TSX components under src/ui/ instead of insertAdjacentHTML.',
        },
        {
          property: 'querySelector',
          message:
            'Use Preact refs/props or getElementById in src/main.ts instead of querySelector.',
        },
        {
          property: 'querySelectorAll',
          message:
            'Use Preact refs/props or getElementById in src/main.ts instead of querySelectorAll.',
        },
      ],
    },
  },
  {
    files: ['src/world/prefabs/**/*.ts', 'src/world/buildings/**/*.ts', 'src/world/levels/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'three',
              message:
                'Keep prefabs, buildings, and levels declarative Blueprint data via @/world/core/Blueprint and MaterialLibrary.',
            },
            {
              name: '@dimforge/rapier3d-compat',
              message:
                'Declare colliders via Blueprint.colliders instead of importing Rapier in prefabs, buildings, or levels.',
            },
          ],
        },
      ],
    },
  },
  prettier,
);
