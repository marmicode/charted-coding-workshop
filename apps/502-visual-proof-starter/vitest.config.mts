import { playwright } from '@vitest/browser-playwright';
import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      name: '502-visual-proof-starter',
      watch: false,
      globals: true,
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(),
        instances: [{ browser: 'chromium' }],
      },
      include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
      setupFiles: ['src/test-setup.ts'],
      reporters: [process.env['VITEST_REPORTER'] ?? 'default'],
      coverage: {
        reportsDirectory:
          '../../coverage/apps/502-visual-proof-starter',
        provider: 'v8',
      },
    },
  }),
);
