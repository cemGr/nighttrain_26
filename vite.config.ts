import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import { defineConfig } from 'vitest/config';
import { nachtzugContent } from './tools/vite/contentPlugin.ts';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root: 'app',
  base: './',
  publicDir: 'public',
  plugins: [preact(), nachtzugContent(projectRoot)],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
  test: {
    root: projectRoot,
    globals: true,
    environment: 'jsdom',
    setupFiles: ['app/src/test/setup.ts'],
    include: ['app/src/**/*.test.{ts,tsx}', 'tools/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['app/src/**/*.{ts,tsx}', 'tools/**/*.ts'],
      exclude: ['**/*.test.{ts,tsx}', 'app/src/test/**', 'app/src/main.tsx', 'app/src/ui/art/**'],
      thresholds: {
        lines: 85,
        branches: 80,
        'app/src/domain/**': { lines: 100, branches: 95, functions: 100, statements: 100 },
      },
    },
  },
});
