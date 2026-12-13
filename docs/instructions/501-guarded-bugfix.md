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
- Check the root cause and compare the proposed fix options.

#### 2. Apply the fix in a fresh session (`/bug-fix`)

Clear or open a new session, then pass the handoff path and the option you picked:

```text
/bug-fix .bugs/<slug>.md — apply the recommended option.
```

Watch how the skill and the harness hooks work together.

#### 3. Review the proof and diff

- Read the `## Fix Log` in `.bugs/<slug>.md`: does the Red/Green proof make the fix easier to trust?
- Check `git diff`.
