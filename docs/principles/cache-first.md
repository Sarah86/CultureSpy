# Read the device cache before any AI call; the same place and language never calls the AI twice

**Reason:** cost stays near zero on repeat use and the app feels instant for a child; a new variant or search is always the user's choice.

**Looks like:** `storage.getMissionCache` keyed by place and language before `fetch('/api/mission')`; the last search results restored on load.

**Checked by:** reviewer; tester (reload and revisit cost zero API calls).

Related: [0002](../decisions/0002-cache-missions-locally.md)
