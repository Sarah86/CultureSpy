# 0002 · Cache profile, missions and search results on the device

- **Status:** accepted
- **Date:** 2026-03-29 (recorded in README; search results added 2026-08-02)
- **Decided by:** The owner

## Context
The same museum visit, or reopening the same list of nearby spots, should not trigger a new API call.

## Decision
Persist profile, missions, mission content (keyed by place and language) and the last search results in localStorage through `storage.ts`. Users can always regenerate a variant or search again.

## Consequences
Repeat visits and reloads cost zero API calls. All storage goes through `storage.ts`; stored shapes need a migration when they change.

## Revisit if
Stored data outgrows localStorage, or missions must sync across devices.
