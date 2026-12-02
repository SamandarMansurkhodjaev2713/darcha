# V7 navigation — defect repair and interaction polish

25 October 2026. Changes are confined to the menu and navigation system;
room/photo state, links and the existing page structure are retained.

## Concrete defects found in V6

1. The page surface rested at `translateY(101%)` with a transition. Entry moved
   it to `-101%`, then `finishEntering()` removed its classes. The browser could
   animate the surface back through the viewport to `101%`, producing a second
   sweep over the newly opened page.
2. Navigation committed after a fixed 245ms, while the CSS cover lasted 240ms
   starting at the next paint. Frame delays could replace the document before
   the cover was complete.
3. Menu-origin navigation closed the native modal before starting the ordinary
   page surface. That exposed the underlying old page between two views.
4. Language exit faded the main content/footer, but entry hid the entire body.
   This made the otherwise persistent header blink. The preserved reading area
   also retained pending-reveal attributes, allowing a slower second entrance.
5. The menu's tall matte did not match its landscape café photos. The active
   photograph and photo-filled label could disagree after pointer leave, and
   each hover change repeated the long initial image reveal.

## Implemented behavior

The page surface has explicit prepare, cover and reveal states. Its resting
state is hidden and has **no transition**, so parking it cannot sweep it back
over the page. Cover completion listens to `transitionend`, with a bounded
fallback for interrupted/missing transitions. The starting position gets a real
paint before movement. A committed-navigation guard prevents duplicate assigns.

The passage remains one warm surface, with a restrained light/shadow edge using
the site's existing olive and paper colors. It has no split panels, slit,
decorative wording, logos or extra loading screen. The cover lasts 280ms and
the reveal 340ms; network time is separate.

When leaving the menu, its paper background stays in place while the contents
fade. Only after the underlying page surface is fully covered is the modal
closed and navigation committed. The matching background avoids a flash of the
previous page. Choosing the current menu page simply closes the menu.

A language change from the header fades content in place (120ms out, 180ms in),
retains the current background and temporarily carries the incoming header
theme until position restoration is complete. A language choice in the modal
uses the covered page passage while preserving the same semantic reading state.
Room selection and each room's selected photograph remain in that state.
Content already visible on arrival does not replay a separate heading reveal.

Menu rows reveal in 440ms with a 35ms stagger. The active photograph, image-filled
lettering and fine clay rule share the same active selection. The image tint is
lighter while a readable ink layer and thin outline remain. A landscape print
area and caption replace the oversized tall matte; portrait artwork is still
shown uncropped. The first image reveal is 440ms; subsequent images crossfade
in 220ms without another vertical uncover.

## Review passes

1. Traced all CSS resting/exit/entry states and verified that reset cannot animate.
2. Reviewed paint ordering, actual transition completion, duplicate commits,
   navigation failure recovery and the inline entry fail-open timeout.
3. Reviewed modal top-layer handoff, Escape/focus cleanup, same-page links,
   modified/external links, back/forward restoration and reduced motion.
4. Reviewed header/content symmetry during translation, semantic section and
   room-state restoration, fonts and above-fold reveal ordering.
5. Reviewed menu geometry, source image aspect ratios, active-image/label
   consistency and narrow/short viewport overrides. JavaScript syntax and
   whitespace checks pass; integrated browser observations are recorded below.

## Browser verification

Integrated V7 was exercised in desktop Chromium at the managed preview:

- Enter opens the menu; Tab follows its links, and Enter on Kitchen reaches
  `/kitchen/`. On arrival, the cover is hidden, its transition is `none`, and
  navigation phase classes have cleared.
- Escape closes the menu and returns focus to its trigger.
- Back returns to the previous page, with no open dialog, scroll lock or visible
  cover; Forward restores a usable destination.
- A rapid double click on Kitchen produces one destination/history entry;
  one Back returns home.
- Selecting the current page inside the menu closes the menu in place.
- Keyboard focus updates the retained active photo and image-filled label.

The root agent's frame capture separately observed the menu staying open until
full cover and a monotonic arrival from `0` to `-102%`, followed by a hidden idle
surface. Its language test retained Library photo 2 with panel position within
0.1px and an opaque header. A throttled-frame edge case was caught: the inline
1600ms fail-open could clear the entry phase before a queued animation frame.
The frame now checks that the entry phase still exists before activating it, so
it cannot revive an already settled transition. The focused follow-up again exercised the throttled case: the selected Textiles
room and second photograph survived EN → UZ from the menu, and the final root
state contained neither entry nor active-only navigation classes.

These are managed browser checks, not physical iPhone or performance benchmarks.
