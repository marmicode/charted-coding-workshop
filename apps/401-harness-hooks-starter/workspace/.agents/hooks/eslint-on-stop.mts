#!/usr/bin/env node

import { $ } from 'zx';
import { runHook } from './internal/run-hook.mts';

await runHook({
  hookEventName: 'Stop',
  handler: async (input) => {
    const cwd = input.cwd;
    const files = await _getUncommittedFiles(cwd);

    throw new Error('🚧 Work in progress!');
  },
});

async function _lintFiles({
  cwd,
  files,
}: {
  cwd: string;
  files: string[];
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (files.length === 0) {
    return { ok: true };
  }

  const result = await $({
    cwd,
  })`pnpm eslint --flag v10_config_lookup_from_file --no-warn-ignored ${files}`.nothrow();

  if (result.exitCode === 0) {
    return { ok: true };
  }

  return {
    ok: false,
    error:
      `${result.stderr}${result.stdout}`.trim() ||
      'ESLint failed with no output',
  };
}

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
