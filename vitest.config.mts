import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      'apps/*/vitest.config.{mjs,js,ts,mts}',
      'tools/vitest.config.{mjs,js,ts,mts}',
    ],
  },
});
