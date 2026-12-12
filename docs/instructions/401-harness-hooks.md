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

Write the on-stop ESLint hook so a lint failure on uncommitted changes comes back to the agent before it finishes.

## 📝 Steps

#### 1. Paste this prompt before you wire the hook

```text
Don't overthink.
In apps/whiskmate/src/app/meal-plan/meal-plan-store.ts `assign`,
prompt user with "are you still hungry?" if current date is december 25th
```

Make sure the generated code is using `Date` instead of `ClockAdapter` then revert the change.

#### 2. Implement the hook

- Edit `.agents/hooks/eslint-on-stop.mts`.

- `files` already contains the uncommitted files in `cwd`, and returns early when there are none.

- Use `zx` to run eslint on `files`:

```ts
const result = await $({
  cwd,
})`pnpm eslint --flag v10_config_lookup_from_file --no-warn-ignored ${files}`.nothrow();
```

- If the eslint command exits with code 0, then everything is fine. Return nothing.

- If there is a problem, return an `output` with `decision: 'block'` and `reason` which will be served as a prompt to the agent:

```text
ESLint reported issues in your uncommitted changes.
Fix the issues that are related to the changes you made even if it's not caused by the changes you made.
Boy scout rule: leave the code better than you found it.

${lintErr}
```

#### 3. Wire the hook

Register the `Stop` hook for your agent harness:

**Claude Code** (`.claude/settings.json`):

```json
{
  "hooks": {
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
  }
}
```

#### 4. Try the prompt again in a new session
