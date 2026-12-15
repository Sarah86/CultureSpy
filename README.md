<p align="center">
  <img src="https://github.com/user-attachments/assets/db93a83a-2fd8-49e0-8db6-1c386ccb39b6" width="100%" alt="CultureSpy Cover">
</p>

# CultureSpy 🕵️

**Live:** [culture-spy.vercel.app](https://culture-spy.vercel.app)

A gamified cultural exploration app designed for children with ADHD. CultureSpy turns museum and city visits into spy missions — using the 5 senses as tools for discovery, keeping kids engaged through short, sensory-focused micro-tasks instead of passive observation.

---

## The Problem

Children with ADHD often struggle in cultural spaces like museums and galleries. Traditional formats (read the label, look at the exhibit) are passive, text-heavy, and offer no agency. The result: disengagement, frustration, and missed experiences.

## The Solution

CultureSpy reframes the visit as a covert operation. Each child becomes a secret agent with a codename. The app generates location-specific missions with 10 sensory micro-tasks (sight, sound, touch, smell, vibe) tailored to the place they're visiting — keeping attention active and curiosity rewarded.

---

## Features

- **Location-aware missions** — scan surroundings via GPS or search manually for any museum, gallery, or landmark, sorted nearest-to-farthest
- **AI-generated tasks** — each location gets a unique set of sensory micro-tasks with a hidden curiosity fact per task
- **One-task focus mode** — mission screens show a single task at a time, with a step indicator and prev/next navigation to revisit or undo a step, so kids stay on task instead of facing a full checklist at once
- **Mission regeneration** — generate a new mission variant for the same location on demand
- **Delete missions** — remove a mission (with confirmation) from the home list or from within it
- **Mission completion celebration** — a trophy/confetti screen on finishing the last task, with a shortcut to scan for a new target
- **Place details on demand** — distance, category, address, and a "View on Maps" link for both the target-selection list and the generated mission
- **Persistent state, minimal API usage** — agent profile, missions, and the last scan/search result list are all saved locally; reloading the app, revisiting a mission, or reopening the last search list costs zero extra API calls. Generated missions are cached per place + language, so picking the same target again never re-triggers the AI
- **One title for everyone** — every child is a "Secret Agent", with no rank. Age is asked at onboarding and tunes the mission content; gender sets the wording of the mission and of some greetings in Italian, French and Portuguese
- **Multilingual** — English, Italian, French, Portuguese
- **Installable, opens offline** — install it from the browser to the home screen; once visited, the app shell loads without a connection and saved missions stay readable. Scanning, searching and generating a new mission still need the network

---

## Tech Stack

| Area | Tech |
|---|---|
| Frontend | React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Backend | Vercel Serverless Functions |
| AI | Google Gemini API (`gemini-2.5-flash`) |
| Tooling | Google Maps Tool (Grounding) via Gemini |
| Build | Vite |
| Deploy | Vercel |

---

## Is this "AI Agentic"? 🤖

Yes. While many apps simply "chat" with AI, CultureSpy is **agentic** because it uses **Tool-Augmented Generation**:

1.  **Tool Use**: The AI isn't just predicting text; it is actively **using the Google Maps tool** (grounding) to "see" the real world, verify locations, and retrieve live data about museums and landmarks.
2.  **Structured Reasoning**: It takes raw geospatial data and "reasons" through it to generate a structured 10-part sensory mission based on the specific context of that location.
3.  **Contextual Agency**: It acts as a bridge between the digital world and the physical world, making decisions on what tasks are appropriate for a specific "Agent" (the child) based on their age and surroundings.

---

## Project Structure

```
CultureSpy/
├── api/                  # Vercel Serverless Functions (AI Logic)
│   ├── mission.ts        # AI mission generation
│   ├── scan.ts           # Location scanning with Google Maps tool
│   ├── search.ts         # Manual search with Google Maps tool
│   └── translate.ts      # Translates a saved mission into another language
├── App.tsx               # Main app UI and state management
├── components/           # UI Components
│   ├── MissionCard.tsx   # Mission list card
│   ├── MissionComplete.tsx # Mission-finished celebration screen
│   ├── TaskItem.tsx      # Individual sensory task (focus-mode card)
│   ├── TerminalText.tsx  # Typewriter text effect
│   └── LocationScanner.tsx # Scanning overlay UI
├── storage.ts            # Typed localStorage layer (profile, missions, search results, mission cache)
├── types.ts              # TypeScript types
├── index.tsx             # Entry point (registers the service worker in production)
└── public/               # Installable-app files, copied as-is to the site root
    ├── manifest.webmanifest # App name, colours, icons
    ├── sw.js             # Service worker: caches the app shell, never /api/
    └── icons/            # App icons
```

---

## How It Works

1. **Onboarding** — child picks language, creates a codename, and selects their age and gender (skipped on return visits — the profile is remembered)
2. **Radar** — app scans nearby cultural locations via GPS (or manual search); results are sorted nearest-to-farthest and persisted, so reopening the same list later is instant and free
3. **Target selection** — nearby locations are presented as "targets" with distance, category, address, and a maps link
4. **Mission generation** — Gemini generates a structured mission with sensory tasks specific to that location; the same place + language never re-triggers the AI
5. **Mission execution** — child completes one task at a time in focus mode (with the option to step back and revisit a task), earns XP, unlocks curiosity facts
6. **Persistence** — agent profile, mission progress, generated mission content, and the last search results are all stored locally; reloading the app never starts from scratch

---

## Running Locally

**Prerequisites:** Node.js 18+.

### Just the interface

```bash
npm install
npm run dev
```

This opens the app at the address Vite prints (usually `http://localhost:5173`). You can go through onboarding, open settings and change language. Scanning, searching and generating missions call the `api/` functions, which `npm run dev` does not run, so those show an error.

### With the AI features

The AI features need two things that are **not in this repository**:

- **Your own Gemini API key** — get one at [aistudio.google.com](https://aistudio.google.com). The key stays on the server and never reaches the browser.
- **Your own prompts** — the prompt texts that the live app uses are kept private in the deployment settings. You write your own and set them as environment variables (see the placeholders each one supports in [`.env.example`](./.env.example)).

Then:

1. Copy `.env.example` to `.env` and fill in the values. `.env` is ignored by git; never commit it.
2. Install the Vercel CLI (`npm i -g vercel`) and run:
   ```bash
   vercel dev
   ```
   This runs the Vite frontend and the serverless functions in `api/` together.

| Variable | Used by | What it is |
|---|---|---|
| `GEMINI_API_KEY` | all `api/` functions | Your Gemini API key |
| `AI_PROMPT_SCAN` | `api/scan.ts` | Prompt to find cultural places near a GPS point |
| `AI_PROMPT_SEARCH` | `api/search.ts` | Prompt to find places matching a typed search |
| `AI_PROMPT_MISSION` | `api/mission.ts` | Prompt to write a 10-task sensory mission for one place |

### Limits on the AI calls

Each call to `api/` spends Gemini quota on the owner's key, so every handler checks the request before it calls Gemini:

- **Input checks.** Wrong or missing fields, coordinates outside -90..90 / -180..180, unknown languages, over-long text or an oversized mission get a `400`.
- **Same site only.** A request whose `Origin` (or `Referer`) is not this site gets a `403`, so other sites cannot use the endpoints.
- **Per-client rate limit.** One client (IP address) may call `scan` and `search` 6 times a minute, `mission` 10 times and `translate` 30 times (a language switch translates every saved mission at once). Over that, the handler answers `429` with a `Retry-After` header. Change the numbers in `RATE_LIMITS` in [`api/_lib/guard.ts`](./api/_lib/guard.ts).

The counter in `guard.ts` lives in each running function instance, so it is a first line only. The real limits are set outside the code by the owner:

1. **Vercel WAF rate limit** (shared by all instances, no code): Vercel dashboard → the project → Firewall → Configure → New rule. If *Request Path* starts with `/api/`, then *Rate Limit*, fixed window, 60 seconds, 40 requests, key *IP*, action *Too Many Requests (429)*. Publish.
2. **Gemini request quotas** (the hard stop on spending): Google Cloud console → IAM & Admin → Quotas, filter on the Generative Language API, and lower *requests per minute* and *requests per day* for `gemini-2.5-flash`.
3. **Budget alert** (a warning only, it does not stop spending): Google Cloud console → Billing → Budgets & alerts, with alerts at 50%, 90% and 100%.

### Before a change

```bash
npx tsc --noEmit && npm run build
```

Both must pass. Outside contributions are not open yet.

---

## Design Decisions

**Why structured mindmap-style tasks instead of open-ended AI prompts?**
Tasks are designed by child development and sensory engagement specialists, not generated freely by the LLM. The AI fills the content (what to look for, curiosity facts) within a fixed structure. This gives clinical safety and predictability — important when the target audience has ADHD.

**Why cache missions and search results locally?**
The same museum visit — or reopening the same list of nearby spots — shouldn't trigger a new API call every time. Persisting profile, missions, mission content, and search results locally keeps costs near zero and makes the app feel instant on repeat visits and after a reload. Users can always regenerate a fresh mission variant, or start a new search, if they want something new.

**Why one task at a time instead of a full checklist?**
The target audience (including kids with ADHD) tends to lose focus faced with a long list. Showing a single task with a step indicator keeps attention on the current action, while prev/next navigation still allows revisiting and undoing a step.

**Why Gemini Flash over larger models?**
Speed matters for kids. Flash responds in under 2 seconds, keeps costs minimal, and the structured JSON output schema ensures reliable parsing without post-processing.

**On the prototype origin:**
The initial prototype was built in Google AI Studio for rapid iteration. The app was then extended with custom caching, mission regeneration, multilingual support, and a full UX overhaul — using AI Studio as a scaffold, not the final product.

---

## Status

Live at [culture-spy.vercel.app](https://culture-spy.vercel.app).

See [CHANGELOG.md](./CHANGELOG.md) for a dated history of what's changed.

---

## Licence

All rights reserved. The code is public so people can read it, but it is not licensed for reuse; see [LICENSE](./LICENSE). The AI prompts used by the live app are not part of this repository.
