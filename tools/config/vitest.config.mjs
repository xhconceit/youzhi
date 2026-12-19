import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tools/checks/src/**/*.test.ts', 'packages/rendering/src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['tools/checks/src/**/*.ts', 'packages/rendering/src/**/*.ts'],
      exclude: ['**/*.test.ts'],
      thresholds: { lines: 90, branches: 85, functions: 90, statements: 90 },
      reporter: ['text', 'json-summary'],
    },
  },
});
