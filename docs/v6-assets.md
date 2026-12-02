# V6 — photographs and original-resolution video

## Authorized photo cleanup

The owner requested removal of the visible Gazeta watermark from the supplied photographs and stated that clean originals were unavailable. Nine photographs were retouched with the built-in image-generation editing tool. Provenance remains in `asset-metadata.json` and `SOURCES.md`; visitor-facing credit labels are handled by the templates.

Final files in `public/assets/`:

- `cafe-kitchen.webp` and `cafe-kitchen-sm.webp`
- `founder-fatima.webp` and `founder-fatima-sm.webp`
- `cafe-courtyard.webp` and `cafe-courtyard-sm.webp`
- `cafe-veranda.webp` and `cafe-veranda-sm.webp`
- `library-room.webp` and `library-room-sm.webp`
- `house-entrance.webp` and `house-entrance-sm.webp`
- `carved-door.webp` and `carved-door-sm.webp`
- `seasonal-fruit.webp` and `seasonal-fruit-sm.webp`
- `painted-wood.webp` and `painted-wood-sm.webp`

`cafe-guests.webp` and `newspapers.webp` were visually inspected and contained no visible watermark. They remain unchanged. Existing official ICHKARI photographs, the hero, poster artwork and logos were not retouched.

### Retouch integrity

The first full-frame editing outputs were not used as full replacements: their subtle redraws would have changed documentary detail. A second built-in edit operated on a 400×200 bottom-right crop. Only the cleaned corner was integrated into the original photograph with ImageMagick, with a small feathered edge and local tone matching where needed.

The final changed region is bounded by **x=990, y=738, width=210, height=62** in each 1200×800 photograph. At least **98.64% of the original image area** is therefore untouched. ImageMagick absolute-error comparisons verified zero changed pixels outside that region. The 1200×800 deliverables are lossless WebP and were also compared pixel-for-pixel with the composited PNG before copying to the project. Faces, hands, food and the main architecture are original pixels; only the watermark-covered corner surface is reconstructed.

The 680×453 responsive derivatives were exported from the cleaned image at WebP quality 94. They are intended for smaller rendered sizes. The full resolution image remains lossless.

### Final built-in prompt

> Precise local photo retouch. This attached image is a 2:1 closeup crop of an existing photograph; output ONLY this exact crop, same 2:1 aspect ratio. Erase ONLY the white semitransparent 'gazeta' text and two white horizontal bars in the bottom right. Seamlessly reconstruct the real surface immediately under those letters: the same texture, brightness, grain, shadows and geometry as the surrounding visible original. Preserve all surrounding pixels/objects unchanged; no colour grading, relighting, added detail, beautification, reframing, enlargement of the scene, change of perspective or new elements. Do not redraw the photograph. Clean the small watermark only, as a careful photographer's restoration.

Local working files, originals, generated candidates, masks and before/after inspections are outside the published directory in `../v6-retouched-assets/`. The original article downloads remain in `../v5-research-assets/`.

## Video quality

| File | Codec | Resolution | Frames / duration | Size |
| --- | --- | --- | --- | --- |
| `ichkari-film-original.mp4` | HEVC, hvc1 | 1920×1080 | 361 / 15.0417 s | 4,568,894 bytes |
| `ichkari-film.mp4` | H.264, yuv420p | 1920×1080 | 361 / 15.0417 s | 6,088,103 bytes |

The HEVC file is byte-identical to the retained official source; both SHA-256 hashes are `dfd38a2386935721c368bf866863c2f367b0b2dfeb1ddce3f8638da56084b25b`.

The compatible H.264 fallback was encoded at the original resolution with CRF 16, without audio and with fast-start MP4 metadata. It is a high-quality compatibility encode, not a mathematically lossless copy. The old website asset was 960×540 at approximately 288 kb/s; no AI upscaling was used in the new files.

Native looping remains the dependable behavior. The source is a recorded turntable, not a 3D model; mouse seeking must not be described as free 3D rotation. The source has sparse keyframes, so smooth arbitrary scrubbing cannot be assumed.

## Review passes

1. Inspected every candidate photograph and identified which files actually contained a watermark.
2. Rejected full-frame replacements and preserved original faces and architecture through local-only integration.
3. Reworked the first glyph mask after visible tonal ghosting; checked a second corner-only edit and feathered integration.
4. Compared all nine final corners visually, then verified zero pixel error outside the bounded patch and lossless full-size export.
5. Validated responsive image dimensions, original video hash, codec, resolution, duration and frame count. Browser video playback is checked by the site owner during integration.
