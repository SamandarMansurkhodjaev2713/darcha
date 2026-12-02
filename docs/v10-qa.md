# Darcha V10 — motion corrections, QA evidence and limits

25 October 2026. V10 addresses the report that language changes, page navigation
and section entrances were missing or too weak to notice. It retains the V9
content, media, static architecture and approved compositions.

**Candidate status:** implementation, the 32 navigation regressions, structural
checks, the 306-case responsive matrix and the final targeted header check are
complete. Final packaging and publication are recorded separately below.

## Scope

The product contains 51 routes, with 17 routes in each of Russian, Uzbek Latin
and English. The structural check includes 74 assets. Localized 404 documents
are additional files, not additional product routes.

V10 changes navigation lifecycle code and motion parameters. It does not add
new sections, invented content, replacement imagery, a runtime framework or an
animation library. Historical content and layout evidence remains in
`v9-implementation.md` and `v9-qa.md`.

## What changed

### Page navigation

An enhanced ordinary internal click gives an immediate local response: a thin
clay-coloured rule and a small movement of the selected link. The departure
lasts 185 ms before normal document navigation. The real navigation timer is
installed before optional animation calls, so a visual failure cannot strand
the link. A link with a loaded photograph can also receive a bounded crop.

Supported native cross-document View Transitions animate selected page elements,
including a matching real photograph where one is available. The page background
remains opaque; there is no full-page translucent curtain. A page's entering
title uses 550 ms on desktop and 450 ms on mobile. The native photograph reveal
uses 520 ms; its group geometry uses 540 ms on desktop and 460 ms on mobile.

If the native transition is missing or skipped, Web Animations API supplies the
content entrance: heading lines use 570 ms, ordinary introductory text 505 ms,
and one suitable already-loaded photograph 610 ms with a 70 ms start offset.
The photograph selection excludes the homepage hero. Text does not wait for
an undecoded image. These are configured animation durations, not measured
network latency or a promise about total page load time.

### Language changes

The selected language receives a 210 ms departure response. On the destination,
the actual text is animated after restoring the semantic reading position.
Native document snapshots are skipped on both departure and arrival for this
specific navigation kind. This avoids the root-snapshot mismatch reproduced
during QA, while retaining a visible language animation.

Heading lines enter over 480 ms, and other selected visible copy over 430 ms.
Short start offsets create a sequence rather than moving every block at once.
The real photographs stay in their selected state. Translated navigation and
back-to-top links in the footer are eligible language groups; constant contact
details are not animated as translated copy.

The existing state receipt retains the semantic section, selected room and
photograph, expanded object detail, article chapter and programme filter.
Restoring the scroll position triggers an immediate full scene-progress
calculation. The temporary `data-reading-restoring` attribute suppresses colour
transitions on the header while its restored surface is selected.

### Scroll entrances

The kitchen and house photographs reveal inside their own bounded regions.
The kitchen heading moves only 16 px on desktop and 12 px on mobile, preserving
its gap to the photo during the entrance. Room entrances use distinct mobile
parameters, so the stronger desktop setting is not silently overwritten by
the former nearly-static mobile rule.

Ordinary text remains visible during its movement. Heading lines, photographs,
room panels and posters have separate bounded entrances. Previously revealed
elements are not hidden again when returning up the page. The existing native
scroll model and stationary mobile hero remain in place.

## Defects found and corrected

| Finding | Correction |
| --- | --- |
| The previous fallback moved copy only 7 px over 190–260 ms, making the arrival hard to notice. | Visible whole-line entrances, readable copy movement and bounded photo reveals replace that fallback. |
| An early native `pagereveal` could run before application readiness, losing the local entrance. | A pending fallback is retried at content readiness. A completed native arrival is not replayed through `pageshow`. |
| The intermediate text treatment could show cropped fragments of a large text block. | Headings animate their whole individual lines; ordinary copy is moved without a block-wide clipping mask. |
| Delayed elements could first paint in their final position and jump back to the animation's start. | Local delayed entrances use `fill: 'backwards'`. |
| A pending departure could remain after pagehide or a bfcache return. | Timer, motions, passage rule and pending URL are cleared; a restored page accepts a fresh click. |
| A different deliberate click could leave the previous delayed destination active. | A new internal, external or hash choice cancels the earlier scheduled navigation. Repeating the same URL preserves one navigation. |
| The passage rule could be hidden behind an open menu dialog. | Menu departures append the rule to the open dialog's top layer. |
| Scene progress after restoring a language position could use stale IntersectionObserver visibility. | `darcha:reading-restored` recalculates all scene geometry immediately. |
| The mobile room rule weakened the new desktop entrance back to a nearly static crop. | Mobile receives its own 18% bounded reveal and 14 px movement. |
| A native RU → UZ language transition in a scrolled kitchen showed the hero behind correctly positioned named kitchen elements. | Language changes now skip the document snapshot and animate the actual restored DOM. Page-to-page native transitions remain available. |
| Language groups did not include translated footer links. | Footer navigation and back-to-top copy participate in capture and resolution by their existing section key. |
| A restored dark scene could briefly inherit the header's transition from its initial light/transparent state. | Header colour interpolation is suppressed while the reading position is restored; the targeted browser check below confirmed the correction. |

