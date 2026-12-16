import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text'],
      include: ['src/lib/**'],
      thresholds: { statements: 94, branches: 88, functions: 100, lines: 98 },
    },
    environment: 'node',
  },
});
