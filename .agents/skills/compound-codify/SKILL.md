---
name: compound-codify
description: Execute an approved .compound/plan.md in a fresh session to codify ESLint rules, hooks, skills (with evals/tests), and AGENTS.md updates, consolidate/prune redundant instructions, and clean up processed .compound/mined/ reports. Use when the user runs /compound-codify or asks to apply .compound/plan.md.
---

# Compound Codify (Steps 3–4: Codify & Consolidate)

Implement the approved harness upgrades in `.compound/plan.md` with verification built into every change, consolidate and prune redundant instructions, and clean up the processed reports listed in `.compound/plan.md`.

## Steps

1. **Load the plan:** Read `.compound/plan.md` (or a path the user specified). If it is missing or empty, tell the user to run `/compound-distill` first and stop.
2. **Codify each approved item by layer (verification required for every item):**
   - **ESLint rule / Hook:**
     - Add or update the rule (`eslint.config.mjs`, `apps/*/eslint.config.mjs`) or hook (`.agents/hooks/` + `.claude/settings.json` / `.agents/hooks.json`).
     - Verify deterministically with a unit test or reproduction check proving the bad pattern fails and the valid pattern passes.
   - **Skill (`SKILL.md`):**
     - Author or update `.agents/skills/<name>/SKILL.md` (and create the symlink `.claude/skills/<name> -> ../../.agents/skills/<name>` for new skills).
     - Keep `SKILL.md` concise with clear trigger descriptions and progressive disclosure.
     - Verify the skill triggers and produces the expected output using a targeted eval prompt (or `skill-creator` when available).
   - **`AGENTS.md`:**
     - Add only minimal, high-signal, always-on lines (e.g. exact dev/test/lint commands). Never paste long workflows into `AGENTS.md`.
3. **Consolidate:**
   - Apply every approved consolidation item: merge overlapping skills, resolve conflicting rules, graduate prose rules that now have deterministic ESLint/hook enforcement, and **prune** stale or redundant lines from `AGENTS.md` and skills.
4. **Verify & clean up:**
   - Run ESLint and affected tests on modified files to confirm no regressions.
   - Once every approved item is implemented and verified, remove `.compound/plan.md` and delete **only** the exact files listed under `mined_reports` in its frontmatter (leaving any newer reports in `.compound/mined/` untouched). If any item was skipped or blocked, keep `.compound/plan.md` updated with remaining items and leave `mined_reports` intact.
   - Present a concise summary listing each codified upgrade, each consolidated/pruned item, the verification run for each, and the cleaned-up `.compound/` files.
