# Darcha V9 — QA evidence and limits

25 October 2026. This report records source review, automated checks and observed
Chrome browser behaviour for the V9 implementation. It does not certify a
physical mobile device, a performance score or an award outcome.

**Candidate status:** final build and structural checks passed after the last
application change. The observations below concern the local release candidate;
the native Site version and deployment history record publication separately.

## Scope and evidence

The product has 51 routes: eight base pages, seven events and two publications
per language, in Russian, Uzbek Latin and English. Generated 404 files are
additional files, not additional product routes.

The layout matrix was read from the task-workspace file
`v9-layout-audit.json`. It contains 306 results: every product route at
six responsive widths. The report retains the original findings; fixes made
after the matrix are described separately rather than relabelled as a second
complete matrix run.

| Responsive width | Routes sampled | Viewport height |
| --- | ---: | ---: |
| 320px | 51 | 760px |
| 390px | 51 | 760px |
| 768px | 51 | 900px |
| 1024px | 51 | 900px |
| 1440px | 51 | 900px |
| 1920px | 51 | 900px |
| **Total** | **306** | |

The matrix recorded:

- **0 document horizontal overflows.**
- **0 broken images among images loaded at sampling time.** This does not imply
  that every offscreen lazy image was downloaded by every matrix frame.
- **Exactly one H1 in all 306 results.**
- 21 result records with a text-width flag: 18 intentional screen-reader status
  elements and three real tablet action-layout findings, detailed below.

## Pass 1 — identity and content

Source review followed the approved ten design/content decisions and fifteen
motion scenarios in `v9-implementation.md`.

- Darcha is the primary café name in navigation and the closing composition;
  ICHKARI remains the institution affiliation.
- Existing real photographs, published event posters, the ICHKARI film and
  supported text are used. No interview, quote, food availability, price,
  opening-hour promise or object provenance was invented to fill a layout.
- The kitchen gives a concrete call action for changing dishes. The contacts
  page identifies the address and exposes real map, telephone and Instagram
  destinations.
- The painted-wood detail is a bounded crop of the same photograph shown beside
  it, rather than an invented object detail.
- A repeated paragraph in the press-release composition was removed during the
  final content review.
- M9, real short shadow footage, and M10, a real kitchen film, remain absent
  because suitable material was not supplied. They were not replaced with
  synthetic footage or visitor-facing placeholders.

## Pass 2 — composition and readability

Manual desktop reading covered About, kitchen, programme, an event detail,
journal, press release, opening article and contacts. The review examined
headings, body measure, factual labels, image proportions, dates and actions.

Manual mobile inspection covered About, kitchen, programme, contacts, press
release and an event detail. The
390×760 homepage was inspected through hero, intro, kitchen, name story, rooms,
object cabinet, posters, visit invitation and footer. Mobile programme filters
and the ticket action were also inspected in their actual rendered layout.

Observed behaviour and corrections:

- Hero keeps its approved composition. The mobile hero header is transparent;
  the hero image's transform matrix remained the identity before and after the
  inspected scroll movement. No scroll-linked hero zoom was observed in that check.
- In the desktop press release, the real companion photograph changes with the
  relevant chapter. Mobile photographs remain inline with their sections.
- The museum composition has no extra pinned scrolling interval; its real detail
  opens within the content flow.
- The tablet final-action layout was corrected after the matrix, as recorded in
  Pass 4. This was a real fit correction, not a dismissed automated flag.

## Pass 3 — interaction

The following interactions were exercised in the browser:

| Interaction | Observed result |
| --- | --- |
| Native page → event transition | The real poster continued into the event; the root transition surface remained opaque (`opacity: 1`). |
| Language change in rooms | The semantic section, selected room and selected photograph were retained, including a 2/2 photograph state. |
| Language change in programme | The archive selection remained selected. |
| Mobile painted-wood detail, RU → EN | The open detail remained open after the language change. |
| ICHKARI film in view | The H.264 fallback played at 1920×1080, readyState 4, with no media error. The HEVC original remains available as the first source for compatible browsers. |
| Desktop room hover | Temporary preview changed the room photograph. |
| Room click and pointer leave | Click pinned the selection; leaving the selector restored the pinned room. |
| Room image arrows | Advanced through the actual photographs in that room. |
| Expanded image viewer | Keyboard arrows worked; Escape closed the viewer and returned focus. |
| Mobile menu at 320×620 | All menu choices were visible and available. |
| Copy address on the local HTTP origin | Clipboard access was denied; the explicit manual-copy fallback appeared with the address. Successful clipboard writing was not established by this local check. |

Source-level interaction review also found and corrected three concrete cases:

1. An event expiring after the build was appended to the end of the archive.
   Cards now carry `data-event-date`, and the runtime re-sorts the archive from
   newer dates to older dates.
