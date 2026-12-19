import { fileURLToPath, URL } from 'node:url';
import js from '@eslint/js';
import ts from 'typescript-eslint';
import { defineConfig } from 'eslint/config';

export default defineConfig(
  {
    files: ['tools/checks/*.mjs', 'tools/config/*.mjs', 'tests/integration/*.mjs'],
    extends: [js.configs.recommended],
    languageOptions: { globals: { console: 'readonly', process: 'readonly' } },
  },
  {
    files: ['tools/checks/src/**/*.ts', 'packages/rendering/src/**/*.ts'],
    extends: [js.configs.recommended, ts.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: {
        project: ['./tools/checks/tsconfig.test.json', './packages/rendering/tsconfig.test.json'],
        tsconfigRootDir: fileURLToPath(new URL('../../', import.meta.url)),
      },
    },
  },
);
