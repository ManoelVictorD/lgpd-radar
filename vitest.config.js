import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text'],
      include: ['src/lib/**'],
      thresholds: { statements: 91, branches: 85, functions: 97, lines: 95 },
    },
    environment: 'node',
  },
});
