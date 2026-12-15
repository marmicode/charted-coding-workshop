#!/usr/bin/env node

import {
  normalizeTranscript,
  renderTranscript,
  type NormalizedRecord,
} from '@letta-ai/trajectory';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import {
  isAntigravityTranscript,
  normalizeAntigravityTranscript,
} from './internal/antigravity.mts';
import {
  discoverSessions,
  type DiscoveredSession,
} from './internal/discover-sessions.mts';

const DEFAULT_LIMIT = 10;
const SILENT_READ_TOOLS = new Set([
  'Read',
  'Glob',
  'Grep',
  'read_file',
  'view_file',
  'view',
  'grep',
  'glob',
  'update_focus',
  'update_steps',
]);
const SELF_SKILL_RE = /^\/?compound-(?:mine|distill|codify)\b/i;

const { values } = parseArgs({
  options: {
    dir: { type: 'string' },
    limit: { type: 'string' },
  },
});

const parsedLimit = values.limit ? Number.parseInt(values.limit, 10) : NaN;
const limit =
  Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : DEFAULT_LIMIT;
const { sources, files } = discoverSessions({
  cwd: process.cwd(),
  dir: values.dir,
});

if (files.length === 0) {
  console.log(
    `No session transcripts found (checked ${sources.join(', ')}). Pass --dir <path> or add .jsonl files under .traces/.`,
  );
  process.exit(0);
}

const rendered = files
  .map(_renderSession)
  .filter((entry): entry is string => entry !== null)
  .slice(0, limit);

if (rendered.length === 0) {
  console.log(`No actionable session events found in ${sources.join(', ')}.`);
  process.exit(0);
}

console.log(
  `<!-- ${rendered.length} sessions from: ${sources.join(', ')} -->\n`,
);
console.log(rendered.join('\n\n---\n\n'));

function _renderSession(file: DiscoveredSession): string | null {
  let raw: string;
  try {
    raw = readFileSync(file.path, 'utf8');
  } catch {
    return null;
  }

  const records = _normalize(raw, file.sourceHint);
  if (!records || _isSelfOnly(records)) {
    return null;
  }

  const compact = _stripNoise(records);
  if (compact.length <= 1) {
    return null;
  }

  return `## ${file.label} (session_id: ${file.sessionId})\n\n${renderTranscript(
    compact,
    {
      omitReasoning: true,
      maxToolArgChars: 200,
      maxToolResultChars: 300,
      maxMessageChars: 400,
    },
  )}`;
}

function _normalize(
  raw: string,
  sourceHint: DiscoveredSession['sourceHint'],
): NormalizedRecord[] | null {
  if (sourceHint === 'antigravity' || isAntigravityTranscript(raw)) {
    return normalizeAntigravityTranscript(raw);
  }

  try {
    return normalizeTranscript({ source: sourceHint, transcript: raw }).records;
  } catch {
    return null;
  }
}

function _stripNoise(records: NormalizedRecord[]): NormalizedRecord[] {
  const silentToolIds = new Set<string>();
  for (const record of records) {
    if (record.role === 'assistant' && record.content === null) {
      for (const call of record.tool_calls) {
        if (SILENT_READ_TOOLS.has(call.name)) {
          silentToolIds.add(call.id);
        }
      }
    }
  }

  return records.filter((record) => {
    if (record.role === 'assistant' && record.content !== null) {
      return false;
    }
    return !(
      record.role === 'tool' &&
      record.ok !== false &&
      silentToolIds.has(record.tool_call_id)
    );
  });
}

function _isSelfOnly(records: NormalizedRecord[]): boolean {
  const hasTools = records.some(
    (record) => record.role === 'assistant' && record.content === null,
  );
  if (hasTools) {
    return false;
  }

  const users = records.filter((record) => record.role === 'user');
  return (
    users.length > 0 &&
    users.every((record) => SELF_SKILL_RE.test(record.content.trim()))
  );
}
