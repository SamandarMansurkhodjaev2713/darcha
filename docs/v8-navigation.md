# V8 — navigation uses the actual pages

25 October 2026.

## Cause and repair

V7 deliberately covered each document with `.page-curtain.page-surface`, a
full-screen beige element. Language navigation instead faded the main content and
footer to zero opacity. Closing menu contents before leaving created another
empty paper-coloured view. These were architectural causes of the reported blank
and translucent transitions, not missing photographs.

V8 removes the curtain markup, all navigation opacity changes, animation timers,
manual `location.assign`, and delayed link handling. An ordinary internal link is
again an ordinary browser navigation. The approved menu presentation is retained,
including its image treatment; its contents are not faded out for navigation.

Supported browsers use cross-document View Transitions. The outgoing snapshot
remains fully opaque and stationary. The actual incoming page is uncovered over
it in 320 ms, with no translation, zoom, brightness effect or default crossfade.
Language navigation uses a shorter 180 ms reveal. There is no decorative
full-screen layer between the two documents. Browsers without this API navigate
normally. Reduced-motion preference disables the animation.

## Reading position and first paint

Language links capture the current semantic section, position within it, selected
room and photo indices. The translated document restores them synchronously after
the deferred room controller has initialized. Restoration explicitly uses instant
scroll so the site's smooth anchor scrolling cannot animate from the top.

`transition-init.js` stays parser-blocking in the head to register `pagereveal`
before the first rendering opportunity. The handler asks the app to prepare the
incoming view before the browser captures it. If language restoration is not yet
ready, it skips that animation; navigation remains usable. It never hides the
page while waiting for a script, a font, or an image.

Visible incoming reveal elements receive `data-navigation-settled` and are not
hidden again by the scroll observer. `data-navigation-arrival` suppresses a second
hero wordmark/CTA entrance. Header and scene styling refresh synchronously after
reading-position restoration. Back/Forward cache restoration preserves the
browser's current scroll and closes stale modal state, without reapplying the
original language position.

Modified clicks, external links, downloads and fragment navigation retain native
behaviour. Re-selecting the current menu page closes the menu. Storage failure
does not cancel a link. There is no scroll interception.

Browser QA reproduced a readiness race: `pagereveal` arrived before the deferred
controllers, so a language transition was safely skipped but its animation did
not play. The two existing head scripts now keep `defer` and also declare
`blocking="render"`. This waits for their execution before the incoming snapshot;
it adds no resource or duplicate controller. Ordinary first loads therefore also
wait for these two existing scripts. The behaviour is progressive in browsers
that ignore this attribute; the readiness fallback remains in place.

## Verification and limits

Syntax checks passed for `app.js`, `transition-init.js` and `v5_navigation.py`;
`git diff --check` passed. Top-level Chrome navigation recorded the actual native
snapshot animation, with opacity 1 on both snapshots throughout. The page
animation completed; the language animation also completed after the readiness
fix, with the selected room/photo and reading position prepared first. An iframe
alone was not used as proof of top-level transitions. See `v8-qa.md` for measured
geometry, route coverage and the limits of the test environment. No physical
iPhone/Safari test is claimed.

The system preserves a semantic reading location rather than a literal pixel
coordinate: translated text and different font metrics can change section height.
Cross-document transitions require browser support and matching opt-in documents;
browser timeouts, cross-origin destinations and address-bar navigations may use
ordinary navigation.

## Primary implementation references

- [Chrome: cross-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)
  — lifecycle events, early `pagereveal` registration, same-origin requirements,
  native timeout/fallback and the distinction from same-document transitions.
- [WebKit: cross-document view transitions](https://webkit.org/blog/16967/two-lines-of-cross-document-view-transitions-code-you-can-use-on-every-website-today/)
  — CSS opt-in, browser fallback and reduced-motion preference.

- [WebKit: Safari 18.2](https://webkit.org/blog/16301/webkit-features-in-safari-18-2/)
  — render-blocking scripts and stable view-transition snapshots.
- [HTML Standard: script blocking](https://html.spec.whatwg.org/multipage/scripting.html#attr-script-blocking)
  — declarative blocking and deferred script execution.
