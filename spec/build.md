# Build

> Coordinator-maintained narrative board. TRACK, NEXT, PARKED and DROPPED are coordinator prose: keep them true in the change that moves feature state. NOW and PROVEN are generated from the feature lanes by `limen land`, `limen ticket done` and `limen board --write`; edit the tickets, not those lines.

TRACK at most three bullets. NEXT one clause per ticket. PROVEN names the last ten landed features, then one count line per month.

Status marks are prose only: 🟠 ACTIVE · 🔴 PLANNED · 🟢 PROVEN · ⚪ DROPPED. Nothing in `limen` treats them as workflow state.

## TRACK

- Public launch: share the app with families and schools, and open the repository. Blocked until the Gemini key has billing on, lower per-minute and per-day request quotas, and a budget alert (the owner, in Google AI Studio and Google Cloud).
- Launch needs #18 (abuse guard) and #20 (child privacy) first; #19, #21 and #22 before announcing. Work items live in GitHub issues since 2026-12-14.

## NOW

<!-- Generated from spec/features/active/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

## NEXT

- #18 F002 abuse guard (PLANNED): first for launch; protects the paid Gemini quota once the link is public.
- #19 F003 clear error messages (PLANNED): offline, busy and location messages in four languages; takes over #17's offline message.
- #20 F004 child privacy review (PLANNED): must land before launch; children's location goes to Google.
- #21 F005 search and sharing (PLANNED): title, description and share image for parents and teachers.
- #24 F007 drop Limen (PLANNED): before the repository goes public; move the styleguide, remove Limen hooks, commands and ticket folders.
- #22 F006 public repository (ACTIVE): scan, all-rights-reserved licence, README and AI Studio cleanup in review; left: the owner's history decision, GitHub settings and the switch.
- #17 F001 installable PWA (PLANNED): install and offline shell landed in PR #14; left: self-hosted font and real-phone checks.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->
