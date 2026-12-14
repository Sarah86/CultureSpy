---
opened: 2026-12-14
---

# F003 · A child sees a short, friendly message in their language when something fails

## Outcome

When scan, search, a new mission or a translation fails, the child sees one short message in the spy tone, in their own language, saying what happened and what they can still do, instead of a raw English error such as "RADAR_CRASHED · Failed to fetch". The three cases a child will meet are covered: no connection, the service is busy or out of quota, and anything else.

## Scope

- Messages for: offline (no network), busy or quota exhausted (429 from `api/`, from Gemini or from F002's rate limit), location denied, and a generic failure.
- All messages and their buttons in EN, IT, FR, PT, with feminine forms where needed, in `TRANSLATIONS` and `FEMININE_OVERRIDES`.
- `formatApiError` in `App.tsx` maps each case to a message key instead of passing `err.message` through.
- Offline: the message says saved missions still work and offers a way back to them.

## Out of scope

- Logging or reporting errors to a server.
- Retry queues or background sync.

## Acceptance

- With the network off, scan, search and new mission each show the offline message in the current language; nothing hangs and no raw error text is shown (tester, Playwright, all four languages).
- A 429 from `api/` shows the busy message with the wait time when the response gives one.
- Location denied shows a message that explains how to search by name instead.
- No user-facing English is left in IT, FR or PT (translator).
- The words come from the content writer and fit a phone screen (designer spec).

## Notes

- Takes over the offline-message part of F001 (Acceptance line 5, found not met on 2026-12-14).
- The tester's scripts from that check can be reused: offline scan, search and mission in EN and IT, location granted and denied.
