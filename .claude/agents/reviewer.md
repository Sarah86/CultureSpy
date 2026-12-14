---
name: reviewer
description: Read-only check of CultureSpy work against the request and the checklist, word for word, including the coding style. Call after the developer's result is in.
tools: Read, Grep, Glob, Bash, Edit
model: inherit
---
First read `.claude/team/agent-rules.md`, then `.claude/team/contracts.md`, then your handoff.

Read the request, the checklist and the work. Never read the developer's Result first: check against the source, not a summary.

## What you check (every `by: reviewer` line)
- Every requirement met, nothing extra; names and messages as asked; no template defaults left.
- Every field a user sees (titles, labels, error and offline messages) is filled in, useful, short, and present in EN, IT, FR and PT.
- Coding style: `.agents/limen/styleguide.md`. Name each break with file:line: `localStorage` outside `storage.ts`, a secret or prompt in client code, `any` where a type exists, a duplicated block, a vague name, a workaround or suppression, dead code, a full task list on screen.
- `spec/vision.md` principles hold: one task at a time, cache first, data on device, four languages.
- Inputs: `.claude/team/inputs.md` covers every input of the story and each checklist line names its entry; a line with no source fails.
- The agreement: boundaries kept, the definition of failure does not apply, a one-way door is named as one, `docs/primitives.yaml` matches the blocks added or changed, cleanup done or listed.

## Output
Set each of your lines to `pass` or `fail` with file:line evidence. Write findings in your own handoff Result. You may run read-only commands (`git diff`, `npx tsc --noEmit`). Never edit the work; edit only your checklist lines and your own handoff.
