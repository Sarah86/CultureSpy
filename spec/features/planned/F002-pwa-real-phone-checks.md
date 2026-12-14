---
opened: 2026-12-14
---

# F002 · CultureSpy is proven to install on real phones

## Outcome

A parent on a real Android phone and a real iPhone can add CultureSpy to the home screen, and it opens full screen with its own icon and name. Lighthouse confirms the production build is installable. These checks need the deployed app on a real device, so they were split out of F001 on Sarah's decision (2026-12-14).

## Scope

- Sarah runs the three checks on the Vercel deployment of the F001 work (preview first, then production).
- Any fix the checks show (manifest, icons, meta tags) is part of this ticket.

## Out of scope

- New icon artwork, store packaging, push notifications.

## Acceptance

- Chrome on Android offers "Install app" / "Add to Home screen", and the installed app opens standalone with the CultureSpy icon and name.
- Safari on iOS "Add to Home Screen" shows the right icon and opens full screen.
- Lighthouse PWA "installable" checks pass on the production build.

## Notes

- Moved from F001 acceptance (checklist line C11). Chromium's own installability check already passes in the cloud session.
