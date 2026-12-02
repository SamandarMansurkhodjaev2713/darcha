# V5 internal pages

## Template integration

`v5_pages.py` exports `about`, `kitchen`, `space`, `events`, `blog`, `contacts`,
`newsletter`, `event_detail`, and `article`. Every function receives the existing
localized dictionary plus an injected helper dictionary. `public/v5-pages.css`
is deliberately scoped with `vp-` classes; the home hero and introduction are
not styled here.

The kitchen now uses the documentary photographs of a cook, courtyard guests,
seasonal fruit and the veranda. Museum table photographs are not presented as
actual café dishes. About begins with the founder, then the name and house.
The programme separates real posters and text-only archive entries. No fake
poster is manufactured for a lecture with only a contextual photograph.

The old newsletter URL remains functional, linking to publications and Instagram;
there is no promised subscription service. Event ticket actions precede the
long description and photograph on narrow screens. Contacts have equally sized
route, telephone and Instagram actions.

## Five focused reviews before handoff

1. **Content and provenance:** kept the existing event descriptions, dates,
   people, source links and article paragraphs. New concise facts come from
   the founder's Gazeta interview (20 October 2026) and the Anhor account of
   retained house details (6 October 2026). Actual menu, prices and café hours
   are not invented. Gazeta photographs retain source credits.
2. **Distinct page composition:** replaced the repeated large italic heading /
   image / visit strip pattern with the founder portrait and doorway, working
   kitchen and seasonal image, poster wall and archive, magazine masthead,
   reading scenes, and actual entrance with practical contact actions.
3. **Type and layout:** removed italic styling from preserved display titles;
   Podkova carries large titles while Golos carries reading copy. Removed an
   excessive negative margin that could have put the doorway photograph over
   the word `darcha`, and removed a fruit-photo overlap near another caption.
4. **Mobile and interaction order:** each internal layout becomes an intentional
   vertical sequence, with smaller archive posters and visible link affordances.
   Event actions are ahead of long content; room selection is delegated to the
   shared root component. Reduced-motion rules remove decorative motion.
5. **Markup and integration:** generated 48 internal-page variants in a standalone
   stub harness across RU/UZ/EN. Every variant had exactly one H1 and no duplicate
   IDs. `python3 -m py_compile v5_pages.py` passed. Programme containers expose
   `data-v5-event-group="current"` and `"archive"` for client-side expiry moves.

These are source/markup reviews. Final browser layout and interaction verification
belongs to the integrated site; this file does not claim a physical-phone test.

## References

- https://www.gazeta.uz/ru/2026/10/20/ichkari/
- https://anhor.uz/ru/kul-tura/ichkari-tashkent-suzane-kinematograf
- https://ichkari.com/press-release
- Existing official event and article URLs in `content.json`.


## Integrated browser review

The integrated managed preview was inspected in Chromium at desktop width 1363
(client width 1348), in a 390 × 844 same-origin responsive iframe (client width
375), and in a 320 × 640 iframe (client width 305). This is responsive browser
QA, not a physical iPhone/Safari performance claim.

- Desktop: About, Kitchen, Space, Programme, a concert event, Journal, a press
  release and Contacts were visually inspected. Captures are in the workspace
  `v5-qa-pages/` directory.
- Mobile: About, Kitchen, Space, Programme, concert ticket information, Journal,
  a press release and Contacts were inspected. No observed document overflow
  (client width equalled scroll width). RU/UZ/EN long article headings and UZ/EN
  kitchen headings also fit at 320 px.
- Room selection changed the visible panel and native gallery opened the library
  image (4 of 11). The mobile Textiles room selection worked.
- Concert ticket action was fully visible at y=548–606 in the 390 px frame.
- Moved the three contact actions before the entrance image after inspecting the
  initial version. They now occupy y=353–595 on the 390 px frame.
- Article window reveal: observed progress 0 → 0.5272 → 1, with the image's
  horizontal mask at 9.456% at the intermediate point. The body text was stable
  and readable after the image settled. Opening-programme sheet was inspected
  at progress 0.9142, leaving only 3.26 px of its entrance offset.
- The browser log contained extension metadata errors with chrome-extension
  URLs; these were not errors from the site application.

Temporary QA harness: `dist/_qa/pages-mobile.html`; remove the `_qa` directory
before packaging, together with the other agents' preview harnesses.
