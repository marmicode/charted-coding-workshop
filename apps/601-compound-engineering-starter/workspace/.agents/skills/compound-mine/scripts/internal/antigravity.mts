import type { NormalizedRecord, ToolCall } from '@letta-ai/trajectory';

type AntigravityToolCall = {
  name?: string;
  args?: Record<string, unknown>;
};

type AntigravityStep = {
  step_index?: number;
  source?: string;
  type?: string;
  status?: string;
  created_at?: string;
  content?: string;
  thinking?: string;
  tool_calls?: AntigravityToolCall[];
};

const EXIT_CODE_RE = /^Command exited with code (\d+)\./m;
const STEP_ERROR_RE = /^Encountered error in /m;

export function isAntigravityTranscript(raw: string): boolean {
  const firstLine = raw
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean);
  if (!firstLine) {
    return false;
  }

  try {
    const parsed = JSON.parse(firstLine) as AntigravityStep;
    return (
      typeof parsed.step_index === 'number' &&
      typeof parsed.type === 'string' &&
      (parsed.type === 'USER_INPUT' ||
        parsed.type === 'PLANNER_RESPONSE' ||
        parsed.type === 'GENERIC')
    );
  } catch {
    return false;
  }
}

export function normalizeAntigravityTranscript(
  raw: string,
): NormalizedRecord[] {
  const records: NormalizedRecord[] = [{ role: 'meta', source: 'antigravity' }];
  const pendingToolCalls: Array<{ id: string; name: string }> = [];

  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }

    let step: AntigravityStep;
    try {
      step = JSON.parse(trimmed) as AntigravityStep;
    } catch {
      continue;
    }

    const timestamp = step.created_at ?? new Date(0).toISOString();

    if (step.type === 'USER_INPUT' && step.content) {
      const userText = _extractUserRequest(step.content);
      if (userText) {
        records.push({ role: 'user', content: userText, timestamp });
      }
      continue;
    }

    if (step.type === 'PLANNER_RESPONSE') {
      if (step.thinking) {
        records.push({
          role: 'reasoning',
          content: step.thinking,
          timestamp,
        });
      }

      if (Array.isArray(step.tool_calls) && step.tool_calls.length > 0) {
        const toolCalls: ToolCall[] = step.tool_calls.map((call, idx) => {
          const id = `ag_${step.step_index ?? records.length}_${idx}`;
          const name = call.name ?? 'unknown';
          pendingToolCalls.push({ id, name });
          return {
            id,
            name,
            args: JSON.stringify(_unwrapArgs(call.args)),
          };
        });
        records.push({
          role: 'assistant',
          content: null,
          tool_calls: toolCalls,
          timestamp,
        });
      }

      if (step.content) {
        records.push({
          role: 'assistant',
          content: step.content,
          timestamp,
        });
      }
      continue;
    }

    if (step.type === 'GENERIC' && step.content !== undefined) {
      const pending = pendingToolCalls.shift();
      const exitMatch =
        pending?.name === 'run_command'
          ? step.content.match(EXIT_CODE_RE)
          : null;
      const isFailure =
        step.status === 'ERROR' ||
        STEP_ERROR_RE.test(step.content) ||
        (exitMatch !== null && exitMatch[1] !== '0');

      if (pending) {
        records.push({
          role: 'tool',
          tool_call_id: pending.id,
          content: step.content,
          ok: !isFailure,
          timestamp,
        });
      } else {
        records.push({
          role: 'observation',
          content: step.content,
          timestamp,
        });
      }
    }
  }

  return records;
}

function _extractUserRequest(raw: string): string {
  const match = raw.match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/i);
  if (match) {
    return match[1].trim();
  }
  return raw
    .replace(/<ADDITIONAL_METADATA>[\s\S]*?<\/ADDITIONAL_METADATA>/gi, '')
    .replace(/<USER_SETTINGS_CHANGE>[\s\S]*?<\/USER_SETTINGS_CHANGE>/gi, '')
    .trim();
}

function _unwrapArgs(
  args: Record<string, unknown> | undefined,
): Record<string, unknown> {
  if (!args) {
    return {};
  }

  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(args)) {
    if (typeof value === 'string') {
      try {
        result[key] = JSON.parse(value);
        continue;
      } catch {
        // Keep raw string when it is not JSON-encoded.
      }
    }
    result[key] = value;
  }
  return result;
}
