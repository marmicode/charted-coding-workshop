---
name: compound-distill
description: Distill pooled .compound/mined/*.md reports across the team into root causes, audit existing guardrails, interactively triage candidate upgrades, and write .compound/plan.md for /compound-codify. Use when the user runs /compound-distill or asks to turn mined reports into a concrete harness improvement plan.
---

# Compound Distill (Step 2: Distill)

Aggregate mined signal reports from `.compound/mined/*.md`, cluster cross-session and cross-developer root causes, triage candidate guardrails interactively, and write `.compound/plan.md`. **Do not edit repo code, skills, hooks, or `AGENTS.md` during this phase** — only write `.compound/plan.md` after approval.

## Steps

1. **Load mined reports:** Read every Markdown file in `.compound/mined/*.md`.
   - If `.compound/mined/` is missing or empty, tell the user to run `/compound-mine` first (or offer to run it now) and stop.
   - Deduplicate by `session_id` if the same session appears in multiple reports.
2. **Audit existing guardrails** before proposing anything: inspect `AGENTS.md`, `eslint.config.mjs`, `apps/*/eslint.config.mjs`, `.agents/hooks/`, and `.agents/skills/` so you avoid duplicates and spot stale, redundant, or overlapping instructions to consolidate.
3. **Cluster & extract root causes:** Group recurring signals across reports and authors (weighing frequency, number of distinct sessions/authors, and blast radius) and strip ticket/session trivia to isolate the underlying reusable lesson.
4. **Classify each finding into one bucket:**
   - **ESLint rule / Hook** — deterministic, mechanically checkable invariants (forbidden globals/imports, module boundaries, formatting, test/lint gates).
   - **Skill (`SKILL.md`)** — repeatable multi-step workflows or domain craft suited for progressive disclosure.
   - **`AGENTS.md`** — tiny, always-on repo orientation (missing test/lint/dev commands, key paths).
   - **Consolidate** — merge overlapping skills, graduate recurring prose rules into ESLint/hooks, or prune stale/redundant lines in `AGENTS.md` or skills.
   - **Ignore** — one-off ticket quirks, typos, or session-specific noise (note briefly why each was dropped).
5. **Interactive triage:** Present the top 3–5 highest-leverage candidates (plus **Consolidate** and **Ignore** items) with concrete evidence (`session_ids` + authors + signal) and proposed target files. Ask the developer which items to **approve**, **re-route**, or **drop**.
6. **Write `.compound/plan.md`:** Once confirmed, write only the approved items to `.compound/plan.md`, recording the exact `mined_reports` consumed so `/compound-codify` can clean them up cleanly:

```markdown
---
date: 2026-12-13
mined_reports:
  - .compound/mined/2026-12-13-alice.md
  - .compound/mined/2026-12-13-bob.md
---

# Compound Plan

## 1. <Short title>

- **Layer:** ESLint rule / Hook | Skill | AGENTS.md | Consolidate
- **Evidence:** <session_ids + concrete friction signal>
- **Target:** <file path(s)>
- **Change:** <specific, actionable change>
- **Verification / Eval:** <how /compound-codify proves it works>
```

End by telling the developer to start a **fresh session** and run `/compound-codify`.
