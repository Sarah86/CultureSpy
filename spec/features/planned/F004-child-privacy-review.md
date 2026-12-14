---
opened: 2026-12-14
---

# F004 · Parents can see what CultureSpy does with a child's data before it goes public

## Outcome

Before the public launch, a privacy review lists every piece of data about the child that the app collects, stores or sends, and to whom. Anything that is not needed is removed. A short privacy notice, written for parents in all four languages, is reachable from the app, and the points that need a lawyer or the owner's decision are listed rather than guessed.

## Scope

- Privacy-reviewer audit of the current app: GPS position (sent to `api/scan` and to Google through Gemini with Maps grounding), codename, age, gender, language, missions in localStorage, Vercel Analytics, Google Fonts requests, the service worker cache, Vercel logs (the `DEBUG` logging in `api/` handlers may record coordinates).
- Remove or reduce what is not needed (for example coordinate precision or debug logs).
- A privacy notice page or screen for parents, in EN, IT, FR, PT, with `[placeholder]` marks for anything legal that the owner must confirm.
- A way for a parent to delete all saved data on the device.

## Out of scope

- Legal advice or final legal wording.
- Cookie banners for features the app does not have.

## Acceptance

- The privacy reviewer's report names each data flow with file:line and a severity (block, fix soon, note); no "block" item is left open.
- The notice is reachable in two taps or fewer from the home screen, in all four languages.
- "Delete my data" clears profile, missions and search results, checked by a separate read of localStorage.
- Production function logs contain no coordinates or codenames after a scan and a mission (checked in Vercel runtime logs).

## Notes

- Users are children, and the app is used in Italy and other EU countries, so GDPR and the age of digital consent apply. The owner decides, with advice if needed, whether parental consent is required before location is used.
- Vision: "The child's data stays on the device. No accounts, no server-side profile."
