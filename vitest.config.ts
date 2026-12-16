import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // Integration tests call the live Duolingo API which can be slow
    testTimeout: 60000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: ['src/cli.ts'],
      // The unit tests alone must cover everything, as the live tests are
      // skipped without DUOLINGO_LIVE_TESTS=1.
      thresholds: { 100: true },
    },
  },
});
