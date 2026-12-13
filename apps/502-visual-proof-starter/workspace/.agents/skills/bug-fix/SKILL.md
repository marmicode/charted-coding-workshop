---
name: bug-fix
description: Applies a chosen fix from a bug-research handoff doc (.bugs/<slug>.md) using Red → Green TDD, verifying a failing regression test first, applying the minimal fix cleanly under project lint/boundary rules, and appending Red/Green proof to the handoff's Fix Log. Use when implementing a researched bug fix.
---

# Bug Fix

Apply a chosen fix from a `bug-research` handoff with **verifiable Red → Green proof**. A reviewer should be able to trust the fix from the handoff's Fix Log alone.

## Input

- Handoff path (`.bugs/<slug>.md`).
- Chosen fix option (e.g. `Option A`, or `"recommended"` to use `recommended-fix`). If missing or ambiguous, ask before editing.

## Workflow

1. **Read the handoff.** Confirm `status: confirmed` and verify the `path:line` references still match the code.
2. **Red — write a failing regression test first.**
3. **Green — apply the chosen fix.**
4. **Record proof in `.bugs/<slug>.md`.** Replace the empty `## Fix Log` section with a short verbatim record and set `status: fixed` in the frontmatter:

````markdown
## Fix Log

- **Selected fix:** Option <X> — <name>
- **Regression test:** `<path>` › "<test name>"

### Red — fails without the fix

`<command>` → exit code <n>

```
<short verbatim failing assertion>
```

### Green — passes with the fix

`<command>` → exit code 0

```
<short verbatim passing summary>
```

### Regression check

`<broader test / lint command>` → <summary>
````

5. **Report.** Summarize the option applied, files changed, Red/Green proof, and broader suite results.
