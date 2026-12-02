# Darcha V9 — approved implementation

25 October 2026. Existing static Python build and the same public Site.

## Scope

The approved package contains ten design/content decisions and fifteen motion
scenarios. These are product decisions, not a requirement to run 25 animations
simultaneously. Hero and intro retain their approved compositions; responsive
navigation, typography and technical behaviour are reviewed with every page.

| ID | Decision | Owner / implementation area |
| --- | --- | --- |
| D1 | Darcha is the primary name in navigation, menu and closing | build, shared styles, menu |
| D2 | Distinct typography and layouts; RU/UZ/EN | shared, home, pages |
| D3 | Paper / olive / clay hierarchy | shared, home, pages |
| D4 | Actual cooking and a deliberate photographic sequence | home, kitchen |
| D5 | Clear changing-menu explanation and call action | content, home, kitchen |
| D6 | Room overview + real detail, complete touch gallery | home renderer and scenes controller |
| D7 | Museum material with factual descriptions | home cabinet / source material |
| D8 | Real poster compositions, dates and programme | home, events |
| D9 | Accurate people / house narrative and readable publications | pages / existing source copy |
| D10 | Veranda invitation with labelled address and direct actions | shared visit section |
| M1 | Visible cooking photo continues into kitchen page | navigation |
| M2 | Local visible text transition, semantic location retained | navigation |
| M3 | Whole menu, readable photographic letters, fixed image frame | navigation |
| M4 | Coordinated entry into kitchen through natural scroll | home scenes |
| M5 | Decoded room images, temporary preview and pinned selection | home scenes |
| M6 | Contextual photo viewer and directional image changes | navigation |
| M7 | Poster continuity into event and back | navigation + page hooks |
| M8 | Navigate / select / confirm control states | shared styles and controllers |
| M9 | Authentic short shadow movement | requires actual suitable source |
| M10 | A real short kitchen film | requires actual suitable source |
| M11 | Café name retains attention as hero exits | shared header |
| M12 | Room-gallery first entrance explains the choice of spaces | home scenes |
| M13 | Whole view with a bounded genuine detail | home cabinet |
| M14 | Programme entries move coherently when the selection changes | pages + navigation |
| M15 | Photographs accompany substantive article sections | pages + navigation |

## Materials

Existing sourced photographs and copy are the available material. Do not generate
new facts, dishes, quotes, interviews, object provenance, real-life shadow footage
or a cooking film. Unavailable material must remain absent, not a visitor-facing
placeholder. Original photographs remain intact; separate high-quality WebP
delivery variants reduce transfer size without replacing the source originals.

## Review sequence

1. Identity and source integrity: genuine material, specific copy, no invented
   decorative labels or generic visual filler.
2. Composition and readability: typography, hierarchy, crop, page rhythm, contrast.
3. Interaction: actual links, menus, room choice, viewer, programme, language, Back.
4. Responsive layouts: narrow phones, common phones, tablets, laptop and desktop;
   each language retains useful content and controls.
5. Reliability: image readiness, rapid input, native/fallback transitions,
   scrolling, document geometry, reduced motion, build integrity.

Observed findings and final verification belong in `v9-qa.md`. Responsive Chrome
inspection is not a physical iPhone/Safari or Android performance test.
