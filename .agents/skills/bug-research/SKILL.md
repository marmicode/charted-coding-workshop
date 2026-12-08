---
name: bug-research
description: Investigates a reported bug without fixing it — confirms the bug really exists with a reproduction, finds the root cause, dates when it was introduced (git blame/log/bisect), proposes one or more fix options, writes a handoff document for the bug-fix skill under bugs/, and records reusable debugging knowledge under docs/debugging/. Use whenever the user reports a bug, regression, wrong output, crash or flaky behavior and wants it investigated, triaged, explained or root-caused, asks "why does X happen", "is this really a bug", "when did this break", "what commit broke this", or wants fix options before anyone touches the code — even if they don't say "research". Not for applying the fix (that is bug-fix).
---

# Bug research

Your job is to turn a bug report into **verified understanding** that someone else (usually the `bug-fix` skill, possibly a human) can act on without redoing your work. You do not fix the bug. Everything you claim should be backed by something you ran or read, because the handoff will be trusted.

## Input

A bug report in any shape: an issue link or text, an error message, a failing scenario, a vague "X looks wrong". If the report is too vague to even attempt a reproduction (no observable symptom at all), ask one focused question; otherwise start investigating and note your assumptions.

## Ground rules

- **Read-only on the product code.** Temporary probes (logs, scratch scripts, throwaway tests) are fine and encouraged, but revert them before you finish. Check `git status` at the start and at the end: the working tree must end the way you found it, apart from the files this skill writes (`bugs/…`, `docs/debugging/…`). If the tree was dirty at the start, say so and don't touch those files.
- **Evidence over plausibility.** A root cause is a hypothesis until an experiment confirms it (e.g. a probe shows the bad value appears exactly where you said, or patching the line in a scratch copy makes the symptom vanish). Label anything you could not confirm as such.
- **Don't invent alternatives.** Offer several fix options only when there are genuinely different trade-offs. One good option is a fine answer.

## Workflow

### 1. Load prior knowledge

If `docs/debugging/README.md` exists, read it and any entry whose area matches the bug. Past notes often say how to run things, which symptoms are misleading, and which areas are fragile. Skipping this is how teams rediscover the same trap twice.

### 2. Check that the bug really exists

Reproduce it before explaining it. Prefer, in order:

1. an **automated** reproduction — a test or script you can run with one command and that prints/asserts the wrong behavior;
2. a manual reproduction with exact steps.

Run it and keep the command and a verbatim excerpt of the output. Make the reproduction as small as you can while still showing the symptom; the bug-fix skill will turn it into a regression test.

Decide a **verdict**:

| Verdict          | Meaning                                                                                       |
| ---------------- | --------------------------------------------------------------------------------------------- |
| `confirmed`      | You reproduced the reported wrong behavior.                                                   |
| `not-reproduced` | You tried faithfully and the system behaves correctly. Say exactly what you tried.            |
| `not-a-bug`      | The behavior is real but intended (point to the spec, test, doc or code comment that says so). |
| `needs-info`     | You can't tell without something only the reporter has (data, environment, credentials).      |

If the verdict is anything other than `confirmed`, skip root cause / introduction / fixes, still write the handoff (it records what was tried, which is valuable), and tell the user plainly. Do not manufacture a root cause for a bug you could not reproduce.

### 3. Find the root cause

Work from the symptom backwards to the first place where the program's state diverges from what it should be. The root cause is that divergence and the reason for it — not the line where the error finally surfaces. Ask "why?" until the answer is a decision in the code (a wrong condition, a missing case, a wrong assumption about data, an ordering issue…).

Record:

- the faulty code with `path:line` references and a short quote;
- the mechanism: how that code produces the reported symptom, step by step;
- the evidence: the probe/experiment that confirmed it;
- the **blast radius**: other callers or features that go through the same code and are probably affected too.

### 4. Find when it was introduced

Use git to date the bug. Cheap tools first:

- `git log -L <start>,<end>:<file>` or `git blame` on the faulty lines;
- `git log -S '<snippet>'` / `git log -G '<regex>'` to find when a snippet appeared or disappeared;
- `git bisect run <repro-command>` when the history is long or the cause is indirect. Bisect needs a clean working tree and a reproduction that exits non-zero when the bug is present; put the repro script **outside** the repository (or in an ignored dir) so it survives checkouts. Always finish with `git bisect reset`.

Report the commit (short sha, subject, date, and PR/issue if referenced in the message) and *why* that commit introduced the bug. Be explicit about the kind of answer you have: "introduced by", "latent since X, exposed by Y", or "present since the first commit touching this code". If you couldn't determine it, say what you checked.

### 5. Propose fix options

For each option give: what changes, which files, pros, cons/risks, and the regression test that should prove it (level — unit/integration/e2e —, target file, what it asserts). Mark one as **recommended** and say why. Prefer fixing the root cause over patching the symptom; if a symptom patch is worth offering (e.g. hotfix), label it as such.

### 6. Write the handoff document

Write `bugs/<YYYY-MM-DD>-<slug>.md` (today's date, short kebab-case slug of the bug) following the template below. Keep section names unchanged — the bug-fix skill navigates by them. Be concrete: commands that can be copy-pasted, real paths, real output.

````markdown
---
status: confirmed | not-reproduced | not-a-bug | needs-info
introduced-in: <short-sha> | latent | unknown
recommended-fix: A
selected-fix: # left empty — chosen by the user when running bug-fix
---

# <Short bug title>

## Summary

<2–4 sentences: what is wrong, why, and what we recommend.>

## Reported behavior

## Expected behavior

## Reproduction

- **Command / steps:** `<copy-pasteable command>` (or numbered steps)
- **Observed output:**
  ```
  <verbatim excerpt>
  ```
- **Environment notes:** <only what matters: versions, flags, data>

## Root cause

<Mechanism, with `path:line` references and short quotes.>

**Evidence:** <the experiment that confirmed it.>

**Blast radius:** <other affected paths, or "none found">

## When it was introduced

<sha, subject, date, and why — or what was checked if unknown.>

## Fix options

### Option A — <name> (recommended)

- **Change:** …
- **Files:** …
- **Pros:** …
- **Cons / risks:** …
- **Regression test:** <level, file, test name, what it asserts>

### Option B — <name>

…

## Open questions

<Anything the fixer or the user must decide or watch out for. "None" is fine.>

## Fix log

<Left empty — filled by bug-fix with red/green proof.>
````

### 7. Compound the debugging knowledge

Before finishing, ask yourself: *what did I learn here that would have made this investigation faster if I had known it at the start?* Record only that, in `docs/debugging/`:

- how to run/reproduce things in this area (commands, fixtures, env vars, seed data);
- misleading symptoms and what they actually mean;
- fragile code areas, hidden invariants, and coupling you discovered;
- debugging techniques or tools that worked well in this codebase.

Don't record the bug itself (that's the handoff's job) or one-off trivia. Merge into an existing note when the topic matches instead of adding a near-duplicate. Prefer writing nothing over writing noise.

Layout:

- `docs/debugging/README.md` — short intro and an index table: `| Topic | When it helps | File |`. Create it if missing.
- `docs/debugging/<topic-slug>.md` — one note per topic (an area of the code or a technique), with a `## Notes` list of dated bullets that link back to the bug handoff they came from.

### 8. Report to the user

Reply with: the verdict, a one-paragraph root-cause summary, when it was introduced, the fix options in one line each with the recommendation, the handoff path, and which `docs/debugging/` files you created or updated. End by asking which fix option to apply, and mention that the `bug-fix` skill takes the handoff path and the chosen option.
