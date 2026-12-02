/* Early lifecycle registration. Content is never hidden while scripts or media load. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let revealCount = 0;
  let activeTransition = null;
  let cycleHandled = false;
  let pendingFallback = null;
  let incoming = readIncoming();

  function readIncoming() {
    try {
      const stored = sessionStorage.getItem('darcha-transition');
      if (!stored) return null;
      sessionStorage.removeItem('darcha-transition');
      const entry = JSON.parse(stored);
      const age = Date.now() - Number(entry?.at);
      if (entry?.state === 'enter' && Number.isFinite(age) && age >= 0 && age < 60000 &&
          entry.to === location.pathname && (entry.search || '') === location.search) return entry;
    } catch (_) { /* A normal link works with storage disabled. */ }
    return null;
  }
  function rememberIncoming(entry) {
    window.__darchaNavigation = entry;
    if (!entry) return;
    root.dataset.navigationArrival = '';
    root.dataset.transitionKind = entry.kind === 'language' ? 'language' : 'page';
  }
  rememberIncoming(incoming);

  // These are exact local URLs already displayed in the previous document.
  // Priming them does not hold navigation or load the rest of a photo gallery.
  const sources = incoming?.media ? [incoming.media.src]
    : (incoming?.groups?.stills || []).slice(0,2).map((item) => item.src);
  sources.forEach((source) => {
    try {
      const url = new URL(source,location.href);
      if (url.origin !== location.origin || url.pathname.indexOf('/assets/') === -1) return;
      const link = document.createElement('link');
      link.rel = 'preload'; link.as = 'image'; link.href = url.href;
      document.head.append(link);
    } catch (_) {}
  });

  function settleVisibleContent() {
    document.querySelectorAll('.reveal').forEach((node) => {
      const box = node.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0 || box.bottom <= 0 || box.top >= innerHeight) return;
      delete node.dataset.pending;
      node.dataset.navigationSettled = '';
      node.classList.add('is-visible');
    });
  }
  function fallback(resumed) {
    try {
      if (!window.DarchaNavigation || window.__darchaPrepareArrival?.(resumed,true) !== true) {
        pendingFallback = Boolean(resumed);
        return;
      }
      pendingFallback = null;
      settleVisibleContent();
      window.DarchaNavigation.fallback(incoming,resumed);
    } catch (_) {}
  }
  addEventListener('pageswap',(event) => {
    cycleHandled = false;
    if (reduce.matches || window.__darchaSkipTransition) {
      event.viewTransition?.skipTransition();
      return;
    }
    try { window.DarchaNavigation?.depart(event); }
    catch (_) { event.viewTransition?.skipTransition(); window.DarchaNavigation?.clear(); }
  });
  addEventListener('pagereveal',(event) => {
    const resumed = revealCount++ > 0;
    cycleHandled = true;
    if (resumed) incoming = readIncoming();
    rememberIncoming(incoming);
    const transition = event.viewTransition;
    window.__darchaHasNativeArrival = Boolean(transition);
    if (!incoming && !resumed && !transition) return;
    root.dataset.navigationArrival = '';
    let ready = false;
    try { ready = window.__darchaPrepareArrival?.(resumed) === true; } catch (_) {}
    settleVisibleContent();
    if (!transition) { fallback(resumed); return; }
    activeTransition = transition;
    // A language change can restore a different scroll offset before paint.
    // Animate the restored real text: a document snapshot can still contain
    // the pre-restoration viewport and flash the hero behind the current scene.
    if (reduce.matches || incoming?.kind === 'language' || !ready || !window.DarchaNavigation) {
      transition.skipTransition();
      fallback(resumed);
    } else {
      try { window.DarchaNavigation.arrive(incoming,transition); }
      catch (_) { transition.skipTransition(); }
    }
    transition.ready.catch(() => {
      if (activeTransition === transition) fallback(resumed);
    });
    transition.finished.catch(() => {}).finally(() => {
      if (activeTransition !== transition) return;
      activeTransition = null;
      delete root.dataset.transitionKind;
    });
  });
  addEventListener('pageshow',(event) => {
    // Retry an early lifecycle event after the application is ready. Browsers
    // without document snapshots use the same visible content entrance.
    if (cycleHandled && pendingFallback === null) return;
    requestAnimationFrame(() => {
      if (cycleHandled && pendingFallback === null) return;
      if (event.persisted) { incoming = readIncoming(); rememberIncoming(incoming); }
      fallback(event.persisted);
    });
  });
  document.addEventListener('DOMContentLoaded',() => {
    if (pendingFallback !== null) fallback(pendingFallback);
    else if (!('onpagereveal' in window)) fallback(false);
  },{once:true});
  function skipActiveTransition() {
    const transition = activeTransition;
    if (!transition) return;
    // Release ownership synchronously: a keyboard action can open a local
    // gallery before an interrupted page transition's promises settle.
    activeTransition = null;
    transition.skipTransition();
    window.DarchaNavigation?.clear();
    delete root.dataset.transitionKind;
  }
  window.__darchaSkipActiveTransition = skipActiveTransition;
  document.addEventListener('pointerdown',skipActiveTransition,{passive:true});
  document.addEventListener('touchstart',skipActiveTransition,{passive:true});
  document.addEventListener('wheel',skipActiveTransition,{passive:true});
  document.addEventListener('keydown',skipActiveTransition);
  const respectMotionPreference = () => { if (reduce.matches) skipActiveTransition(); };
  if (reduce.addEventListener) reduce.addEventListener('change',respectMotionPreference);
  else reduce.addListener(respectMotionPreference);
})();
