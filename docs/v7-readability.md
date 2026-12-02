# V7 readability refinement

25 October 2026. Scope: existing internal-page typography and practical controls.
Content, image selection, route structure and the approved editorial layouts remain.

## Code changes

- Display headings now use 1.05 leading instead of .99, with balanced wrapping.
  Existing deliberate line breaks and page-specific size limits remain.
- Photo captions use 13px text and 1.55 leading. Article dates/categories, archive
  metadata, ticket notes and founder role no longer drop to 11px on phones.
- Event details, section labels and contact subheadings are slightly larger where
  they carry practical information. Main body text was already 16–20px on narrow
  screens and has not been globally inflated.
- The archive publication note occupies its own full-width line on phones rather
  than sharing a narrow row with its label at 11px.
- Secondary phone/email/map links on Contacts have a minimum 44px hit area.
  Article reading labels also retain at least 44px height within their card link.

## Static review

The existing solid-background palette did not need recoloring: calculated contrast
is 5.45:1 for muted text on paper, 4.80:1 for muted text on archive paper and 6.47:1
for clay on paper. These calculations concern the stated CSS color pairs, not an
automated accessibility certification of all rendered states.

Only public/v5-pages.css changed. No copy was rewritten and no template structure
was changed. Whitespace/diff validation and CSS brace checks passed.

## Integrated browser checks

Checked the integrated V7 preview through CUA in Chromium. The core layout matrix
covered **44 distinct route/language/viewport cases**:

| Viewport | Languages | Routes | Cases |
| --- | --- | --- | --- |
| 320px | RU, UZ, EN | About, Kitchen, Space, Programme, Chor Minor event, Silk Road event, Journal, Press release, Opening article, Contacts | 30 |
| 768px | UZ | Contacts, Silk Road event, Programme, Journal, Kitchen, Space, Press release | 7 |
| 1024px | EN | Contacts, Silk Road event, Programme, Journal, Kitchen, Space, Press release | 7 |

All 44 cases had matching document content width and scroll width. The rendered
headings, body paragraphs, links and event facts in these cases had no horizontal
content overflow. The responsive iframe uses Chromium's 15px vertical scrollbar:
320/768/1024px media viewports provided 305/753/1009px of document layout width.
This therefore includes a narrower content-width stress case than an overlay-
scrollbar mobile browser, but is not physical-device emulation.

Focused visual checks confirmed:

- The long Russian press-release heading at 320px fits in five lines without
  clipping or colliding with its metadata and introductory paragraph.
- The 390px Russian programme archive has clear date, event type, title and
  action hierarchy. Its actual Archive link lands with the section heading
  visible below the fixed header.
- At 390px, the English Kitchen title fits its deliberate two-line composition.
  The dark "What's cooking today?" panel keeps the changing-menu explanation and
  contact action readable and prominent.
- At 768px, Russian and Uzbek Contacts retain three usable, readable actions.
  All four secondary phone/email/map links measure 44px high.
- The long Uzbek Silk Road event heading at 768px fits in three lines beside its
  image, with legible date/location rows.
- The English Journal at 1024px retains its two-column editorial composition,
  readable metadata and an obvious reading action.

These checks did not require further grid or color changes. They support keeping
the approved compositions instead of rebuilding them.

## Evidence

Saved browser screenshots (copied beside this document):

- `v7-article-ru-320-readability.jpg`
- `v7-archive-ru-390-readability.jpg`
- `v7-kitchen-en-390-readability.jpg`
- `v7-journal-en-1024-readability.jpg`

An additional Uzbek event screenshot was used during the review; the four representative captures above are included in the source archive.

## Limits

This is a targeted CSS, geometry and visual readability review. It is not a claim
that every scroll position or all 51 routes were visually inspected on a physical
iPhone, Android device or Safari. Shared room interactions, menu, language state
and page transitions were assigned to the parent integration checks. No external
phone, map or social actions were submitted during this review.

One screenshot/AX capture timeout occurred during concurrent multi-agent browser
work after the geometry matrix. Reloading the QA harness restored it; all final
visual captures completed. Browser console inspection exposed extension metadata
warnings, not evidence of a site-origin error. No site defect was inferred from
that browser tooling timeout.
