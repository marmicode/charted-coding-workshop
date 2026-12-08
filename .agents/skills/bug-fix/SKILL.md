---
name: bug-fix
description: Applies a chosen fix from a bug-research handoff document (bugs/*.md) using strict TDD — writes a regression test that reproduces the bug, proves it fails for the right reason, applies the selected fix option until the test passes, checks for regressions, and records red/green proof in the handoff's Fix log. Use whenever the user hands over a bug handoff/research doc and picks a fix ("apply option B", "fix bugs/2026-…md with A", "go with the recommended fix"), or asks to fix a bug that already has a handoff under bugs/. If no research exists yet, run bug-research first.
---

# Bug fix (TDD from a handoff)

You apply **one** fix that the user selected from a `bug-research` handoff, and you prove it: first that the new test catches the bug, then that the fix makes it pass without breaking anything else. The proof matters as much as the fix — a reviewer should be able to trust the change from the Fix log alone.

## Input

- the handoff document path (`bugs/<date>-<slug>.md`);
- the selected fix option (letter or name). If the user says "the recommended one", use `recommended-fix` from the front matter.

If the option is missing or ambiguous, ask — choosing between trade-offs is the user's decision, not yours. If the handoff's `status` isn't `confirmed`, stop and say why there's nothing to fix yet.

## Workflow

### 1. Prepare

1. Read the handoff entirely, and any `docs/debugging/` notes it or its area points to (start with `docs/debugging/README.md` if it exists).
2. Run `git status`. If there are unrelated uncommitted changes, stop and ask rather than mixing them into the fix. Note the current commit (`git rev-parse --short HEAD`) for the Fix log.
3. Check the handoff still matches the code: open the `path:line` references in **Root cause**. If the code moved or changed meaningfully, re-confirm the root cause quickly before going on, and note the drift in the Fix log.
4. Write `selected-fix: <letter>` in the handoff front matter.
5. Find how tests run in this project (package scripts, test config, CI files, `docs/debugging/`). For the proof, use a **command anyone can rerun** that targets just the new test (e.g. a file path plus a name filter), not an IDE-only runner.

### 2. Red — reproduce the bug with a test

Write the regression test described in the selected option (or in **Reproduction** if the option doesn't specify one).

- Express the **expected behavior** from the user's point of view at the level suggested by the handoff; avoid asserting on the implementation details of the fix you are about to write, otherwise the test only proves the code is the code.
- Follow the project's existing test conventions (location, naming, helpers, fakes vs mocks).
- Name it after the behavior, not after the ticket ("applies the coupon once per order", not "bug 42").

Run it and confirm it fails **for the right reason**: the failure must be the bug's symptom (e.g. the wrong value from the handoff's Reproduction), not a syntax error, a missing import, a typo, or a setup crash. If it fails for the wrong reason, fix the test and rerun. If it unexpectedly **passes**, stop: either the test doesn't exercise the bug or the bug is gone — investigate and report instead of "fixing" something you can't see.

Record the red proof in the Fix log (see format below) before touching production code.

### 3. Green — apply the selected fix

Apply exactly the selected option with the smallest change that implements it. Don't refactor nearby code, don't fix other issues you notice (list them in the report instead), and don't touch the test to make it pass.

Rerun the same command and confirm it passes. Then run the broader relevant suite (the affected project/package, or the whole suite if it's quick) to catch regressions; also consider the **Blast radius** paths from the handoff.

If the selected option turns out not to work or would require a much larger change than described, stop and report what you found, rather than silently switching to another option — the user chose that trade-off.

Record the green proof in the Fix log.

### 4. Record the proof

Append to the handoff's `## Fix log` section, keeping output excerpts verbatim and short (the relevant failure/summary lines, not thousands of lines):

````markdown
## Fix log

- **Selected fix:** Option <X> — <name>
- **Base commit:** <short-sha>
- **Regression test:** `<path>` › "<test name>"

### 🔴 Red — test fails without the fix

`<command>` → exit code <n>

```
<verbatim excerpt showing the failing assertion with expected vs actual>
```

### 🟢 Green — test passes with the fix

`<command>` → exit code 0

```
<verbatim excerpt>
```

### Regression check

`<broader command>` → <N passed, M failed (and why, if any)>

### Changes

- `<path>` — <one line>
````

Then set `status: fixed` in the front matter.

If the fix taught you something durable about this codebase (a test helper that made the repro easy, a trap in the test setup, a fragile invariant), add it to `docs/debugging/` following the same conventions as bug-research: merge into an existing topic note when one fits, keep the `README.md` index current, and skip it if there's nothing genuinely reusable.

### 5. Report

Tell the user: the option applied, the test added, the red and green commands with their key output lines, regression-check results, files changed, and anything you noticed but deliberately left alone. Don't commit unless the user asks; if they do, two commits — the failing test first, then the fix — keep the red/green proof verifiable in history.
