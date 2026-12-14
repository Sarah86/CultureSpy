---
opened: 2026-12-14
---

# F001 · CultureSpy installs on a phone and opens without a network

## Outcome

A parent can add CultureSpy to a phone's home screen from the browser, and it opens full screen with its own icon and name, like an app. Once opened online, the app shell loads with no network, so a child inside a museum with poor signal can still reach saved missions and finish the current one. Screens that need the AI (scan, search, new mission, translate) say clearly that they need a connection instead of failing silently.

## Scope

- A web app manifest: name, short name, icons (192, 512 and maskable), theme and background colours from the existing `@theme` palette, `display: standalone`, start URL.
- A service worker that precaches the built app shell (HTML, JS, CSS, fonts) and updates on a new deploy without trapping users on an old version.
- The JetBrains Mono font, now loaded from Google Fonts, served from the app so it works offline.
- An offline state for actions that call `api/`: a short message in all four languages (EN, IT, FR, PT), with the option to keep playing saved missions.
- Starting seam: `index.html`, `vite.config.ts`, the fetch calls in `App.tsx`, and a new `public/` folder for icons.

## Out of scope

- Caching `api/` responses in the service worker. Missions and search results are already saved by `storage.ts`; that stays the one cache.
- Push notifications, background sync, accounts.
- Store packaging (TWA for Google Play, App Store wrapper).
- New icon artwork beyond what is needed to install; a final icon can follow as its own ticket.

## Acceptance

- Chrome on Android offers "Install app" / "Add to Home screen", and the installed app opens standalone with the CultureSpy icon and name. (Moved to F002.)
- Safari on iOS "Add to Home Screen" shows the right icon and opens full screen. (Moved to F002.)
- Lighthouse PWA "installable" checks pass on the production build (`npm run build && npm run preview`). (Moved to F002.)
- With the network off after one online visit, the app opens, shows the dashboard, and a saved mission can be opened and its tasks checked.
- With the network off, scan, search and "new mission" show the offline message in the current language; nothing hangs or shows a raw error.
- After a new deploy, an installed app picks up the new version on its next open or after one reload, and never serves a broken mix of old and new files.
- No API key, prompt text or `api/` response is stored by the service worker.

## Notes

- Status 2026-12-14: PR #14 (merged 2026-12-12) delivered the manifest, icons and a hand-written service worker (`public/sw.js`). A tester check on the production build in Chromium found:
  - Met: offline open after one visit shows the dashboard and a saved mission whose tasks can be checked; a new deploy is picked up after one reload (simulated); the service worker stores no `api/` response.
  - Not met: offline scan, search and new mission show a raw English browser error ("RADAR_CRASHED · Failed to fetch"), in every language. `formatApiError` in `App.tsx` passes the raw message through, and there is no offline text in `TRANSLATIONS`.
  - Not done: JetBrains Mono still loads from Google Fonts.
  - Not testable in a cloud session: Android Chrome install, iOS Add to Home Screen, Lighthouse. Chromium's own installability check passes.
- What is left for this ticket: the offline message in EN, IT, FR, PT; the self-hosted font; the three device checks on real phones.
- Update 2026-12-14 (later): the offline message (scan, search, new mission, language switch, with timeouts) and the self-hosted font are built and checked. The three real-phone checks moved to F002 on Sarah's decision, because they need a deployed app.
- `metadata.json` (Google AI Studio) asks for camera permission that the app never uses; it is not in the manifest.
