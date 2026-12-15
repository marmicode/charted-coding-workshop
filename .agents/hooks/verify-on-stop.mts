#!/usr/bin/env node

import { $ } from 'zx';
import { runHook } from './internal/run-hook.mts';

await runHook({
  hookEventName: 'Stop',
  handler: async (input) => {
    const cwd = input.cwd;

    await _formatAffected({ cwd });
    const result = await _verifyAffected({ cwd });

    if (result.ok) {
      return;
    }

    return {
      output: {
        decision: 'block',
        reason: `Nx reported lint or test failures in your uncommitted changes.
Fix the issues before finishing — including related issues in files you touched (boy scout rule: leave the code better than you found it).

${result.error}`,
      },
    };
  },
});

async function _formatAffected({ cwd }: { cwd: string }) {
  await $({
    cwd,
    quiet: true,
    env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' },
  })`pnpm nx format --base HEAD`.nothrow();
}

async function _verifyAffected({
  cwd,
}: {
  cwd: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const result = await $({
    cwd,
    quiet: true,
    env: {
      ...process.env,
      NO_COLOR: '1',
      FORCE_COLOR: '0',
      VITEST_REPORTER: 'agent',
    },
  })`pnpm nx affected --base HEAD -t lint,test --outputStyle=static-failures-only`.nothrow();

  if (result.exitCode === 0) {
    return { ok: true };
  }

  return {
    ok: false,
    error:
      [result.stderr.trim(), result.stdout.trim()].filter(Boolean).join('\n') ||
      'Nx affected verification failed with no output',
  };
}
