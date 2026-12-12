#!/usr/bin/env node

import { $ } from 'zx';
import { runHook } from './internal/run-hook.mts';

await runHook({
  hookEventName: 'Stop',
  handler: async (input) => {
    const cwd = input.cwd;
    const files = await _getUncommittedFiles(cwd);

    if (files.length === 0) {
      return;
    }

    throw new Error('🚧 Work in progress!');
  },
});

async function _getUncommittedFiles(cwd: string): Promise<string[]> {
  const [diffResult, untrackedResult] = await Promise.all([
    $({
      cwd,
    })`git diff -z --relative --name-only --diff-filter=ACMR HEAD`.nothrow(),
    $({ cwd })`git ls-files -z --others --exclude-standard`.nothrow(),
  ]);

  return [
    ...new Set([
      ...diffResult.stdout.split('\0').filter(Boolean),
      ...untrackedResult.stdout.split('\0').filter(Boolean),
    ]),
  ];
}
