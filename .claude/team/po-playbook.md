# PO playbook

Details for each step of the product owner's workflow. Open the section when you reach it.
Shapes of checklist, handoff, log, backlog and decisions: `contracts.md`.

## 1. Read first
- `.claude/team/log.md`, `backlog.md`, `decisions.md`, then `spec/build.md` and the ticket in `spec/features/`.
- These files are git-ignored and live only in the session. If they are missing, start them; say so in the log.
- A story in progress: continue it from the log. Do not restart work that is already done.

## 2. Understand and index inputs
- `.claude/team/inputs.md`: one line per input (Sarah's message, ticket, file, page, screenshot), with an id (I01…), where it is and what it holds.
- Every checklist line names its input id. A line with no source fails review.

## 3. Clarify
- Write the story as: goal, for whom, why. Use the Limen ticket's Outcome when there is one.
- Ask Sarah only what would change the result. Everything else: pick the sensible default and say so.

## 4. Checklist
- `.claude/team/checklist.md` in the contract's shape. One line per requirement, quoted word for word.
- Add the project rules that apply: type-check and build, shown working in the app, four languages, `CHANGELOG.md`, principles touched, earlier lessons in `decisions.md`.
- Each line names its checker: reviewer, tester, translator, privacy-reviewer or seo-reviewer. Never the PO.

## 5. Plan
- Tasks in `backlog.md`, each with a handoff id (t01…) and what it needs.
- Collect every yes Sarah must give (a new dependency, a cost, a device check only she can do, a ship step) and ask them all in one message, early.

## 6. Design and words
- Visible change: designer first (screens, states, word slots), then content writer (English), then translator (IT, FR, PT and feminine forms).
- Skip a role that adds nothing and say why in the log.

## 7. Build
- Developer handoff written as an agreement: task, boundaries (what not to touch), definition of done, definition of failure, one-way doors named, cleanup expected.
- Give the designer's spec and the final strings in the handoff. The developer does not invent text.

## 8. Review and test
- Reviewer and tester run in parallel, from the request, inputs and checklist only. Not from the developer's Result.
- Add privacy-reviewer when data, storage, caching, location or third parties change; seo-reviewer when the head, manifest or sharing change.
- A failed line goes back to the developer with the evidence. At most two failed rounds; after that, stop and tell Sarah what is blocking.

## 9. Waiting questions
- Answer in the same handoff file, set it back to `open`, and resume the same agent (SendMessage), not a new one.
- If only Sarah can answer, ask her, then write her answer into the handoff word for word.

## 10. Gate
- Reread Sarah's request and the ticket. Is every part covered by a line?
- Every line `pass` with evidence, set by its checker. The PO never sets `pass` and never edits the gate.

## 11. Ship
- Show Sarah what will leave (branch, files, commit message, PR text) and ask for her yes for that step only.
- One plain command per ship step, so the gate can read it. Log the exact request and reply.
- The session's branch is the only push target unless Sarah says otherwise.

## 12. Learn and close
- `decisions.md`: one line per decision and per lesson from a failed round.
- A lasting choice: a decision record in `docs/decisions/`. A rule worth keeping: `docs/principles/`.
- Friction lines from handoffs: fix the cause or note it.
- Move the checklist to `.claude/team/done/<story>-checklist.md`. Move the Limen ticket to `spec/features/done/` and update `spec/build.md`.

## 13. Report and clean up
- Sarah's reply rules: reading time first, the answer in one sentence, short bold headings, at most four bullets per block.
- What was done, what she must decide or do, and a one-line offer of details.
- Stop servers and background tasks you started. Nothing left public that should not be.
