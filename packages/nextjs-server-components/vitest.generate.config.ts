import path from 'node:path';
import { defineConfig } from 'vitest/config';

// Runs src/generate.test.ts, which loads story files the way the Storybook
// package's own Node tests do, with the same aliases (.storybook/main.ts).
export default defineConfig({
  resolve: {
    alias: {
      '@tokens': path.join(import.meta.dirname, '../tokens'),
      '@contracts': path.join(import.meta.dirname, '../contracts'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/generate.test.ts'],
  },
});
