---
sidebar_label: 601. Compound Engineering
---

# Compound Engineering

## Prerequisites

🚨 Did you set up `pnpm`? Are you on the right branch?

👉 [Initial Setup](./000-setup.md)

## Setup

```sh
pnpm cook start 601-compound-engineering
```

The workspace includes three skills that implement the 4-step Compound Engineering loop (**Mine → Distill → Codify → Consolidate**):

- `/compound-mine` — extracts raw friction signals from recent agent sessions into `.compound/mined/`.
- `/compound-distill` — aggregates mined reports, audits existing guardrails, runs interactive triage, and writes `.compound/plan.md`.
- `/compound-codify` — executes `.compound/plan.md` in a fresh session with verification/evals, consolidates redundant rules, and cleans up processed reports.

## 🎯 Goal

Mine friction from your recent workspace sessions, distill recurring root causes into a triaged plan, and codify durable harness upgrades (ESLint rules, hooks, skills, or `AGENTS.md` tweaks) while keeping instructions lean.

## 📝 Steps

#### 1. Mine recent workspace sessions (`/compound-mine`)

Run `/compound-mine` to scan your local agent sessions for friction signals (user steering, command/tool failures, hook blocks, and repeated edits):

```text
/compound-mine
```

:::tip
If your workspace has no local session history yet (or you want to mine a specific folder), pass a trace path:

```text
/compound-mine --dir <path-to-traces>
```

:::

Review the generated report under `.compound/mined/<YYYY-MM-DD>-<author>.md`:

- Confirm no production code, hooks, skills, or `AGENTS.md` were modified (`git status`).
- Check that `session_ids` are recorded in frontmatter and that secrets and absolute home paths were sanitized.
- Notice that reports under `.compound/mined/` are shareable — teammates can commit them to pool signals before distilling.

#### 2. Distill signals and triage upgrades (`/compound-distill`)

Run `/compound-distill` to aggregate `.compound/mined/*.md`, audit existing guardrails, and interactively triage candidate upgrades:

```text
/compound-distill
```

During triage:

- Check how each finding is routed to the right layer:
  - **ESLint rule / Hook** for deterministic, mechanically checkable invariants.
  - **Skill (`SKILL.md`)** for repeatable multi-step workflows or domain craft.
  - **`AGENTS.md`** for tiny, always-on repo orientation.
  - **Consolidate** to merge overlapping skills, graduate prose rules into ESLint/hooks, or prune stale lines.
  - **Ignore** for one-off session noise.
- Approve, re-route, or drop candidates so only high-leverage items land in `.compound/plan.md`.
- Review `.compound/plan.md` and confirm each approved item includes a concrete **Verification / Eval** step.

#### 3. Codify and consolidate in a fresh session (`/compound-codify`)

Clear or open a new session and execute the approved plan:

```text
/compound-codify
```

Watch the agent work through `.compound/plan.md`:

- **Verified by default:** Every ESLint rule/hook is verified against a failing and passing case, and every skill is checked with a targeted eval prompt.
- **Consolidate & prune:** Overlapping or redundant prose instructions are merged, graduated, or removed.
- **Clean handoff:** Once verified, `.compound/plan.md` and the processed files listed in `mined_reports` are cleaned up automatically.

#### 4. Review the harness upgrades

- Run `git status` and `git diff` to inspect every codified rule, hook, skill, or `AGENTS.md` change.
- Confirm `AGENTS.md` stayed minimal (no long workflows pasted in) and ESLint/tests still pass.
