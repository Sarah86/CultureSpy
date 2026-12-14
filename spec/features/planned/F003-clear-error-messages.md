---
opened: 2026-12-14
---

# F003 · A child sees a short, friendly message in their language when something fails

## Outcome

When scan, search, a new mission or a translation fails, the child sees one short message in the spy tone, in their own language, saying what happened and what they can still do. Today only the quota case does this; offline and other failures show a raw English error such as "RADAR_CRASHED · Failed to fetch".

## Scope

- What exists today (keep it working): `formatApiError` in `App.tsx` already turns a 429, `RESOURCE_EXHAUSTED` or quota error into the translated `apiError` message with the retry seconds, in all four languages. Its wording, "FREE_UPLINK_LIMIT", assumes the free tier and should be reworded once the key is paid.
- What changes: any other error short enough is shown raw (`return errorMsg.length > 100 ? t.apiError : errorMsg`), and a long one falls back to the quota message even when it is not a quota problem. Add messages for offline (no network), location denied, and a generic failure, and map each case to its own key.
- F002's rate-limit 429 uses the same busy message.
- All messages and their buttons in EN, IT, FR, PT, with feminine forms where needed, in `TRANSLATIONS` and `FEMININE_OVERRIDES`.
- Offline: the message says saved missions still work and offers a way back to them.

## Out of scope

- Logging or reporting errors to a server.
- Retry queues or background sync.

## Acceptance

- With the network off, scan, search and new mission each show the offline message in the current language; nothing hangs and no raw error text is shown (tester, Playwright, all four languages).
- A 429 from `api/` still shows the busy message with the wait time (no regression), now worded without "FREE".
- A non-quota server error never shows the quota message and never shows raw text.
- Location denied shows a message that explains how to search by name instead.
- No user-facing English is left in IT, FR or PT (translator).
- The words come from the content writer and fit a phone screen (designer spec).

## Notes

- Takes over the offline-message part of F001 (Acceptance line 5, found not met on 2026-12-14).
- The tester's scripts from that check can be reused: offline scan, search and mission in EN and IT, location granted and denied.
