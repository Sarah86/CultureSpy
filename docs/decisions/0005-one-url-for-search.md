# 0005 · One URL for search in four languages

- **Status:** accepted
- **Date:** 2026-12-15
- **Decided by:** The product owner, for issue #21 (F005)

## Context
The app speaks English, Italian, French and Portuguese, but has one URL (https://culture-spy.vercel.app/): the language comes from the saved profile, not the address. `hreflang` needs one URL per language; pointing every alternate at the same URL is invalid and ignored. Adding `/it`, `/fr` and `/pt` pages would change app behaviour and fix URLs that search engines keep, a one-way door. Chat apps and social sites do not show SVG link previews.

## Decision
Keep one URL with no `hreflang`. The head (`lang="en"`, title, meta description, Open Graph, Twitter) is in English and names the four languages. The description in EN, IT, FR and PT goes in one JSON-LD `WebApplication` block (`description` with `@language` values, `inLanguage` ["en","it","fr","pt-BR"]), plus `og:locale` en_GB with alternates it_IT, fr_FR and pt_BR.

The share image is one image with English words: a 1200×630 PNG at `public/share-image.png`, rendered from an SVG source (`scripts/share-image/`) with the Chromium already on the machine, so no new dependency.

## Consequences
Search results show the English title and description in every country. The share image matches the one URL. Changing the image means editing the SVG and running `scripts/share-image/render.sh`.

## Revisit if
The owner wants Italian, French or Portuguese search results; then per-language URLs are their own story.
