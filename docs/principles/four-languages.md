# Every user-facing string ships in English, Italian, French and Portuguese

**Reason:** families use the app in all four languages; one missing string breaks the experience for a child who cannot read English.

**Looks like:** every key in `TRANSLATIONS` for EN, IT, FR, PT, with feminine forms in `FEMININE_OVERRIDES` where needed; no inline strings in JSX.

**Checked by:** translator; reviewer.

Related: `.agents/limen/styleguide.md`
