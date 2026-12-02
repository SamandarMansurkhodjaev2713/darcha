# Darcha V6 — implementation and review

24 October 2026. Update to the existing public Site at
https://darcha-inner-courtyard.majorquail512.chatgpt.site.
The same project, public audience, three languages and 51-page route structure
are retained. Release metadata and CSS/JS/media cache keys identify V6.

## Scope

This release implements the user's detailed V5 desktop/mobile critique and their
seven chosen directions: whole-surface menu; cook-led kitchen; olive kitchen and
invitation; typographic name history with one house image; semantic language-state
restoration; up to three programme entries; local watermark retouch.

The approved desktop hero and second-screen composition remain. Mobile navigation
has a visible outlined menu control. New scene movement uses native scrolling;
there is no hero zoom, wheel interception or cabinet scroll-height spacer.

## Five review passes and resulting changes

1. **Content and priorities.** Retained the factual descriptions and three language
   versions. Made the variable-menu explanation and team contact central to the
   home kitchen. Removed visitor-facing photographer/source credits while keeping
   provenance in project metadata. The final address is explicitly labeled.
2. **Composition and transitions.** Replaced the kitchen collage with a cook-led
   composition; text no longer intersects photographs. The kitchen rises over the
   second screen without adding scroll distance. Replaced the literal moving
   window with Darcha typography and one wide facade photograph. Removed cabinet
   pinning and plus/minus disclosures. Menu and page transitions use one surface.
3. **Navigation and interaction.** Verified temporary room preview, committed room
   selection, inline thumbnails/arrows/counts, group-scoped lightbox, Escape/focus
   return, page navigation and language restoration. The final language refinement
   retained Parting photo 2/3 through UZ → EN and then EN → RU at document end.
4. **Mobile and internal pages.** Inspected narrow layouts and all three languages.
   Moved the home Today block above secondary culinary description on phones.
   Corrected the Zimmer line-box gap and double programme anchor offset found in
   the browser. Programme cards now share a mobile grid; filters and actions are
   visible. Address, route, call and Instagram have clear hierarchy and controls.
5. **Assets and release.** Rejected generated full-frame photo replacements; only
   nine small watermark-covered corners were retouched. Original pixels outside
   those regions were preserved and verified. Returned the original 1080p video
   plus a 1080p H.264 fallback. Final build checks cover routes, resources, headings,
   language parity, JavaScript syntax and absence of temporary QA harnesses.

## Browser observations

Environment: managed Sites preview, Chrome cloud browser. Desktop viewport
1363×936; responsive same-origin frames at 390×844 and 320×640. The latter has a
305px content area when a desktop scrollbar is present.

- Home kitchen/intro layering is visible during ordinary scrolling. The kitchen
  image has no scroll zoom. Its text and action occupy their own layout area.
- Name history shows one full-width house image and separate title/copy.
- Home and Space expose all 11 room photographs without requiring navigation
  away from the page. Pointer hover previews another room; leaving restores the
  committed one. Click commits. Parting lightbox wraps 2 → 3 → 1 within that room.
- Cabinet has a natural layout height; the video played in Chrome at 1920×1080,
  readyState 4, without a media error. No mouse-driven rotation was added.
- RU/UZ/EN menus fit at 320px; all five links, visit action and language controls
  are reachable. Photographs remain contained in the fixed frame.
- RU → UZ and RU → EN retained selected room/photo; final internal UZ → EN and
  EN → RU checks also retained semantic section and end-of-document position.
- Home heading/paragraph/button overflow checks returned none at 320px for UZ
  and EN and at narrow Russian widths. Programme and invitation layouts were
  visually inspected; mobile kitchen contact follows the main image.
- Internal kitchen, programme/archive, About, contacts, event detail and a long
  publication heading were inspected in narrow Russian, Uzbek and English views.
  The archive anchor lands below the header without its former doubled gap.
- A synthetic touch-pointer test advanced Library 1 → 2. This validates the
  gesture handler, not physical touch performance.

Programme-selection checks cover unsorted future events, reservation of a slot
for an ongoing exhibition, the three-entry maximum and an empty eligible list.
The list updates from content.json; new events still need to be entered there.

## Evidence and limits

Representative final home screenshots are stored as docs/v6-kitchen-desktop.jpg,
docs/v6-kitchen-mobile.jpg and docs/v6-menu-desktop.jpg. More detailed review:
docs/v6-navigation.md, docs/v6-pages.md, docs/v6-assets.md.

No physical iPhone/Safari performance test or measured Lighthouse score is claimed.
The original video is a recorded turntable, not a freely rotatable 3D model.
H.264 is a high-quality compatibility encode, not a lossless copy of the HEVC.
The site retains its existing noindex policy and public access setting.
