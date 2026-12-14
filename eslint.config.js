import js from '@eslint/js';
import globals from 'globals';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import storybook from 'eslint-plugin-storybook';

export default defineConfig(
  {
    ignores: ['**/storybook-static/', '**/dist/', '**/.next/', 'packages/nextjs-server-components/next-env.d.ts', 'packages/nextjs-server-components/app/examples/', 'packages/nextjs-server-components/app/exports/'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...storybook.configs['flat/recommended'],
  {
    files: ['**/*.{ts,tsx,js,mjs}'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
  {
    // The tokens addon's Storybook UI runs in the browser; its preset and
    // src/node files run in Node.
    files: ['packages/storybook-addon-tokens/src/**/*.{ts,tsx}'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
  }
);
