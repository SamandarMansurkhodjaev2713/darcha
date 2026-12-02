# V5 — implementation and review

24 October 2026. Existing public Site, same project ID and URL. User answered all
34 design questions before implementation. Hero and second intro composition were
retained; the remaining home scenes and internal page templates were rebuilt.

## Design decisions implemented

- House visit sequence: courtyard → shared table → window between courtyards → rooms → objects → programme → visit.
- Real people, cooking, table, fruit, architecture and objects; no generated venue photography.
- Podkova for new display type and Golos Text for body copy; existing hero/intro retained.
- Olive, clay, paper with accents drawn from photographed materials.
- Table photographs assemble once and settle. Information about today's food is part of this scene.
- Window story uses a moving photograph through an architectural opening; no arbitrary decorative slogan.
- Four named room choices with keyboard navigation; 11 photos in the shared lightbox.
- ICHKARI object composition in a contained vitrine with short expandable notes.
- Real poster wall, separate current/archive programme, clear dates and immediate ticket action.
- Journal index and articles with separate reading scenes; all original event/article descriptions preserved.
- Contacts give map, call and Instagram equal priority before the entrance photo.
- Catalogue menu, photograph inside focused/hovered letters, mobile thumbnails.
- Four-plane page passage and shorter language transition. Native scroll on phones, no hero zoom.
- Existing newsletter URL retained as a useful links page, removed from the main navigation.

## Five review passes and concrete corrections

1. **Identity and facts.** Classified real café images separately from museum exhibits; verified provenance, translated image descriptions, retained watermarks and corrected Fatima's role to co-founder. Font cmap covers RU, EN and used Uzbek apostrophes; alternative U+02BB falls back to Podkova.
2. **Desktop composition.** Observed the complete home at 1363 × 936. Fixed horizontal overflow caused by moving photographs and film; clipped locally without creating a body scroll container. Contained the vitrine film, removed a cut-off floating caption and reduced the address size to fit its actual type metrics.
3. **Mobile and languages.** Reviewed responsive frames at 390 × 844 and 320 × 640. Fixed overlapping cook/fruit captions; retained 14 px separation. Menu items/languages/visit fit. RU/UZ/EN long headings and paragraphs fit without horizontal overflow. Reduced article/layout motion resolves before reading.
4. **Interactions.** Verified menu opening, Escape, return focus and restored scroll; RU → UZ → EN language changes; page transition to Kitchen; room selection and matching lightbox image; real video playback inside its column. Increased contrast of image-filled letters and fixed narrow windows with a mouse. Moved the photo enlarge button away from the watermark. Contacts actions now appear within the first mobile viewport.
5. **Release.** Rebuilt 51 pages, checked local links/resources/language parity/one H1/unique IDs and all three JS files. Removed temporary browser harnesses. Removed superseded Python templates so source architecture matches the new rendering. Updated release asset keys and HTML metadata to V5.

## Evidence and limits

Representative screenshots: docs/v5-meal-desktop.jpg, v5-cabinet-desktop.jpg,
v5-visit-desktop.jpg, v5-menu-320.jpg, v5-contacts-mobile.jpg. Internal page review:
docs/v5-pages.md. Asset/font provenance: docs/v5-assets.md and asset-metadata.json.

Browser verification used Chrome and same-origin responsive frames. This is not
physical iPhone/Safari profiling or a measured Lighthouse score. No such result or
award is claimed. Editorial image attribution does not establish a free-use licence.
Published content retains the existing noindex policy and public audience.
