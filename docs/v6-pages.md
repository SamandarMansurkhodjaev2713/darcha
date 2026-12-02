# V6 internal pages

24 October 2026. The existing multilingual source descriptions and route structure
are retained. This pass responds to the user's V5 desktop and mobile review.

## Changes

- The kitchen lead uses connected prose instead of three detached ingredient labels.
- The approved home-cooking scene remains. Today's food is now a complete olive
  information panel with the no-fixed-menu fact and a prominent call action.
- Zimmer's name and explanation share one grid cell next to the photograph; copy
  no longer waits for an entire image-height grid row.
- Programme navigation sits immediately below the title. Current posters align;
  archive entries form compact date-led rows, with actual poster thumbnails only.
- Every programme card has a visible action label; discovering it does not require
  hovering. Mobile current posters share the same grid edge.
- About has additional concise context on Fatima and the use of the house's rooms.
  Facts are derived from the retained official About page and previously verified
  interview; no new opening hours, menu items or promises were introduced.
- Photo attribution rows and interview-source actions were removed from the public
  interface. Provenance remains in source documentation. The user-approved
  original-publication actions and practical official event links remain.
- Contact address now has an explicit localized Address / Адрес / Manzil label.
- Stable `data-section-key` values support language changes at the same reading
  position across Russian, Uzbek Latin and English.

## Review passes

1. Content: reviewed all new paragraphs against stored source context, checked
   translations and removed visitor-facing photo-credit output.
2. Semantics: kept one page H1; event dates and actions remain visible; all
   `data-section-key` values are language-independent and article keys use slugs.
3. Desktop structure: removed intentional poster offsets, detached programme nav,
   Zimmer's second-row copy and the obsolete ingredients strip.
4. Mobile structure: one-column kitchen, full-width Today action, aligned posters,
   compact archive thumbnails, explicit address label. Verified in Chrome frames
   at 390 and 320 CSS pixels; the 320 frame has a 305px content width with the
   visible browser scrollbar, which also exercises a narrower text column.
5. Integration: all 48 internal templates rendered in memory across three
   languages, with one H1, unique semantic keys and no photographer/source-credit
   output. Python syntax, CSS brace balance and diff whitespace checks passed.
   The integrated build passed the parent's 51-page static checks. Browser
   navigation, anchor positions and translated layouts were then inspected.

## Browser evidence

Managed preview: `http://terminal.local:4173/`. Reviewed with the supported CUA
browser, using a separate tab and a temporary same-origin responsive harness.
The harness is QA-only and must be removed from the deployment package.

### Issues found and corrected in the rendered site

- Zimmer still had a large line-box gap caused by a `br` before its smaller
  ICHKARI line. The smaller line is now a block span; no redundant break remains.
  The final desktop layout places the description 34px below the title group,
  and the image sits in the same grid row.
- Programme anchors originally combined the global scroll padding with a second
  section scroll margin, landing the archive about 227px below the viewport top.
  Internal sections now use zero scroll margin. Actual clicks after the rebuild
  placed the archive at 111.6px on desktop and 97.7px in the 390px frame, below
  the fixed navigation without the former empty band.

### Final observations

- Kitchen: the connected opening copy, approved home-cooking section, dark Today
  panel and Zimmer flow were inspected on desktop. Today is visually prominent,
  with the no-fixed-menu explanation and an immediately visible contact action.
  Russian at 390px and Uzbek/English at 320px had no document or text overflow.
  The longer Uzbek contact label wraps inside its button without clipping.
- Programme: current posters align and controls remain directly below the page
  introduction. Archive rows have dates, titles and visible actions; only events
  with actual poster assets display a thumbnail. Russian at 390px and
  Uzbek/English at 320px retained a coherent grid and no horizontal overflow.
- About: the founder context, supporting copy and portrait read in order on the
  narrow layout. All three languages were checked for heading, paragraph and
  link overflow; none was found.
- Event detail: the ticket action is visible before the poster. At 390px its
  rendered height was 58px; at 320px the longer Uzbek label wraps cleanly. The
  date/venue definition list is legible in all three languages. The ticket href
  remains the existing partner destination; no purchase was initiated.
- Contacts: address labels and addresses are distinct. Route, call and Instagram
  appear as clear equal-priority rows, each 80px tall at 320px. Destinations were
  inspected without initiating a call or message. All three language layouts
  fit their available widths.
- Shared final invitation: the integrated dark section explicitly labels the
  full address and presents route/call/Instagram actions. Desktop and 320px
  layouts were inspected; the address no longer acts as the page's giant title.
- Publication: the long Russian press-release title fits at 320px, followed by a
  readable introduction and the actual institutional image. The approved
  original-publication action remains in the article.
- Browser logs filtered to the preview origin returned no application errors.

Screenshots are stored outside the repository at
`/workspace/scratch/3e884127f4e9/v6-qa-pages/`, including
`kitchen-today-desktop.jpg`, `archive-desktop.jpg`, `archive-390.jpg`,
`today-uz-320.jpg`, `about-390.jpg`, `event-390.jpg`, `event-uz-320.jpg`,
`contacts-uz-320.jpg`, `visit-desktop.jpg` and `article-320.jpg`.

This evidence covers responsive Chrome rendering, not physical iPhone/Safari
performance or a measured performance score. Image-retouch quality and the
menu/language/room-gallery interactions are reviewed by their owning agents;
these internal-page screenshots may precede the final retouched asset rebuild.
