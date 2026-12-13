---
sidebar_label: 501. Guarded Bugfix
---

# Guarded Bugfix

## Prerequisites

🚨 Did you set up `pnpm`? Are you on the right branch?

👉 [Initial Setup](./000-setup.md)

## Setup

```sh
pnpm cook start 501-guarded-bugfix
```

## 🎯 Goal

Investigate, reproduce, and fix a real bug ticket without a full design doc.

## 🐛 Bug Report

> On the Meal Plan page, the **Today** badge highlights the wrong weekday — always shifted by one day. For example, on Sunday it highlights Monday, and on Monday it highlights Tuesday.

## 📝 Steps

#### 1. Investigate without touching code (`/bug-research`)

Paste the bug report using `/bug-research`:

```text
/bug-research On the Meal Plan page, the "Today" badge highlights the wrong weekday (e.g. on Sunday it highlights Monday, and on Monday it highlights Tuesday).
```

Review the generated handoff file under `.bugs/<slug>.md`:

- Confirm no production files were modified (`git status`).
- Check the root cause (`WEEKDAYS[new Date().getDay()]` in `meal-plan-day.ng.ts` behind a legacy `eslint-disable` comment).
- Compare the proposed fix options (e.g. a quick in-place patch vs. moving `today()` to `MealPlanStore` with `ClockAdapter` and passing `[isToday]` into `MealPlanDay`).

#### 2. Apply the fix in a fresh session (`/bug-fix`)

Clear or open a new session, pass the handoff path, and pick the clean architectural option:

```text
/bug-fix .bugs/<slug>.md — apply the recommended option (remove the legacy Date usage and eslint-disable comment).
```

Watch the harness and skill work together:

- **Red first:** `/bug-fix` writes a failing test using a fake `ClockAdapter` and confirms it fails for the reported symptom before changing production code.
- **Guardrails in action:** If the agent keeps `new Date()`, the `Stop` hook blocks it via `no-restricted-globals`. If it tries to inject `ClockAdapter` directly into `meal-plan/ui/meal-plan-day.ng.ts`, the `Stop` hook blocks it via `@nx/enforce-module-boundaries` (`type:ui` cannot import `type:infra`).
- **Clean resolution:** `MealPlanStore` (`domain`) computes `today()` via `ClockAdapter`, and `MealPlanDay` (`ui`) stays pure with an `isToday` input.

#### 3. Review the proof and diff

- Read the `## Fix Log` appended to `.bugs/<slug>.md` — notice how the verbatim Red/Green proof reduces review fatigue.
- Confirm both Sunday (`getDay() === 0`) and Monday (`getDay() === 1`) are covered by tests using a fake `ClockAdapter`.
- Check `git diff` to verify no `eslint-disable` comments or global `Date` mocks remain.
