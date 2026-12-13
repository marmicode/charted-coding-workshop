---
sidebar_label: 502. Visual Proof
---

# Visual Proof

## Prerequisites

🚨 Did you set up `pnpm`? Are you on the right branch?

👉 [Initial Setup](./000-setup.md)

## Setup

```sh
pnpm cook start 502-visual-proof
```

The Meal Plan "Today" badge bug from `501` is already fixed in this workspace (`MealPlanStore.today()` using `ClockAdapter`).

## 🎯 Goal

Have your agent produce an annotated proof video of the `501` fix so reviewers can verify the UI before potentially reading the code.

## 📝 Steps

#### 1. Install the native Playwright skills

Install Playwright's bundled skills (`playwright-cli`, `playwright-trace`, `playwright-component-testing`) for your agent harness:

**Claude Code** (`.claude/skills/`):

```sh
pnpm exec playwright init-skills --loop claude
```

**Antigravity / Codex / other `.agents` harnesses** (`.agents/skills/`):

```sh
pnpm exec playwright init-skills --loop agents
```

Feel free to take a quick look at `playwright-cli/references/video-recording.md` to see how Playwright guides agents to use `video-start`, `video-chapter`, `video-show-actions`, `run-code`, and `page.screencast` (`showChapter`, `showOverlay`).

#### 2. Generate a proof video of the `501` fix

Give your agent a short, goal-oriented prompt — let the `playwright-cli` skill handle the mechanics:

```text
Record an annotated proof video under .proofs/ showing that the Meal Plan "Today" badge highlights the right weekday.
```

Watch what the agent figures out on its own using the skill and codebase:

- **Context discovery:** It reads `meal-plan-store.ts` and its tests to see the Sunday/Monday edge cases from `501`.
- **Deterministic dates:** It pins the browser clock (e.g. `page.clock.setFixedTime(...)`) so the proof is reproducible regardless of what day you run it.
- **Annotated screencast:** It uses Playwright's `page.screencast` primitives (`showChapter`, `showOverlay`, bounding-box highlights, or `video-show-actions`) to narrate each step for a human reviewer.

#### 3. Watch the proof as a reviewer & iterate

- Open the generated `.webm` video under `.proofs/` in your browser or media player and watch it as a reviewer would.
- Notice how pairing a short proof video with `501`'s `.bugs/<slug>.md` Fix Log eliminates manual QA during PR review.
- Confirm `.proofs/` and `.playwright-cli/` stay out of `git status` (both are gitignored).
- Optional: if the first pass only checked one day or could be clearer, ask a short follow-up (e.g. _"Also show Monday and highlight the Today badge"_).
