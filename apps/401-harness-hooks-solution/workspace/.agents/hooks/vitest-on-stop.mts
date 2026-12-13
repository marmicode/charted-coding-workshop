#!/usr/bin/env node

import { $ } from 'zx';
import { runHook } from './internal/run-hook.mts';

await runHook({
  hookEventName: 'Stop',
  handler: async (input) => {
    const cwd = input.cwd;
    const result = await _runTests({ cwd });

    if (result.ok) {
      return;
    }

    return {
      output: {
        decision: 'block',
        reason: `Vitest reported failing tests in your uncommitted changes.
Fix the failing tests before finishing.

${result.error}`,
      },
    };
  },
});

async function _runTests({
  cwd,
}: {
  cwd: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const result = await $({
    cwd,
  })`pnpm vitest run --changed --passWithNoTests --reporter=agent --no-color`.nothrow();

  if (result.exitCode === 0) {
    return { ok: true };
  }

  return {
    ok: false,
    error:
      `${result.stderr}${result.stdout}`.trim() ||
      'Vitest failed with no output',
  };
}
