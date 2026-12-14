# Build

> Coordinator-maintained narrative board. TRACK, NEXT, PARKED and DROPPED are coordinator prose: keep them true in the change that moves feature state. NOW and PROVEN are generated from the feature lanes by `limen land`, `limen ticket done` and `limen board --write`; edit the tickets, not those lines.

TRACK at most three bullets. NEXT one clause per ticket. PROVEN names the last ten landed features, then one count line per month.

Status marks are prose only: 🟠 ACTIVE · 🔴 PLANNED · 🟢 PROVEN · ⚪ DROPPED. Nothing in `limen` treats them as workflow state.

## TRACK

- Public launch: share the app with families and schools, and open the repository. Blocked until the Gemini key has billing on, lower per-minute and per-day request quotas, and a budget alert (the owner, in Google AI Studio and Google Cloud).
- Launch needs F002 (abuse guard) and F004 (child privacy) first; F003, F005 and F006 before announcing.

## NOW

<!-- Generated from spec/features/active/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

## NEXT

- `F002-api-abuse-guard` (PLANNED): first for launch; protects the paid Gemini quota once the link is public.
- `F003-clear-error-messages` (PLANNED): offline, busy and location messages in four languages; takes over F001's offline message.
- `F004-child-privacy-review` (PLANNED): must land before launch; children's location goes to Google.
- `F005-search-and-sharing` (PLANNED): title, description and share image for parents and teachers.
- `F006-public-repository` (PLANNED): history scan, licence and README before the repo goes public.
- `F001-installable-pwa` (PLANNED): install and offline shell landed in PR #14; left: self-hosted font and real-phone checks.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->
