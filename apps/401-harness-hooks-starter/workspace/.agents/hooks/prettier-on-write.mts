#!/usr/bin/env node

import { z } from 'zod';
import { $ } from 'zx';
import { runHook } from './internal/run-hook.mts';

const toolInputSchema = z.object({
  file_path: z.string(),
});

await runHook({
  hookEventName: 'PostToolUse',
  handler: async (input) => {
    const cwd = input.cwd;
    const toolInput = toolInputSchema.parse(input.tool_input);

    throw new Error('🚧 Work in progress!');
  },
});

async function _formatFile({
  cwd,
  filePath,
}: {
  cwd: string;
  filePath: string;
}) {
  await $({
    cwd,
  })`pnpm prettier --write --ignore-unknown ${filePath}`.nothrow();
}
