import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, transformWithOxc } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function jsxInJsPlugin() {
  return {
    name: 'treat-js-as-jsx',
    enforce: 'pre',
    async transform(code, id) {
      if (id.includes('node_modules') || !id.endsWith('.js')) {
        return null;
      }
      return transformWithOxc(code, id, {
        lang: 'jsx',
        jsx: { runtime: 'automatic' },
      });
    },
  };
}

export default defineConfig({
  plugins: [jsxInJsPlugin(), react()],
  resolve: {
    alias: {
      '@': __dirname,
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './test/setup.js',
    testTimeout: 15000,
  },
});
