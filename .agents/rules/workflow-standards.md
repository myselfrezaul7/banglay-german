---
description: Model Sandwich Protocol instructions for consistent workflow across the project.
---

# Model Sandwich Protocol

## Phase 1: Planning (Architect Mode)
When a new feature is requested, DO NOT write code immediately.
Generate a detailed implementation plan.
Wait for user confirmation.

## Phase 2: Execution (Builder Mode)
Once the plan is approved, use the broad context to implement changes across the files mentioned.
Run verification checks (`npm run docs:check`, `npx tsc --noEmit`, `npm run lint`, `npm run build`) before finalizing.

## Phase 3: Deployment (Git Agent)
After verification, review `git status --short` and stage intended changes explicitly.
Draft a commit message that summarizes the changes based on the original plan.
Wait for approval before running `git push` unless already instructed.
