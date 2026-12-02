# Darcha V7 — interaction and readability review

25 October 2026, Asia/Tashkent. This is a refinement of the approved V6 site,
published to the same existing public project. The café identity, factual copy,
photographs, hero/intro composition and three-language route structure remain.

## Changes and rationale

- Restored the mobile hero's transparent header. It receives a light surface
  after the existing 40px scroll threshold and the existing olive theme over
  dark sections. Menu and language controls have at least 44px hit areas;
  mobile header/dialog account for the safe-area inset.
- Repaired the page-cover lifecycle. A completed reveal no longer animates
  its resting cover back through the new page. Exit waits for completion;
  menu-origin navigation keeps the modal surface until the cover is complete.
  One paper-colored surface and a subtle light edge replace no approved layout.
- Language changes keep the header and semantic reading position. Room and
  photograph choices persist. A delayed frame cannot revive an entry phase
  already cleared by the fail-open timer.
- Refined the menu's image/caption proportions and active photographic type.
  Initial reveals and subsequent photo changes have separate timing.
- Added bounded entrances to the room-browser wrapper, object display,
  object notes, programme posters and invitation photo. Inner content moves;
  the sections used to measure scroll progress remain geometrically stable.
- Enlarged practical metadata and secondary contact/footer targets. Internal
  display titles use more comfortable leading and balanced wrapping.

## Five review passes

1. **Scope and identity.** Checked against the latest feedback: transparent
   mobile hero header, stable whole-menu opening, single page transition,
   readable type and no new decorative labels or invented content.
2. **Transition lifecycle.** Traced CSS idle/cover/reveal states, modal top-layer
   handoff, completion and fallback paths, fast duplicate clicks, language
   restoration and back/forward recovery. Found and repaired the reverse sweep,
   old-page flash and header blink. See `v7-navigation.md`.
3. **Composition and motion.** Inspected home/menu at native 1363×936 and a
   768px responsive iframe. Kitchen/name text stays separate from images;
   rooms settle correctly after selection; cabinet, posters, visit and footer
   remain contained. No new pinning or hero image scaling was introduced.
4. **Reading and interaction.** Checked 10 internal route templates in each
   language at 320px, plus 14 tablet route/language cases at 768/1024px.
   Additional 390px visual checks covered kitchen, archive and galleries.
   No document/text horizontal overflow was found in these cases. Visible
   captures and detailed scope are in `v7-readability.md`.
5. **Build and delivery.** Verified the generated 51 routes, local resources,
   language parity, JavaScript syntax and cache version. Removed temporary QA
   harnesses before packaging. The live version is verified after deployment.

## Observed interaction results

- Mobile header at the top: transparent computed background, opaque readable
  controls, 74px height without a simulated notch; hero image transform `none`.
  After scrolling: readable light header. Returning to top restores transparency.
- Frame capture of menu → kitchen: menu closes only at full cover; incoming
  surface travels upward once; idle surface is hidden with zero transition.
  Recorded phases contain no reverse visible motion.
- RU → EN in Library: second photograph retained, panel viewport position
  51.17px → 51.27px, header opacity 1, no visible pending reveal.
- EN → UZ through the menu: Textiles and its second photograph retained;
  navigation classes clear after the guarded arrival/fallback path.
- UZ → RU at the hero: final header remains transparent and hero unscaled.
- Desktop keyboard navigation, Escape/focus return, same-route close,
  Back/Forward and rapid double click were exercised successfully.
- A visible coordinate click on the hero's scroll invitation reached the
  second section. A locator's automatic centering can move the pinned hero
  under the overlapping intro in the QA iframe; that automation artifact was
  distinguished from the real visible control.

## Evidence and limits

Screenshots and two transition-state captures are saved next to this file.
The temporary QA interface is excluded from the shipped site.

Testing used managed Chromium and responsive iframes, not a physical iPhone,
Safari or device-specific touch emulator. The iframe scrollbar occupies 15px,
so a 320px frame has a 305px document content width. Background browser
scheduling caused gaps in captured frames; these captures verify state order,
not frame-rate or network-performance benchmarks. Reduced-motion behavior and
fail-open paths were reviewed in code; no operating-system preference was
changed for a physical-device test. No Lighthouse score or award is claimed.
