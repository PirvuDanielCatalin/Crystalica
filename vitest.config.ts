import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/unit/setup.ts'],
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
  },
  resolve: {
    alias: {
      '@': '/home/daniel/Workdir/PersonalGithub/Crystalica/src',
      'astro:content': '/home/daniel/Workdir/PersonalGithub/Crystalica/tests/unit/mocks/astro-content.ts',
    },
  },
});