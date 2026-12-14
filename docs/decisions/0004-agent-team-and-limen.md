# 0004 · Claude Code agent team alongside Limen

- **Status:** accepted
- **Date:** 2026-12-14
- **Decided by:** The owner with the PO

## Context
The project already uses Limen for product intent (`spec/vision.md`), coding practice (`.agents/limen/styleguide.md`) and tickets (`spec/features/`). A Claude Code agent team was added so the owner talks to one product owner.

## Decision
The team reads Limen's files as its sources instead of copying them: GitHub issues are the stories (since 2026-12-14; before that, tickets in `spec/features/`), the styleguide is the coding style, the vision gives the principles. The team's own working files live in `.claude/team/` (git-ignored, except `contracts.md`, which is shared). This team replaces the 6-role team merged on 2026-12-12 (PR #14), where the owner ran every ship step themselves behind a network sandbox. The agents ship (push, PR, merge, deploy), guarded by an ask rule and the checklist ship gate; no network sandbox.

## Consequences
Every push or PR needs a passing checklist and the owner's yes. The PR that finishes a story closes its issue (`Closes #N`), and `spec/build.md` NEXT names issues by number.

## Revisit if
Limen is dropped, or the owner wants to run every ship step themselves (then add the sandbox with github.com and Vercel denied).
