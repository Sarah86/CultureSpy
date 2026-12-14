# The child's data stays on the device

**Reason:** the users are children; no accounts and no server-side profile means nothing about them can leak from a server.

**Looks like:** profile and missions only in localStorage via `storage.ts`; `api/` handlers keep no state; a service worker never caches `api/` responses.

**Checked by:** privacy-reviewer; reviewer.

Related: `spec/vision.md`
