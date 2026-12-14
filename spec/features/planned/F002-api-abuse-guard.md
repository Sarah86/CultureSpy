---
opened: 2026-12-14
---

# F002 · Strangers cannot burn the Gemini quota through api/

## Outcome

Once CultureSpy is shared publicly, anyone can call `api/scan`, `api/search`, `api/mission` and `api/translate` directly, and each call spends Gemini quota on the owner's key, which will be paid once billing is on. After this ticket, each endpoint accepts only well-formed requests of a sensible size, a single client is limited to a few calls a minute, and a runaway caller is stopped before the monthly budget is spent. A child using the app normally never hits a limit.

## Scope

- Input checks in each handler: types, ranges (latitude -90..90, longitude -180..180, so 0 is valid), allowed languages, string lengths, and the size of the mission and translate payloads.
- A per-client rate limit on every `api/` handler, with a clear 429 response the client can show (message text comes from F003).
- Only accept requests for this site: same-origin check on `Origin`/`Referer`, so other sites cannot embed the endpoints.
- A short note in the README on how the limits work and where to change them.
- A spending limit on the Gemini key, set by the owner; this ticket lists the steps. A Google Cloud budget only sends alerts and does not stop spending, so the real limit is a request quota lowered in Google Cloud (Gemini API quotas per minute and per day) plus the rate limit in this ticket; the budget alert warns the owner early.

## Out of scope

- Accounts or logins. The child's data stays on the device (`spec/vision.md`).
- Captcha or bot challenges shown to children.
- Changing the AI prompts or models.

## Acceptance

- A request with missing or out-of-range input gets a 400 and never calls Gemini (checked by tester against each handler).
- `lat: 0` or `lng: 0` is accepted as a real coordinate.
- More than the agreed number of calls per minute from one client gets 429 without calling Gemini; normal use (one scan, a few missions) never does.
- A request from another origin is refused.
- No secret, prompt or limit setting is exposed to the browser.

## Notes

- Decide in the ticket where the counter lives. Vercel functions keep no memory between calls, so a real limit needs a shared store (for example Vercel KV / Upstash Redis) or Vercel's WAF rate-limit rules. The second needs no code and no new dependency; check whether the current Vercel plan offers it.
- Today's production logs show 429 "RESOURCE_EXHAUSTED" from Gemini on `api/scan` (2026-11-27 to 2026-12-14): the key is out of quota. The owner fixes that in Google AI Studio and Google Cloud (billing on, lower per-minute and per-day request quotas, and a budget alert); this ticket protects the paid quota after that.
