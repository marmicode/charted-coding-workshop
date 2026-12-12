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

    const result = await $({
      cwd,
    })`pnpm eslint --flag v10_config_lookup_from_file --no-warn-ignored ${files}`.nothrow();

    if (result.exitCode === 0) {
      return;
    }

    const lintErr =
      `${result.stderr}${result.stdout}`.trim() ||
      'ESLint failed with no output';

    return {
      output: {
        decision: 'block',
        reason: `ESLint reported issues in your uncommitted changes.
  Fix the issues that are related to the changes you made even if it's not caused by the changes you made.
  Boy scout rule: leave the code better than you found it.

  ${lintErr}`,
      },
    };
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
