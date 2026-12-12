---
sidebar_label: 401. Harness Hooks
---

# Harness Hooks

## Prerequisites

🚨 Did you set up `pnpm`? Are you on the right branch?

👉 [Initial Setup](./000-setup.md)

## Setup

```sh
pnpm cook start 401-harness-hooks
```

An eslint rule already forbids `Date` and recommends usage of `ClockAdapter` instead.

We want the agent to catch these simple issues as early as possible.

## 🎯 Goal

Write two harness hooks:

- A `PostToolUse` Prettier hook that automatically formats files after the agent edits or writes them.
- A `Stop` ESLint hook so lint failures on uncommitted changes come back to the agent before it finishes.

## 📝 Steps

#### 1. Paste this prompt before you wire the hooks

```text
Don't overthink.
In apps/whiskmate/src/app/meal-plan/meal-plan-store.ts `assign`,
prompt user with "are you still hungry?" if current date is december 25th
```

Make sure the generated code is using `Date` instead of `ClockAdapter` then revert the change.

#### 2. Implement the `PostToolUse` Prettier hook

- Edit `.agents/hooks/prettier-on-write.mts`.

- `cwd` and `toolInput` (parsed with `toolInputSchema` to extract `file_path`) are already available.

- Call `_formatFile({ cwd, filePath: toolInput.file_path })` to format the modified file with Prettier.

#### 3. Implement the `Stop` ESLint hook

- Edit `.agents/hooks/eslint-on-stop.mts`.

- `files` already contains the uncommitted files in `cwd`.

- Call `_lintFiles({ cwd, files })` to lint the uncommitted files. It returns `{ ok: true }` when there are no files or no lint errors, and `{ ok: false, error }` otherwise.

- If `result.ok` is `true`, then everything is fine. Return nothing.

- Otherwise, return an `output` with `decision: 'block'` and `reason` which will be served as a prompt to the agent:

```text
ESLint reported issues in your uncommitted changes.
Fix the issues that are related to the changes you made even if it's not caused by the changes you made.
Boy scout rule: leave the code better than you found it.

${result.error}
```

#### 4. Wire the hooks

Register both hooks for your agent harness:

**Claude Code** (`.claude/settings.json`):

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node \"${CLAUDE_PROJECT_DIR:-.}/.agents/hooks/prettier-on-write.mts\""
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node \"${CLAUDE_PROJECT_DIR:-.}/.agents/hooks/eslint-on-stop.mts\""
          }
        ]
      }
    ]
  }
}
```

**Antigravity** (`.agents/hooks.json`):

```json
{
  "eslint-on-stop": {
    "Stop": [
      {
        "type": "command",
        "command": "node ./hooks/eslint-on-stop.mts"
      }
    ]
  },
  "prettier-on-write": {
    "PostToolUse": [
      {
        "matcher": "edit_file|write_file",
        "hooks": [
          {
            "type": "command",
            "command": "node ./hooks/prettier-on-write.mts"
          }
        ]
      }
    ]
  }
}
```

#### 5. Try the prompt again in a new session
