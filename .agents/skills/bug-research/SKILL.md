---
name: bug-research
description: Investigates a reported bug without fixing it — confirms the bug exists with a reproduction, finds the root cause and blast radius, proposes fix options, and writes a handoff doc under .bugs/. Use whenever the user reports a bug, wrong output, crash, or regression and wants it investigated, root-caused, or triaged before touching production code. Not for applying the fix (that is bug-fix).
---

# Bug Research

Turn a bug report into **verified understanding** that `bug-fix` (or a human) can act on without redoing your work. **Do not fix the bug.**

## Ground Rules

- **Read-only on product code.** Temporary probes or scratch tests are fine, but revert them before finishing. Leave only the handoff file under `.bugs/<slug>.md`.
- **Evidence over guessing.** Back every claim with code you read (`path:line`) or a command you ran.
- **Real trade-offs only.** Offer multiple fix options only when there is a meaningful trade-off (e.g. quick tactical patch vs. clean architectural fix). One option is fine when there is only one sensible fix.

## Workflow

1. **Confirm the bug exists.** Reproduce the reported symptom first (prefer a minimal automated test or command; otherwise exact steps). If you cannot reproduce it, or it is intended behavior, stop and report that — do not invent a root cause.
2. **Find the root cause.** Trace backwards from the symptom to the decision in code where state diverges from expected behavior. Note the faulty `path:line`, mechanism, and **blast radius** (other callers/features affected).
3. **Propose fix options.** For each option, note the change, files, trade-offs, and the **regression test** to write (prefer fakes over mocks, matching project conventions). Mark one option as `(recommended)`.
4. **Write the handoff** to `.bugs/<slug>.md`:

```markdown
---
status: confirmed
recommended-fix: A
---

# <Short bug title>

## Summary

<2–3 sentences: symptom, root cause, and recommended fix.>

## Reproduction

- **Command / steps:** `<command or steps>`
- **Observed:** `<short verbatim output or behavior>`

## Root Cause

- **Location:** `<path:line>`
- **Mechanism:** <step-by-step explanation>
- **Blast radius:** <other affected paths, or "none found">

## Fix Options

### Option A — <name> (recommended)

- **Change:** …
- **Files:** …
- **Trade-offs:** …
- **Regression test:** <file, test name, what it asserts>

## Fix Log

<!-- Filled by bug-fix with Red / Green proof -->
```

5. **Report.** Give a concise summary (root cause, fix options + recommendation, and the `.bugs/<slug>.md` path) and ask which option the user wants to apply with `/bug-fix`.