2. An expired ticket action could disappear while its confirmation note remained.
   The note now carries the same expiry attribute and is hidden with the action.
3. A rejected article-image decode could leave the same chapter permanently
   marked as requested. The rejection path now permits retry while keeping the
   displayed photograph until the replacement is ready.

The filter buttons, section IDs, counts, pressed states and live status match
between generator and controller. Without JavaScript, both programme sections
and ordinary section links remain available. The article desktop threshold is
1001px in both CSS and JavaScript; below it the inline photographs remain visible.

## Pass 4 — responsive layouts

All 51 routes participated in the six-width matrix. This is automated geometry
coverage; it is not equivalent to manually judging every screenshot.

### Intentional matrix flags

Eighteen flags belong to the `.sr-only` programme status paragraph: three
languages at six widths. The element is intentionally 1px wide and clipped so
that its event count is available to assistive technology without being displayed.
These are not visible-text truncations.

### Real matrix finding and retest

The three homepages at 768px had final-invitation buttons with content wider than
the button box. The original measurements included:

- Russian call action: 119px box, 138px content.
- Uzbek call action: 119px box, 134px content.
- Instagram action: 119px box, 132px content in the affected locales.

The wrapping action layout received a 160px flex basis. The root reviewer then
manually rechecked Russian, Uzbek and English at **768px and 1024px**. Every
inspected final action had `scrollWidth === clientWidth` after the correction.
This targeted six-case retest follows the original matrix; the JSON is retained
as evidence of the issue that was found.

The 320×620 menu check supplements the matrix's taller 320×760 frame. The
390×760 full homepage pass supplements the numerical overflow check with actual
reading and interaction observations.

## Pass 5 — loading and navigation lifecycle

Concrete reliability findings were corrected before release:

| Finding | Correction and evidence |
| --- | --- |
| Two delivery images had zero bytes | `house-entrance-md.webp` and `library-room-md.webp` were regenerated before the matrix. Their delivered sizes are 309,992 and 340,500 bytes; both retain 1200×800 dimensions. The matrix recorded no broken loaded images. |
| Gallery immediate restoration could retain `aria-busy` | The immediate restoration path now clears the busy state. |
| Unsupported-native fallback could clip content after it was painted | The late fallback no longer hides already painted text; readiness and replay are covered by durable regression tests. |
| A stale transition completion could clear a newer transition | Generation-aware cleanup is covered by the interrupted-callback regression case. |
| Local clipboard denial | An explicit manual-copy fallback is shown instead of a false copied confirmation. |

The navigation regression suite was run against the actual production
`app.js` and `transition-init.js` inside a deterministic simulated DOM:

    node scripts/test-navigation.cjs

**Result: 18 tests passed, 0 failed.** The cases cover native internal links,
modifier clicks, external/hash/file links, closing the current menu route,
language state, storage failures, unsupported `pageswap`, invalid/stale receipts,
reduced motion, scoped fallback, duplicate replay, interrupted cleanup, late
fallback visibility and readiness timing.

These tests exercise application logic. They do not render CSS, emulate a real
network or create genuine browser View Transition snapshots; the separate
browser observations above cover selected visual cases.

The captured browser console output contained unrelated `chrome-extension`
metadata warnings/errors. No application error was captured in the reviewed
runs. This is an observation about the captured runs, not proof that every
possible execution path is error-free.

## Reproduction and release checks

Commands for the final candidate:

    python3 build.py
    python3 scripts/check.py
    node --check public/app.js
    node --check public/transition-init.js
    node --check public/v5-scenes.js
    node scripts/test-navigation.cjs
    python3 -m http.server 8000 --directory dist

After the final application change, the clean build produced 51 pages in three
languages. `scripts/check.py` checked 51 pages and 74 assets with zero errors;
JavaScript/Python syntax checks, all 18 navigation regressions and
`git diff --check` passed. The temporary `_qa` directory was removed, generated
HTML was rebuilt, and a scan confirmed no QA wrapper or probe remained in the
production HTML, JavaScript or CSS.

## Remaining limits

- All recorded viewport dimensions are Chrome responsive frames or iframes.
  Physical iPhone/Safari and Android testing has not been established by these
  observations.
- There is no Lighthouse report, measured frame-rate guarantee, or mobile
  performance certification in this evidence.
- The structural and layout matrix cannot judge all optical typography details,
  every real connection speed, or every browser's native transition support.
- Clipboard success needs verification on the actual secure deployment; the
  local denial and manual-copy fallback were verified.
- Shadow footage and a kitchen film remain dependent on authentic source material.
- The native Site version/deployment result is the publication record; this
  document describes the verified candidate rather than claiming a deployment
  before it happens.
