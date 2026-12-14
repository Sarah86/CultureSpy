---
opened: 2026-12-14
---

# F006 · The CultureSpy repository is safe and clear to open to the public

## Outcome

Sarah86/CultureSpy can be made public without exposing anything private, and a visitor understands what the project is, how to run it and under what terms they may use it.

## Scope

- Secret check of the full history before the switch (keys, `.env` files, tokens, personal data).
- A licence chosen by the owner, in a `LICENSE` file, and named in the README.
- README: how to run it locally without the owner's prompts (the `AI_PROMPT_*` texts stay private in Vercel), and what a contributor needs.
- Personal details: the owner's name was replaced by "the owner" in all tracked files on 2026-12-14. The commit history still holds the owner's full name in 17 commits and a personal email address in 20 commits (author and committer fields). Decide before the switch: accept it, or rewrite the history with a mailmap-style author rewrite and a force-push of `main` (one-way: every clone and open PR must be redone). A GitHub noreply address in the git config prevents new cases.
- Leftover files from the Google AI Studio prototype (`aistudio.d.ts`, `metadata.json`, the empty `data.ts` and the `window.aistudio` code in `App.tsx`): remove what is unused.
- GitHub settings the owner applies by hand: branch protection on `main`, secret scanning, Dependabot alerts.

## Out of scope

- Accepting outside contributions (a contributing guide can follow later).
- Publishing the AI prompts.

## Acceptance

- A history scan finds no key, token, `.env` file or private key in any commit (command and output in the checklist).
- `LICENSE` exists and the README names it.
- A stranger can follow the README to run the UI locally, and the README says the AI features need their own Gemini key and prompts.
- No unused AI Studio leftovers remain; type-check and build pass.
- The owner has confirmed the GitHub settings and made the switch themselves.

## Notes

- 2026-12-14: a first scan of `git log --all -p` found no keys or secret files; only the ship gate's own detection patterns matched.
- Making the repo public is the owner's step in GitHub settings; the team prepares, the owner switches.
