# Only api/ reads secrets and prompts; nothing secret reaches the browser

**Reason:** client code is public; a key or prompt there can be copied and abused.

**Looks like:** `GEMINI_API_KEY` and `AI_PROMPT_*` read only in `api/*.ts`; `.env` git-ignored; agents never open `.env*`.

**Checked by:** ship gate (scans outgoing text for keys); reviewer.

Related: `.agents/limen/styleguide.md`
