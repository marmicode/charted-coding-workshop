import type {
  HookEvent,
  HookInput,
  SyncHookJSONOutput,
} from '@anthropic-ai/claude-agent-sdk';
import { stdin } from 'zx';

export async function runHook<HOOK_EVENT_NAME extends HookEvent>(options: {
  hookEventName: HOOK_EVENT_NAME;
  handler: HookHandler<HOOK_EVENT_NAME>;
}): Promise<never> {
  const rawInput = JSON.parse(await stdin()) as Record<string, unknown>;
  const dialect =
    DIALECTS.find((candidate) => candidate.matches(rawInput)) ?? claudeDialect;

  const { exitCode = 0, stdout } = await dialect.run({
    rawInput,
    hookEventName: options.hookEventName,
    handler: options.handler,
  });

  if (stdout) {
    console.log(JSON.stringify(stdout));
  }

  process.exit(exitCode);
}

type HookHandler<HOOK_EVENT_NAME extends HookEvent> = (
  input: HookInputFor<HOOK_EVENT_NAME>,
) =>
  | HookHandlerResult<HOOK_EVENT_NAME>
  | void
  | Promise<HookHandlerResult<HOOK_EVENT_NAME> | void>;

type HookHandlerResult<HOOK_EVENT_NAME extends HookEvent> = {
  exitCode?: number;
  output?: HookOutputFor<HOOK_EVENT_NAME> & {
    followup_message?: string;
  };
};

type HookSpecificOutput = NonNullable<SyncHookJSONOutput['hookSpecificOutput']>;

export type HookInputFor<HOOK_EVENT_NAME extends HookEvent> = Extract<
  HookInput,
  { hook_event_name: HOOK_EVENT_NAME }
>;

export type HookOutputFor<HOOK_EVENT_NAME extends HookEvent> = Omit<
  SyncHookJSONOutput,
  'hookSpecificOutput'
> &
  ([Extract<HookSpecificOutput, { hookEventName: HOOK_EVENT_NAME }>] extends [
    never,
  ]
    ? { hookSpecificOutput?: never }
    : {
        hookSpecificOutput?: Extract<
          HookSpecificOutput,
          { hookEventName: HOOK_EVENT_NAME }
        >;
      });

type HookJsonOutput = SyncHookJSONOutput & {
  followup_message?: string;
  additionalContext?: string;
};

type DialectRunResult = {
  exitCode?: number;
  stdout?: Record<string, unknown>;
};

type HookDialect = {
  matches(rawInput: Record<string, unknown>): boolean;
  run<HOOK_EVENT_NAME extends HookEvent>(options: {
    rawInput: Record<string, unknown>;
    hookEventName: HOOK_EVENT_NAME;
    handler: HookHandler<HOOK_EVENT_NAME>;
  }): Promise<DialectRunResult>;
};

/**
 * Antigravity uses camelCase payloads and parses stdout strictly with protojson.
 * For `Stop`, it fires on every loop exit (including user cancel and errors), so
 * non-`NO_TOOL_CALL` terminations short-circuit with `{ decision: 'stop' }`.
 */
const antigravityDialect: HookDialect = {
  matches(rawInput) {
    return (
      Boolean(process.env['ANTIGRAVITY_CONVERSATION_ID']) ||
      'artifactDirectoryPath' in rawInput
    );
  },

  async run({ rawInput, hookEventName, handler }) {
    if (
      hookEventName === 'Stop' &&
      typeof rawInput['terminationReason'] === 'string' &&
      rawInput['terminationReason'] !== 'NO_TOOL_CALL'
    ) {
      return { stdout: { decision: 'stop' } };
    }

    let normalizedInput: Record<string, unknown> =
      typeof rawInput['hookEventName'] === 'string'
        ? { ...rawInput, hook_event_name: rawInput['hookEventName'] }
        : rawInput;

    if (_hasAntigravityToolCall(normalizedInput)) {
      const args =
        normalizedInput.toolCall.args !== null &&
        typeof normalizedInput.toolCall.args === 'object'
          ? normalizedInput.toolCall.args
          : {};
      normalizedInput = {
        ...normalizedInput,
        tool_name: normalizedInput.toolCall.name,
        tool_input: {
          ...args,
          ...(typeof args['Path'] === 'string'
            ? { file_path: args['Path'] }
            : {}),
        },
      };
    }

    const input = _assertHookEventName(normalizedInput, hookEventName);
    const { exitCode, output } = (await handler(input)) ?? {};

    if (hookEventName === 'Stop') {
      if (output?.decision === 'block') {
        return {
          exitCode,
          stdout: {
            decision: 'continue',
            ...(output.reason ? { reason: output.reason } : {}),
          },
        };
      }

      return { exitCode, stdout: { decision: 'stop' } };
    }

    return { exitCode, stdout: {} };
  },
};

/**
 * Cursor maps Claude Code hook names to camelCase event names and ignores
 * `Stop` hooks that do not "block", requiring `followup_message` to continue.
 * @see https://cursor.com/docs/reference/third-party-hooks#hook-step-mapping
 */
