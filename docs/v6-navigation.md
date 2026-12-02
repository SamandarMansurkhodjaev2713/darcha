# V6 navigation review

## Implemented behavior

The menu opens as a complete, stationary surface. Its labels reveal by row, and the active photograph reveals within one containing frame. The photograph, background and caption use the same geometry. Photo-filled desktop lettering retains a readable base layer and stronger tonal contrast. Photographer/source credits are absent from the menu.

Ordinary page navigation uses one paper-colored surface. Language navigation uses a short content transition and restores the current semantic section plus the room controller's committed room/photo state. Reduced motion disables the animation while retaining state restoration. Selecting the current language closes the language control without reloading the page.

The full-screen photo viewer reads `data-gallery` and `data-gallery-group` when opened. Arrows, keyboard navigation, swipe, counts and adjacent-image preloading stay within the selected group.

## Review passes

1. **Menu geometry and visual states:** removed slit/fold/four-plane artifacts, contained the photo, preserved readable text, and kept closing as a whole-composition fade.
2. **Language-state handling:** stable section keys, room state, translated page lengths, deferred-script/font readiness, and current-language clicks.
3. **Gallery integration:** delegated opener handling, dynamically selected photo index, per-room wraparound and captions/counts.
4. **Accessibility and failure handling:** native dialog containment, Escape, focus return, scroll restoration, normal external/modified links, reduced motion and fail-open timeouts.
5. **Browser integration:** desktop and responsive-frame observations described below.

## Browser checks performed

Environment: Chrome cloud browser through the managed Sites preview. Desktop viewport 1363 × 936. Responsive same-origin frames at 390 × 844 and 320 × 640; these are not physical phone tests.

- Menu opening and closing worked, with no independent background movement. Every menu photo tested remained inside the frame.
- Keyboard focus changed the active image and image-filled text. The kitchen label remained readable over its image treatment.
- Escape closed the menu and returned focus to its trigger.
- Russian, Uzbek and English menu text fit a 320-pixel-wide frame. All five links, the visit action and all language options remained visible within a 640-pixel-high menu. No document horizontal overflow was observed.
- Desktop Russian → Uzbek language change retained **Parting/Разлука, photograph 2 of 3**, and the same gallery reading area.
- Mobile-frame Russian → English change through the menu retained **Library/Библиотека, photograph 2 of 2**.
- The English mobile menu successfully navigated to the full kitchen page.
- The Parting lightbox advanced **2 → 3 → 1 of 3**, remaining in that room's group; Escape returned focus to the originating enlargement control. The inline gallery retained its selected image.
- Native pointer movement previewed Library while Courtyard stayed selected. Moving outside restored Courtyard.
- A temporary QA control dispatched touch pointer events to the room stage; the library advanced **1 → 2**. This validates the touch-handler path, not physical-device gesture performance.
- Console inspection showed browser-extension metadata errors only; no application error was observed during these checks.

Language position capture chooses the deepest visible section key, includes the keyed footer, and preserves the end of the document when switching there. The final integrated build was checked again: internal Space UZ → EN retained Parting, photograph 2/3 and the visible `rooms-gallery` region; EN → RU at document end retained the footer/end position and the same room/photo. Both scenarios passed without an observed preview reload.

## Checks and limits

Passed `node --check public/app.js`, `node --check public/transition-init.js`, Python compilation of `v5_navigation.py`, and `git diff --check`.

No Safari/iPhone hardware test or performance benchmark was performed. No pixel-exact position or animation timing guarantee is implied. Asset retouch integration is verified separately by the parent task.

Temporary responsive harness: `dist/_qa/nav-v6.html`; remove before packaging and publication.
