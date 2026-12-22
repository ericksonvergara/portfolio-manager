import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    exclude: ['e2e/**', 'node_modules/**'],
    // Reported, not enforced (HT017): the summary of every CI run shows it, and SonarQube Cloud reads
    // the lcov file (HT012).
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/test/**',
        'src/main.tsx',
        'src/**/*.d.ts',
      ],
      // lcov paths start at the repository root (frontend/src/...), as SonarQube Cloud expects.
      reporter: [
        'text-summary',
        'json-summary',
        ['lcov', { projectRoot: '..' }],
        'html',
      ],
      reportsDirectory: 'coverage',
    },
  },
})