const CURSOR_HOOK_EVENT_NAMES: Record<string, HookEvent> = {
  preToolUse: 'PreToolUse',
  postToolUse: 'PostToolUse',
  beforeSubmitPrompt: 'UserPromptSubmit',
  stop: 'Stop',
  subagentStop: 'SubagentStop',
  sessionStart: 'SessionStart',
  sessionEnd: 'SessionEnd',
  preCompact: 'PreCompact',
};

const cursorDialect: HookDialect = {
  matches(rawInput) {
    return (
      'cursor_version' in rawInput ||
      (typeof rawInput['hook_event_name'] === 'string' &&
        rawInput['hook_event_name'] in CURSOR_HOOK_EVENT_NAMES)
    );
  },

  async run({ rawInput, hookEventName, handler }) {
    const rawEventName = rawInput['hook_event_name'];
    const mappedEventName =
      typeof rawEventName === 'string'
        ? (CURSOR_HOOK_EVENT_NAMES[rawEventName] ?? rawEventName)
        : rawEventName;

    const input = _assertHookEventName(
      { ...rawInput, hook_event_name: mappedEventName },
      hookEventName,
    );
    const { exitCode, output } = (await handler(input)) ?? {};

    if (!output) {
      return { exitCode };
    }

    let formatted: HookJsonOutput = output;
    if (
      formatted.hookSpecificOutput?.hookEventName === 'Stop' &&
      formatted.hookSpecificOutput.additionalContext
    ) {
      formatted = {
        ...formatted,
        followup_message: formatted.hookSpecificOutput.additionalContext,
      };
    }

    return { exitCode, stdout: formatted };
  },
};

/**
 * Copilot CLI uses `path` instead of `file_path` in tool inputs, expects
 * `additionalContext` at the top level, and ignores Claude's nested
 * `hookSpecificOutput.additionalContext`.
 */
const copilotDialect: HookDialect = {
  matches(rawInput) {
    return (
      'timestamp' in rawInput ||
      'sessionId' in rawInput ||
      _hasCopilotToolInput(rawInput)
    );
  },

  async run({ rawInput, hookEventName, handler }) {
    let normalizedInput: Record<string, unknown> = rawInput;

    if (
      !('hook_event_name' in normalizedInput) &&
      typeof normalizedInput['hookEventName'] === 'string'
    ) {
      normalizedInput = {
        ...normalizedInput,
        hook_event_name: normalizedInput['hookEventName'],
      };
    }

    if (_hasCopilotToolInput(normalizedInput)) {
      normalizedInput = {
        ...normalizedInput,
        tool_input: {
          ...normalizedInput.tool_input,
          file_path: normalizedInput.tool_input.path,
        },
      };
    }

    const input = _assertHookEventName(normalizedInput, hookEventName);
    const { exitCode, output } = (await handler(input)) ?? {};

    if (!output) {
      return { exitCode };
    }

    let formatted: HookJsonOutput = output;
    const hookSpecificOutput = formatted.hookSpecificOutput;
    if (
      hookSpecificOutput &&
      'additionalContext' in hookSpecificOutput &&
      hookSpecificOutput.additionalContext
    ) {
      formatted = {
        ...formatted,
        additionalContext: hookSpecificOutput.additionalContext,
      };
    }

    return { exitCode, stdout: formatted };
  },
};

const claudeDialect: HookDialect = {
  matches() {
    return true;
  },

  async run({ rawInput, hookEventName, handler }) {
    const input = _assertHookEventName(rawInput, hookEventName);
    const { exitCode, output } = (await handler(input)) ?? {};

    return { exitCode, stdout: output };
  },
};

const DIALECTS: HookDialect[] = [
  antigravityDialect,
  cursorDialect,
  copilotDialect,
  claudeDialect,
];

function _assertHookEventName<HOOK_EVENT_NAME extends HookEvent>(
  data: Record<string, unknown>,
  expected: HOOK_EVENT_NAME,
): HookInputFor<HOOK_EVENT_NAME> {
  if (data['hook_event_name'] !== expected) {
    throw new Error(
      `Expected hook event ${expected}, got ${String(data['hook_event_name'])}`,
    );
  }

  return data as HookInputFor<HOOK_EVENT_NAME>;
}

function _hasAntigravityToolCall(data: Record<string, unknown>): data is Record<
  string,
  unknown
> & {
  toolCall: {
    name?: unknown;
    args?: Record<string, unknown> | null;
  };
} {
  return (
    'toolCall' in data &&
    data['toolCall'] !== null &&
    typeof data['toolCall'] === 'object'
  );
}

function _hasCopilotToolInput(data: Record<string, unknown>): data is Record<
  string,
  unknown
> & {
  tool_input: Record<string, unknown> & { path: unknown };
} {
  return (
    'tool_input' in data &&
    data['tool_input'] !== null &&
    typeof data['tool_input'] === 'object' &&
    'path' in data['tool_input']
  );
}
