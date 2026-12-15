---
name: compound-mine
description: Mine recent workspace agent sessions (Claude Code, Copilot CLI, Antigravity, or .traces/ fallback) to extract raw friction signals and write a structured, shareable report under .compound/mined/ with session IDs. Use when the user runs /compound-mine, asks to inspect or mine past sessions, or wants to log session friction for team distillation.
---

# Compound Mine (Step 1: Mine)

Extract raw friction signals from this workspace's recent agent sessions and write a sanitized, structured report under `.compound/mined/` so teammates can pool mined reports for centralized `/compound-distill`. **Do not edit repo code, skills, hooks, or `AGENTS.md`.**

## Steps

1. **Check already-mined sessions:** List any existing files in `.compound/mined/*.md` and note their `session_ids` frontmatter so you do not double-count sessions that were already mined.
2. **Extract session trajectories** by running:
   ```sh
   node .agents/skills/compound-mine/scripts/compound-mine.mts
   ```
   Pass `--dir <path>` or `--limit <n>` if the user specifies a trace path or session cap. Skip sessions whose `session_id` already appears in `.compound/mined/*.md`.
3. **Surface friction signals** across the newly mined sessions:
   - **User steering & corrections** (`[USER]` messages redirecting, correcting, or reminding the agent)
   - **Command & tool failures** (`<= [ERR]` non-zero exits, wrong CLI commands, test/lint failures)
   - **Hook rejections** (e.g. `Stop hook feedback`, ESLint/boundary blocks)
   - **Thrashing / repeated edits** (multiple edits to the same file within a session)
4. **Sanitize before writing:**
   - Never include secrets, tokens, passwords, or `.env` values.
   - Rewrite absolute home-directory paths (e.g. `/Users/<name>/...`, `C:\Users\<name>\...`) to repo-relative paths.
5. **Write the report** to `.compound/mined/<YYYY-MM-DD>-<author>.md` (use a lowercase slug from `git config user.name`, appending `-2`, `-3`, etc. if a file for today already exists). If there are no new sessions or no friction signals, report that and do not create an empty file.

```markdown
---
date: 2026-12-13
author: <author-slug>
sources: [claude-code]
session_ids:
  - <session-id-1>
  - <session-id-2>
---

# Mined Signals — 2026-12-13

## 1. <Short descriptive title>

- **Kind:** user-steering | command-error | hook-block | repeated-edits
- **Sessions:** `<session-id-1>`, `<session-id-2>`
- **Area:** `<repo-relative path or command>`
- **Evidence:** <concise sanitized quote, error, or edit pattern>
```

End by telling the developer the written report path and noting that they can commit it for team pooling or run `/compound-distill` now.
