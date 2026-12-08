import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/algorithm/**/*.ts', 'src/utils/validation.ts', 'src/animation/motion.ts'],
      exclude: ['src/algorithm/codeDefinitions.ts'],
      reporter: ['text', 'lcov'],
      thresholds: { lines: 60, functions: 60, branches: 50 },
    },
  },
});
