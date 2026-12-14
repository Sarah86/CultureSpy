---
opened: 2026-12-14
---

# F005 · A shared CultureSpy link looks inviting and a parent can find the app

## Outcome

When a parent or teacher shares culture-spy.vercel.app in a chat or on social media, the preview shows a clear title, a one-line description and an image. Search engines index a page that says what CultureSpy is, in the four languages, instead of the internal name "CultureSpy | Hero Ops".

## Scope

- `index.html` head: title, meta description, `lang`, canonical URL, Open Graph and Twitter card tags, theme colour.
- A share image (1200×630) in the app's style.
- `robots.txt` and a minimal sitemap.
- Language: decide how the four languages are offered to search engines for a single-page app (one page with a description per language, or `hreflang` alternates).

## Out of scope

- A separate marketing site or blog.
- Paid promotion.

## Acceptance

- The SEO reviewer's checks pass: title and description present and clear to a parent; Open Graph and Twitter tags complete; share image loads.
- Lighthouse SEO score on the production build is 90 or more (command and output in the checklist).
- Manifest name and the page title agree.
- A preview of the link in a chat app (or an Open Graph debugger) shows the title, description and image.

## Notes

- The words come from the content writer and the translator; the image from the designer.
