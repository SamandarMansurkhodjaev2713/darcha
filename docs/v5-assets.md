# Darcha V5 — actual place assets and fonts

## Photograph selection

Eleven photographs were visually inspected and copied intact from the previously downloaded editorial sources. They show actual people, cooking, objects and rooms at ICHKARI. Nothing was generated, retouched or stripped of a watermark. Full provenance, exact source image URLs, dimensions, byte sizes, captions and alternative text in Russian, Uzbek Latin and English are in `asset-metadata.json`.

| Asset | Material | Source credit |
| --- | --- | --- |
| cafe-guests | Guests at a courtyard table, white veranda | Evgeny Sorochin / Gazeta |
| cafe-courtyard | Guests dining under the persimmon tree | Evgeny Sorochin / Gazeta |
| founder-fatima | ICHKARI co-founder Fatima Arifjanova | Evgeny Sorochin / Gazeta |
| house-entrance | Olive facade and open wooden entrance | Evgeny Sorochin / Gazeta |
| carved-door | Close view of carved wooden entrance leaf | Evgeny Sorochin / Gazeta |
| cafe-kitchen | Cook and cauldrons in the courtyard | Evgeny Sorochin / Gazeta |
| seasonal-fruit | Melons and watermelon beside the tree | Evgeny Sorochin / Gazeta |
| painted-wood | Old painted wooden panel | Evgeny Sorochin / Gazeta |
| library-room | Library, ceramic shelves and tables | Evgeny Sorochin / Gazeta |
| cafe-veranda | Laid table beside white windows | Evgeny Sorochin / Gazeta |
| newspapers | Newspaper display and writing desk | Mahbuba Isroilova / Anhor |

Gazeta images are 1200 × 800. Its existing small editions are copied as `-sm.webp` at 680 × 453 where provided, excluding cafe-guests. Newspapers is 1600 × 1200. These files are separate from the pre-existing exhibition photograph `separation-1`: that museum table must not be labelled as Darcha food service.

Sources:

- https://www.gazeta.uz/ru/2026/10/20/ichkari/ — 20 October 2026, author Farzona Khamidova, photography credited to Evgeny Sorochin.
- https://anhor.uz/ru/kul-tura/ichkari-tashkent-suzane-kinematograf — 6 October 2026, author and image credit Mahbuba Isroilova.

Credits above record provenance; no blanket free-reuse licence for the editorial photographs has been established. Preserve their credits and watermarks in the presentation. No invented provenance, dates, names or specimen classifications should be attached to the pictured objects.

## Typeface delivery

Both families were retrieved from the official Google Fonts repository. Original variable TTF files were converted technically to WOFF2 using fontTools and Brotli, without changing outlines, metrics, cmap or family names. Copyright and SIL OFL 1.1 notices are distributed beside the webfonts. Neither licence lists a Reserved Font Name in its copyright declaration.

| Font | Local file | Weight axis | Size |
| --- | --- | --- | --- |
| Podkova | public/assets/podkova.woff2 | 400–800 | 61,880 bytes |
| Golos Text | public/assets/golos-text.woff2 | 400–900 | 76,684 bytes |

- Podkova upstream: https://github.com/cyrealtype/Podkova
- Golos Text upstream: https://github.com/googlefonts/golos-text
- Google Fonts files: https://github.com/google/fonts/tree/main/ofl/podkova and https://github.com/google/fonts/tree/main/ofl/golostext
- Licences: `public/assets/Podkova-OFL.txt`, `public/assets/GolosText-OFL.txt`

The binary cmap was checked against uppercase/lowercase Russian (including Ё), the English alphabet and Uzbek Latin letter/apostrophe sequences. Podkova covers all tested characters. Golos Text covers the current site's U+2018/U+2019 spellings and U+02BC, but lacks the rarer U+02BB modifier-letter turned comma; Podkova can be a secondary fallback for that character. Detailed machine-readable results are in `docs/v5-font-checks.json`.

Suggested CSS family names: `Podkova` and `Golos Text`; use `font-display: swap`. Do not replace the approved hero and intro type inadvertently when defining the new section system.

## Review passes

1. Verified place identity and image source against source articles.
2. Visually distinguished real café activity from museum objects and displays.
3. Selected compositions with distinct purposes rather than repeated courtyard photos.
4. Preserved original pixels, watermarks and supplied small-image editions.
5. Checked font copyright notices, variable axes, actual glyph coverage and byte sizes; documented the one missing alternate apostrophe.
