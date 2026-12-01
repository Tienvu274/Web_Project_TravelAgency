import { defineConfig } from 'vitest/config'

// Unit tests (T28). The node:test files in tests/*.test.mjs are run by `node --test`.
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.spec.js'],
    environment: 'node',
  },
})