## Automated evidence

The navigation suite executes the actual production `app.js` and
`transition-init.js` in a deterministic simulated DOM:

    node scripts/test-navigation.cjs

**Recorded result: 32 tests passed, 0 failed.** Coverage includes ordinary native
links, modifier clicks, external/hash/file destinations, language state,
storage failures, stale and invalid receipts, reduced motion, duplicate replay,
interrupted cleanup, early readiness, successful native arrivals, timed
departures, superseding clicks, menu top-layer placement, animation failure,
pagehide/bfcache, stable delayed line entrances, media selection, footer copy
and the language-specific real-DOM path.

The structural check recorded **51 routes and 74 assets with zero errors**.
These source and structural checks do not render CSS, create real browser
snapshots or measure network loading. They supplement the visual observations.

## Browser observations

Manual checks used cloud Chromium. Desktop pages and mobile frames at 390 px
and 320 px were inspected. These viewport dimensions are responsive browser
frames, not physical devices.

- Page and language transitions were inspected in intermediate frames as well
  as their final state, which exposed the fragmentary-text treatment and the
  native language root-snapshot mismatch described above.
- The mobile hero header, section entrances, kitchen copy and room controls
  were inspected for visibility and stable placement.
- In a mobile **UZ → EN** language change, **Library and photograph 2/2 remained
  selected**.
- Actual browser evidence and the lifecycle suite are treated separately:
  a passing simulated-DOM test does not prove a visual transition is correct.

### Final targeted check — completed

After rebuilding the header restoration correction, a RU → UZ change at
390 × 760 was observed in the dark home kitchen section. The intermediate
frame showed the new text entering over the real kitchen background, with the
photograph and solid header retained. No hero snapshot or previous-section
text appeared beneath the header in the inspected frames. The final section
remained `home-kitchen`; scroll position changed from 1512 to 1470 px to account
for translated layout height. The final measurement had zero horizontal or
candidate text overflow and no completed broken images.

## Responsive matrix — completed

`v10-layout-audit.json` contains **306 results and zero flagged issues**. Its
count, issue list and represented widths were read back from the saved file.
This matrix precedes the final header colour-transition suppression change;
that narrowly scoped change receives the separate targeted check above.

| Width | Routes sampled | Viewport height |
| --- | ---: | ---: |
| 320 px | 51 | 760 px |
| 390 px | 51 | 760 px |
| 768 px | 51 | 900 px |
| 1024 px | 51 | 900 px |
| 1440 px | 51 | 900 px |
| 1920 px | 51 | 900 px |
| **Total** | **306** | |

The completed matrix recorded no load failures, no document horizontal
overflow, no candidate text-width overflow, no broken images among completed
loads at sampling time, and exactly one H1 per result. It cannot judge every
optical typography detail or certify every offscreen lazy-loaded image. The
zero-issue result describes these geometry and structure criteria, not an
animation-performance benchmark or manual approval of every screenshot.

## Final build — completed

The temporary `dist/_qa` wrapper was removed before packaging. The final build
generated 51 product routes in three languages. The structural check returned
74 assets and an empty error list. The 32 navigation tests passed against the
final application source, and all three JavaScript syntax checks passed.
Release verification commands:

    python3 build.py
    python3 scripts/check.py
    node --check public/app.js
    node --check public/transition-init.js
    node --check public/v5-scenes.js
    node scripts/test-navigation.cjs
    git diff --check

This file records the checked source candidate. The saved Site version and
deployment status are recorded by the publishing service after this commit;
the pre-publication report does not substitute for a successful deployment.
The publication destination remains:

https://darcha-inner-courtyard.majorquail512.chatgpt.site

## Verification limits

- Cloud Chromium and iframe-based responsive checks do not establish behaviour
  on a physical iPhone/Safari or Android device.
- No measured FPS, Lighthouse score, connection-speed benchmark or performance
  certification is claimed.
- A layout matrix is geometry coverage, not manual visual approval of 306
  screenshots or proof of every possible browser lifecycle.
- Native page transitions depend on browser support and may be skipped by the
  browser. The local entrance is the supported alternative; reduced-motion
  preferences deliberately remove decorative movement.
- No new authentic shadow footage or kitchen film was supplied in V10. The
  corresponding material constraints documented for V9 remain unchanged.
