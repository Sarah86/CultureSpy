---
opened: 2026-12-14
---

# F006 · The CultureSpy repository is safe and clear to open to the public

## Outcome

Sarah86/CultureSpy can be made public without exposing anything private, and a visitor understands what the project is, how to run it and under what terms they may use it.

## Scope

- Secret check of the full history before the switch (keys, `.env` files, tokens, personal data).
- A licence chosen by Sarah, in a `LICENSE` file, and named in the README.
- README: how to run it locally without Sarah's prompts (the `AI_PROMPT_*` texts stay private in Vercel), and what a contributor needs.
- Personal details in committed files: decide whether Sarah's first name stays in `.claude/agents/` and `docs/decisions/`.
- Leftover files from the Google AI Studio prototype (`aistudio.d.ts`, `metadata.json`, the empty `data.ts` and the `window.aistudio` code in `App.tsx`): remove what is unused.
- GitHub settings Sarah applies by hand: branch protection on `main`, secret scanning, Dependabot alerts.

## Out of scope

- Accepting outside contributions (a contributing guide can follow later).
- Publishing the AI prompts.

## Acceptance

- A history scan finds no key, token, `.env` file or private key in any commit (command and output in the checklist).
- `LICENSE` exists and the README names it.
- A stranger can follow the README to run the UI locally, and the README says the AI features need their own Gemini key and prompts.
- No unused AI Studio leftovers remain; type-check and build pass.
- Sarah has confirmed the GitHub settings and made the switch herself.

## Notes

- 2026-12-14: a first scan of `git log --all -p` found no keys or secret files; only the ship gate's own detection patterns matched.
- Making the repo public is Sarah's step in GitHub settings; the team prepares, she switches.
