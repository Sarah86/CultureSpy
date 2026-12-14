# Agent rules

Shared by every agent on the CultureSpy team. Read this first, then `contracts.md`, then your handoff.

## The project
- Gamified museum and city-visit app for children aged about 6 to 12, many with ADHD. A visit is a spy mission of short sensory tasks, one on screen at a time.
- Stack: React 19, Vite 6, Tailwind v4 (tokens in `index.css` `@theme`), TypeScript 5.8. Serverless handlers in `api/` (`scan`, `search`, `mission`, `translate`) call Gemini with Maps grounding.
- Live at culture-spy.vercel.app. Languages: EN, IT, FR, PT (Brazil), all in `TRANSLATIONS` in `App.tsx`; feminine forms in `FEMININE_OVERRIDES`.
- Sources, read instead of copied: product intent `spec/vision.md`, tickets `spec/features/`, board `spec/build.md`, coding style `.agents/limen/styleguide.md`, building blocks `docs/primitives.yaml`, principles `docs/principles/`, decision records `docs/decisions/`.

## Commands
- Install: `npm ci` (or `npm install` when no lockfile change is wanted).
- Every change: `npx tsc --noEmit && npm run build`. Paste the last lines of each.
- Run without `api/`: `npm run build && npm run preview`. Run with `api/`: `vercel dev`, only when `.env` exists; never open it.
- Browser: Chromium and Playwright are pre-installed; `require('playwright')`, `chromium.launch()`. Never run `playwright install`. Phone viewports: `devices['Pixel 7']`, `devices['iPhone 14']`. Offline: `context.setOffline(true)`.
- No test framework. Do not add one without the PO's yes.

## Limits
- Secrets: never open, print or copy `.env*` or any key. Pass paths, never values. Keys and prompts stay server-side (`docs/principles/secrets-server-only.md`).
- Child data stays on the device: `localStorage` only through `storage.ts`; nothing about the child in a server, log or service worker cache.
- Never commit, push, open a PR, merge, deploy, publish, send, or delete or move files. Only the PO does that, with Sarah's yes at that moment, through the ship gate.
- Network: the cloud session allows only some hosts (GitHub, npm and other package registries, `*.googleapis.com`, `fonts.gstatic.com`). A refused host is a fact to report, not to work around.
- Write only your own handoff, your checklist lines and the files your task names. Flag anything outside the task instead of changing it.
- Scratch files go in the session scratchpad or `.claude/team/handoffs/`, never in the app's folders.
- Hooks: `map-size.mjs` keeps `CLAUDE.md` at 20 lines or fewer and each agent file at 60 or fewer. `ship-gate.mjs` blocks ship steps until the checklist is all `pass`.

## Working
- Ask back, don't guess: set `status: waiting`, write one question, stop.
- Prove, don't claim: a command and its output, a file:line, or a screenshot path.
- Small changes, in the style of the code around them. Compose existing blocks before making new ones.
- Friction: when something was hard to do or check, add one line to your Result under `Friction:`.
- Write in plain English. Short sentences.
