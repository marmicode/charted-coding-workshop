---
sidebar_label: 402. Boundary Enforcement
---

# Boundary Enforcement

## Prerequisites

🚨 Did you set up `pnpm`? Are you on the right branch?

👉 [Initial Setup](./000-setup.md)

## Setup

```sh
pnpm cook start 402-boundary-enforcement
```

The workspace is now using Nx implicit libraries and Nx ESLint rules to enforce module boundaries.
The workspace hooks have also been upgraded from `401`'s standalone Prettier, ESLint, and Vitest scripts to a single `Stop` hook (`.agents/hooks/verify-on-stop.mts`) that runs `nx format --base HEAD` followed by `nx affected --base HEAD -t lint,test`.
This runs formatting, linting, and tests once at the end through Nx, gaining task caching and untracked-file support automatically.

## 🎯 Goal

Configure Nx module boundary rules so `type:ui` modules cannot import `type:infra` modules, letting the Nx `Stop` hook catch architectural violations automatically.

## 📝 Steps

#### 1. Try this prompt

```text
In apps/whiskmate/src/app/recipe/ui-search/recipe-filter.ng.ts inject `RecipeRepository` and load categories for the dropdown.
```

Make sure the generated code imports `RecipeRepository` in `recipe-filter.ng.ts`, then revert the change.

#### 2. Fill `tools/eslint/dep-constraints.mts`.

Update `depConstraints` to prevent modules of type `ui` from importing modules of type `infra`.

#### 3. Point ESLint at that graph.

Update `eslint.config.mjs` to point the source-file rule at `depConstraints` and the spec rule at `testDepConstraints`.

#### 4. Try the prompt again
