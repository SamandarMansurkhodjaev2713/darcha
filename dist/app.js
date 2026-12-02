/* Darcha — native navigation, accessible motion and progressively enhanced content. */
(() => {
  'use strict';

  const root = document.documentElement;
  let config = {};
  try { config = JSON.parse(document.getElementById('site-data')?.textContent || '{}'); } catch (_) {}
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.home-hero');
  const scrollScenes = [...document.querySelectorAll('[data-scroll-scene]')];
  const windowStages = new Map(scrollScenes
    .filter((scene) => scene.hasAttribute('data-window-journey'))
    .map((scene) => [scene, scene.querySelector('.window-stage')]));
  const desktopWindow = window.matchMedia('(min-width: 900px) and (min-height: 700px)');
  const activeScenes = new Set();
  const revealNodes = [...document.querySelectorAll('.reveal')];
  const films = [...document.querySelectorAll('.lazy-film')];
  const ambientNodes = [...document.querySelectorAll('[data-ambient]')];
  const ambientVisibility = new WeakMap();
  const completedReveals = new WeakSet();
  const hasObserver = 'IntersectionObserver' in window;
  let paused = reduced.matches;
  let revealObserver;
  let revealGeneration = 0;
  let viewportFrame = 0;
  let filmObserverActive = false;
  let ambientObserverActive = false;
  let sceneObserverActive = false;
  let pointerFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  const localMotions = new WeakMap();

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const focusWithoutScroll = (node) => {
    if (node?.isConnected && node.getClientRects().length) node.focus({preventScroll: true});
  };
  function animateElement(node, keyframes, options = {}) {
    localMotions.get(node)?.cancel();
    if (!node?.animate || paused) return null;
    const animation = node.animate(keyframes, {
      duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)', ...options
    });
    localMotions.set(node, animation);
    animation.finished.catch(() => {}).finally(() => {
      if (localMotions.get(node) === animation) localMotions.delete(node);
    });
    return animation;
  }
  const showReveal = (node, completed = true) => {
    node.classList.add('is-visible');
    if (completed) completedReveals.add(node);
  };
  function revealEverything() {
    revealGeneration += 1;
    revealObserver?.disconnect();
    revealNodes.forEach((node) => {
      delete node.dataset.pending;
      showReveal(node, false);
    });
  }
  function armReveals() {
    if (paused || !hasObserver) { revealEverything(); return; }
    const generation = ++revealGeneration;
    revealObserver?.disconnect();
    try {
      revealObserver = new IntersectionObserver((entries) => {
        try {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            showReveal(entry.target);
            revealObserver.unobserve(entry.target);
          });
        } catch (_) { revealEverything(); }
      }, {threshold: 0.12, rootMargin: '0px 0px -5% 0px'});
      const waiting = [];
      revealNodes.forEach((node) => {
        if (completedReveals.has(node) || node.hasAttribute('data-navigation-settled')) {
          delete node.dataset.pending;
          showReveal(node);
          return;
        }
        const box = node.getBoundingClientRect();
        // Never turn already painted content invisible. Offscreen entrances
        // are armed once; restoring a page or scrolling back cannot re-hide it.
        if (box.top < document.documentElement.clientHeight) {
          delete node.dataset.pending;
          showReveal(node);
          return;
        }
        node.dataset.pending = '';
        node.classList.remove('is-visible');
        waiting.push(node);
      });
      // Only offscreen elements need an initial hidden state before observation.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (paused || generation !== revealGeneration) return;
        try { waiting.forEach((node) => revealObserver.observe(node)); }
        catch (_) { revealEverything(); }
      }));
    } catch (_) { revealEverything(); }
  }

  function playFilm(film) {
    if (paused || document.hidden || navigator.connection?.saveData || film.dataset.visible !== 'true') {
      film.pause();
      return;
    }
    if (!film.dataset.loaded) {
      const sources = [...film.querySelectorAll('source[data-src]')];
      sources.forEach((source) => { source.src = source.dataset.src; });
      if (film.dataset.src) film.src = film.dataset.src;
      if (!sources.length && !film.src) return;
      film.dataset.loaded = 'true';
      film.load();
    }
    const playback = film.play();
    playback?.catch(() => {});
  }
  function updateFilmsWithoutObserver() {
    films.forEach((film) => {
      const box = film.getBoundingClientRect();
      film.dataset.visible = String(box.bottom > 0 && box.top < innerHeight);
      playFilm(film);
    });
  }
  function updateAmbientState() {
    root.classList.toggle('page-hidden', document.hidden);
    ambientNodes.forEach((node) => {
      node.classList.toggle('is-inview', !paused && !document.hidden && ambientVisibility.get(node) === true);
    });
  }
  function updateAmbientWithoutObserver() {
    ambientNodes.forEach((node) => {
      const box = node.getBoundingClientRect();
      ambientVisibility.set(node, box.bottom > 0 && box.top < innerHeight);
    });
    updateAmbientState();
  }
  function paintHeroPointer() {
    pointerFrame = 0;
    if (!hero) return;
    const enabled = !paused && !document.hidden && finePointer.matches;
    hero.style.setProperty('--hero-pointer-x', (enabled ? pointerX : 0).toFixed(2) + 'px');
    hero.style.setProperty('--hero-pointer-y', (enabled ? pointerY : 0).toFixed(2) + 'px');
  }
  function resetHeroPointer() {
    pointerX = pointerY = 0;
    cancelAnimationFrame(pointerFrame);
    paintHeroPointer();
  }
  function updateViewport() {
    viewportFrame = 0;
    header?.classList.toggle('is-scrolled', window.scrollY > 40);
    header?.classList.toggle('past-hero', !hero || hero.getBoundingClientRect().bottom <= (header.offsetHeight || 72));
    const scenes = sceneObserverActive ? activeScenes : scrollScenes;
    const viewportHeight = document.documentElement.clientHeight;
    scenes.forEach((scene) => {
      const box = scene.getBoundingClientRect();
      const progress = paused ? 1 : clamp((viewportHeight - box.top) / Math.max(1, viewportHeight), 0, 1);
      const stage = windowStages.get(scene);
      let windowProgress = 1;
      if (stage && !paused) {
        if (desktopWindow.matches) {
          const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
          const travel = Math.max(1, scene.offsetHeight - stage.offsetHeight);
          windowProgress = clamp((stickyTop - box.top) / travel, 0, 1);
        } else {
          // The compact scene opens during its ordinary entrance. It never
          // consumes extra scrolling distance or intercepts touch gestures.
          windowProgress = clamp((viewportHeight * .92 - box.top) / Math.max(1, viewportHeight * .7), 0, 1);
        }
      }
      scene.style.setProperty('--scene-progress', progress.toFixed(4));
      if (stage) scene.style.setProperty('--window-progress', windowProgress.toFixed(4));
    });
    if (!filmObserverActive) updateFilmsWithoutObserver();
    if (!ambientObserverActive) updateAmbientWithoutObserver();
  }
  function scheduleViewport() {
    if (!viewportFrame) viewportFrame = requestAnimationFrame(updateViewport);
  }
  function applyMotion() {
    paused = reduced.matches;
    root.classList.toggle('motion-paused', paused);
    root.classList.toggle('has-motion', !paused);
    if (paused) scrollScenes.forEach((scene) => {
      scene.style.setProperty('--scene-progress', '1');
      if (windowStages.has(scene)) scene.style.setProperty('--window-progress', '1');
    });
    if (paused) revealEverything();
    else armReveals();
    films.forEach(playFilm);
    resetHeroPointer();
    updateAmbientState();
    updateViewport();
  }

  try { applyMotion(); }
  catch (_) {
    root.classList.remove('has-motion');
    root.classList.add('motion-paused');
    paused = true;
    revealEverything();
  }
  if (reduced.addEventListener) reduced.addEventListener('change', applyMotion);
  else reduced.addListener(applyMotion);
  addEventListener('scroll', scheduleViewport, {passive: true});
  addEventListener('resize', scheduleViewport, {passive: true});
  addEventListener('pageshow', scheduleViewport);
  if (hero) {
    hero.addEventListener('pointermove', (event) => {
      if (paused || !finePointer.matches || event.pointerType === 'touch') return;
      const box = hero.getBoundingClientRect();
      if (!box.width || !box.height) return;
      pointerX = clamp(((event.clientX - box.left) / box.width - 0.5) * 24, -12, 12);
      pointerY = clamp(((event.clientY - box.top) / box.height - 0.5) * 24, -12, 12);
      if (!pointerFrame) pointerFrame = requestAnimationFrame(paintHeroPointer);
    }, {passive: true});
    hero.addEventListener('pointerleave', resetHeroPointer, {passive: true});
    hero.addEventListener('pointercancel', resetHeroPointer, {passive: true});
    if (finePointer.addEventListener) finePointer.addEventListener('change', resetHeroPointer);
    else finePointer.addListener(resetHeroPointer);
  }

  if (hasObserver && films.length) {
    try {
      const filmObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          entry.target.dataset.visible = String(entry.isIntersecting);
          playFilm(entry.target);
        });
      }, {threshold: 0.12});
      filmObserverActive = true;
      films.forEach((film) => filmObserver.observe(film));
    } catch (_) { filmObserverActive = false; updateFilmsWithoutObserver(); }
  }
  if (hasObserver && ambientNodes.length) {
    try {
      const ambientObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => ambientVisibility.set(entry.target, entry.isIntersecting));
        updateAmbientState();
      }, {threshold: 0.01});
      ambientObserverActive = true;
      ambientNodes.forEach((node) => ambientObserver.observe(node));
    } catch (_) { ambientObserverActive = false; updateAmbientWithoutObserver(); }
  }
  if (hasObserver && scrollScenes.length) {
    try {
      const sceneObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) activeScenes.add(entry.target);
          else {
            activeScenes.delete(entry.target);
            const endpoint = paused || entry.boundingClientRect.top < 0 ? '1' : '0';
            entry.target.style.setProperty('--scene-progress', endpoint);
            if (windowStages.has(entry.target)) entry.target.style.setProperty('--window-progress', endpoint);
          }
        });
        scheduleViewport();
      }, {rootMargin: '15% 0px 15% 0px', threshold: 0});
      sceneObserverActive = true;
      scrollScenes.forEach((scene) => sceneObserver.observe(scene));
    } catch (_) { sceneObserverActive = false; scheduleViewport(); }
  }
  navigator.connection?.addEventListener?.('change', () => films.forEach(playFilm));
  document.addEventListener('visibilitychange', () => {
    films.forEach(playFilm);
    updateAmbientState();
    if (document.hidden) resetHeroPointer();
    if (!document.hidden) { updateViewport(); refreshEventStatus(); }
  });

  // Native dialogs provide focus containment; only page scrolling is managed here.
  let savedOverflow = null;
  function syncDialogScroll() {
    if (document.querySelector('dialog[open]')) {
      if (!savedOverflow) savedOverflow = [root.style.overflow, document.body.style.overflow];
      root.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else if (savedOverflow) {
      [root.style.overflow, document.body.style.overflow] = savedOverflow;
      savedOverflow = null;
    }
  }
  const menu = document.getElementById('nav-dialog');
  const menuButton = document.querySelector('.menu-toggle');
  const languageSwitches = [...document.querySelectorAll('details.language-switch')];
  const menuLinks = [...document.querySelectorAll('[data-menu-image]')];
  const menuScenes = [...document.querySelectorAll('.menu-scene-image[data-menu-scene]')];
  let menuCloseTimer = 0;
  let menuOpenFrame = 0;
  let menuSceneFrame = 0;
  let menuSceneRequest = 0;
  let restoreMenuFocus = true;
  function selectMenuScene(link) {
    if (!link) return;
    const name = link.dataset.menuImage;
    const selected = menuScenes.find((scene) => scene.dataset.menuScene === name);
    if (!selected) return;
    if (!finePointer.matches && innerWidth <= 760) {
      menuLinks.forEach((item) => item.classList.toggle('is-active', item === link));
      menuScenes.forEach((scene) => scene.classList.toggle('is-active', scene === selected));
      return;
    }
    const request = ++menuSceneRequest;
    const picture = selected.matches('img') ? selected : selected.querySelector('img');
    const show = () => {
      if (request !== menuSceneRequest) return;
      menuLinks.forEach((item) => item.classList.toggle('is-active', item === link));
      menuScenes.forEach((scene) => scene.classList.toggle('is-active', scene === selected));
    };
    if (!picture) { show(); return; }
    picture.loading = 'eager';
    if (picture.complete && picture.naturalWidth) { show(); return; }
    // Preserve the previous photograph until the next one is available.
    if (picture.decode) picture.decode().then(show).catch(() => {});
    else picture.addEventListener('load', show, {once: true});
  }
  function updateMenuSceneFromScroll() {
    menuSceneFrame = 0;
    if (!menu?.open || finePointer.matches || !menuLinks.length) return;
    const body = menu.querySelector('.menu-body') || menu;
    const box = body.getBoundingClientRect();
    const targetY = clamp((box.top + box.bottom) / 2, 120, innerHeight * 0.55);
    let nearest = null;
    let distance = Infinity;
    menuLinks.forEach((link) => {
      const rect = link.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= innerHeight) return;
      const delta = Math.abs((rect.top + rect.bottom) / 2 - targetY);
      if (delta < distance) { nearest = link; distance = delta; }
    });
    if (nearest) selectMenuScene(nearest);
  }
  function queueMenuScene() {
    if (!menuSceneFrame) menuSceneFrame = requestAnimationFrame(updateMenuSceneFromScroll);
  }
  menuLinks.forEach((link) => {
    link.addEventListener('pointerenter', () => { if (finePointer.matches) selectMenuScene(link); });
    link.addEventListener('focus', () => selectMenuScene(link));
    link.addEventListener('touchstart', () => selectMenuScene(link), {passive: true});
  });
  menu?.addEventListener('scroll', queueMenuScene, {passive: true});
  function closeLanguages() { languageSwitches.forEach((details) => { details.open = false; }); }
  function cleanMenu() {
    clearTimeout(menuCloseTimer);
    cancelAnimationFrame(menuOpenFrame);
    cancelAnimationFrame(menuSceneFrame);
    menuSceneFrame = 0;
    menuSceneRequest += 1;
    menu?.classList.remove('is-open', 'is-closing', 'is-navigating');
    menuButton?.setAttribute('aria-expanded', 'false');
    syncDialogScroll();
    if (restoreMenuFocus) focusWithoutScroll(menuButton);
  }
  function finishMenuClose() {
    clearTimeout(menuCloseTimer);
    if (menu?.open) menu.close();
    cleanMenu();
  }
  function closeMenu({immediate = false, restoreFocus = true} = {}) {
    if (!menu?.open) return;
    restoreMenuFocus = restoreFocus;
    cancelAnimationFrame(menuOpenFrame);
    menu.classList.remove('is-open');
    menu.classList.add('is-closing');
    menuButton?.setAttribute('aria-expanded', 'false');
    clearTimeout(menuCloseTimer);
    if (immediate || paused) finishMenuClose();
    else menuCloseTimer = setTimeout(finishMenuClose, 180);
  }
  function openMenu() {
    if (!menu) return;
    clearTimeout(menuCloseTimer);
    restoreMenuFocus = true;
    closeLanguages();
    menu.classList.remove('is-open', 'is-closing', 'is-navigating');
    if (!menu.open) menu.showModal();
    menuButton?.setAttribute('aria-expanded', 'true');
    syncDialogScroll();
    selectMenuScene(menuLinks.find((link) => link.hasAttribute('aria-current')) || menuLinks[0]);
    menu.getBoundingClientRect();
    menuOpenFrame = requestAnimationFrame(() => {
      if (menu.open) menu.classList.add('is-open');
    });
  }
  menuButton?.addEventListener('click', () => {
    if (menu?.open) closeMenu();
    else openMenu();
  });
  menu?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeMenu();
  });
  menu?.addEventListener('close', cleanMenu);
  menu?.addEventListener('transitionend', (event) => {
    if (event.target === menu && event.propertyName === 'opacity' && menu.classList.contains('is-closing')) {
      finishMenuClose();
    }
  });
  menu?.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link) return;
    // Internal links are closed after capturing the reading position.
    if (link.target || reduced.matches || link.hasAttribute('data-no-transition') || link.getAttribute('href')?.startsWith('#')) {
      closeMenu({immediate: true, restoreFocus: false});
    }
  });
  addEventListener('resize', queueMenuScene, {passive: true});
  languageSwitches.forEach((details) => {
    details.addEventListener('toggle', () => {
      if (details.open) languageSwitches.forEach((other) => { if (other !== details) other.open = false; });
    });
  });
  document.addEventListener('click', (event) => {
    languageSwitches.forEach((details) => { if (!details.contains(event.target)) details.open = false; });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const details = languageSwitches.find((item) => item.open);
    if (details) {
      details.open = false;
      focusWithoutScroll(details.querySelector('summary'));
      event.preventDefault();
    }
  });

  document.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', () => {
      const dialog = document.getElementById(button.dataset.close);
      if (dialog === menu) closeMenu();
      else if (dialog === gallery) closeGallery();
      else if (dialog?.open) dialog.close();
    });
  });
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog && dialog !== menu) {
        if (dialog === gallery) closeGallery();
        else dialog.close();
      }
    });
    dialog.addEventListener('close', syncDialogScroll);
  });

  const gallery = document.getElementById('gallery-dialog');
  const galleryImage = gallery?.querySelector('#gallery-image, img');
  const galleryItems = Array.isArray(config.gallery) ? config.gallery : [];
  let galleryIndex = 0;
  let displayedIndex = 0;
  let galleryGroup = galleryItems.map((_, index) => index);
  let galleryOpener = null;
  let galleryReturnFocus = null;
  let photoRequest = 0;
  let photoMotion = null;
  let previousPhoto = null;
  let touchStart = null;
  let galleryTransition = null;
  let galleryTransitionCleanup = null;
  let galleryOperation = 0;

  function imageInView(image) {
    if (!image?.isConnected || !image.getClientRects().length || image.closest('[hidden]')) return false;
    const box = image.getBoundingClientRect();
    return box.width > 4 && box.height > 4 && box.bottom > 0 && box.top < innerHeight;
  }
  function clearPhotoMotion() {
    photoMotion?.cancel();
    photoMotion = null;
    previousPhoto?.remove();
    previousPhoto = null;
  }
  function preloadNext(index) {
    if (navigator.connection?.saveData || galleryGroup.length < 2) return;
    const next = new Image();
    next.decoding = 'async';
    const groupIndex = galleryGroup.indexOf(index);
    next.src = galleryItems[galleryGroup[(groupIndex + 1) % galleryGroup.length]].src;
  }
  function loadPhoto(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => {
        const decoded = image.decode ? image.decode().catch(() => {}) : Promise.resolve();
        decoded.then(() => image.naturalWidth ? resolve(image) : reject(new Error('Unavailable image')));
      };
      image.onerror = reject;
      image.src = src;
    });
  }
  function commitPhoto(index, source) {
    const item = galleryItems[index];
    galleryImage.loading = 'eager';
    galleryImage.src = source || item.src;
    galleryImage.alt = item.alt || '';
    displayedIndex = index;
    const caption = document.getElementById('gallery-caption');
    const count = document.getElementById('gallery-count');
    if (caption) caption.textContent = item.caption || item.alt || '';
    if (count) {
      const current = galleryGroup.indexOf(index) + 1;
      const total = galleryGroup.length;
      count.textContent = config.lang === 'en' ? `${current} of ${total}`
        : config.lang === 'uz' ? `${total} tadan ${current}` : `${current} из ${total}`;
    }
    preloadNext(index);
  }
  function showPhoto(index, {immediate = false, preview = '', direction = 1} = {}) {
    if (!gallery || !galleryImage || !galleryItems.length) return;
    galleryIndex = galleryGroup.includes(index) ? index : galleryGroup[0];
    const targetIndex = galleryIndex;
    const request = ++photoRequest;
    clearPhotoMotion();
    if (immediate) commitPhoto(targetIndex, preview);
    gallery.setAttribute('aria-busy', 'true');
    loadPhoto(galleryItems[targetIndex].src).then((loaded) => {
      if (request !== photoRequest || !gallery.open) return;
      gallery.removeAttribute('aria-busy');
      if (immediate || paused || !galleryImage.animate) {
        galleryImage.width = loaded.naturalWidth;
        galleryImage.height = loaded.naturalHeight;
        galleryImage.src = loaded.src;
        if (!immediate) commitPhoto(targetIndex);
        return;
      }
      previousPhoto = galleryImage.cloneNode(false);
      previousPhoto.removeAttribute('id');
      previousPhoto.removeAttribute('style');
      previousPhoto.className = 'gallery-previous';
      previousPhoto.alt = '';
      previousPhoto.setAttribute('aria-hidden', 'true');
      galleryImage.parentElement.prepend(previousPhoto);
      galleryImage.width = loaded.naturalWidth;
      galleryImage.height = loaded.naturalHeight;
      commitPhoto(targetIndex);
      const ghost = previousPhoto;
      photoMotion = animateElement(galleryImage, [
        {clipPath: direction > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', transform: `translateX(${direction > 0 ? 2 : -2}%)`},
        {clipPath: 'inset(0)', transform: 'none'}
      ], {duration: 230});
      photoMotion?.finished.catch(() => {}).finally(() => {
        ghost.remove();
        if (previousPhoto === ghost) previousPhoto = null;
      });
    }).catch(() => {
      if (request !== photoRequest) return;
      galleryIndex = displayedIndex;
      gallery.removeAttribute('aria-busy');
    });
  }
  function runGalleryTransition(source, update, destination) {
    galleryTransition?.skipTransition();
    galleryTransitionCleanup?.();
    window.__darchaSkipActiveTransition?.();
    window.DarchaNavigation?.clear();
    const operation = ++galleryOperation;
    const simple = () => {
      if (operation !== galleryOperation) return;
      update();
      const target = destination?.();
      if (target && gallery?.open) animateElement(target, [
        {clipPath: 'inset(2% 2% 2% 2%)', transform: 'translateY(6px)'},
        {clipPath: 'inset(0)', transform: 'none'}
      ], {duration: 220});
    };
    if (paused || !document.startViewTransition || !imageInView(source) || !source.complete) {
      simple();
      return;
    }
    let target = null;
    let updated = false;
    const sourceName = source.style.viewTransitionName;
    let targetName = '';
    const cleanup = () => {
      if (operation !== galleryOperation) return;
      source.style.viewTransitionName = sourceName;
      if (target) target.style.viewTransitionName = targetName;
      if (operation === galleryOperation) {
        delete root.dataset.transitionKind;
        root.style.removeProperty('--darcha-photo-fit');
      }
      galleryTransitionCleanup = null;
    };
    galleryTransitionCleanup = cleanup;
    source.style.viewTransitionName = 'darcha-photo';
    root.dataset.transitionKind = 'gallery';
    root.style.setProperty('--darcha-photo-fit', 'contain');
    try {
      const transition = document.startViewTransition(() => {
        source.style.viewTransitionName = sourceName;
        if (operation !== galleryOperation) return;
        update();
        updated = true;
        target = destination?.();
        if (imageInView(target)) {
          targetName = target.style.viewTransitionName;
          target.style.viewTransitionName = 'darcha-photo';
        }
      });
      galleryTransition = transition;
      transition.ready.catch(() => { if (!updated) simple(); });
      transition.finished.catch(() => {}).finally(() => {
        cleanup();
        if (galleryTransition === transition) galleryTransition = null;
      });
    } catch (_) {
      cleanup();
      simple();
    }
  }
  function closeGallery({immediate = false} = {}) {
    if (!gallery?.open) return;
    clearPhotoMotion();
    photoRequest += 1;
    if (galleryOpener?.closest('[data-room-browser]')) {
      try { window.DarchaRooms?.revealGalleryIndex?.(displayedIndex); } catch (_) {}
    }
    const buttons = [...document.querySelectorAll('[data-gallery]')];
    const matching = buttons.find((button) => Number(button.dataset.gallery) === displayedIndex && imageInView(button.querySelector('img')));
    const target = matching?.querySelector('img');
    galleryReturnFocus = matching || galleryOpener;
    const close = () => { gallery.close(); syncDialogScroll(); };
    if (immediate) { galleryTransition?.skipTransition(); galleryTransitionCleanup?.(); galleryOperation += 1; close(); }
    else runGalleryTransition(galleryImage, close, () => target);
  }
  function stepPhoto(direction) {
    if (!galleryGroup.length) return;
    galleryTransition?.skipTransition();
    const position = galleryGroup.indexOf(galleryIndex);
    showPhoto(galleryGroup[(position + direction + galleryGroup.length) % galleryGroup.length], {direction});
  }
  if (gallery && galleryImage && galleryItems.length) {
    document.addEventListener('click', (event) => {
      const button = event.target instanceof Element ? event.target.closest('[data-gallery]') : null;
      if (!button || event.defaultPrevented) return;
      const index = Number(button.dataset.gallery);
      if (!Number.isInteger(index) || !galleryItems[index]) return;
      const group = (button.dataset.galleryGroup || '').split(',').filter(Boolean).map(Number)
        .filter((n) => Number.isInteger(n) && galleryItems[n]);
      galleryGroup = group.length && group.includes(index) ? [...new Set(group)] : galleryItems.map((_, n) => n);
      galleryOpener = button;
      galleryReturnFocus = button;
      const source = button.querySelector('img');
      const open = () => {
        if (source?.naturalWidth) { galleryImage.width = source.naturalWidth; galleryImage.height = source.naturalHeight; }
        if (!gallery.open) gallery.showModal();
        syncDialogScroll();
        showPhoto(index, {immediate: true, preview: source?.currentSrc || source?.src || ''});
        ['gallery-prev', 'gallery-next'].forEach((id) => {
          const control = document.getElementById(id);
          if (control) control.disabled = galleryGroup.length < 2;
        });
      };
      runGalleryTransition(source, open, () => galleryImage);
    });
    document.getElementById('gallery-prev')?.addEventListener('click', () => stepPhoto(-1));
    document.getElementById('gallery-next')?.addEventListener('click', () => stepPhoto(1));
    gallery.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        stepPhoto(event.key === 'ArrowRight' ? 1 : -1);
      }
    });
    gallery.addEventListener('cancel', (event) => { event.preventDefault(); closeGallery(); });
    gallery.addEventListener('close', () => {
      photoRequest += 1;
      clearPhotoMotion();
      gallery.removeAttribute('aria-busy');
      touchStart = null;
      focusWithoutScroll(galleryReturnFocus);
    });
    galleryImage.addEventListener('touchstart', (event) => {
      touchStart = event.touches.length === 1
        ? {x: event.touches[0].clientX, y: event.touches[0].clientY} : null;
    }, {passive: true});
    galleryImage.addEventListener('touchend', (event) => {
      const touch = event.changedTouches[0];
      if (!touchStart || !touch) return;
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) stepPhoto(dx < 0 ? 1 : -1);
      touchStart = null;
    }, {passive: true});
    galleryImage.addEventListener('touchcancel', () => { touchStart = null; }, {passive: true});
  }

  document.querySelectorAll('.space-track').forEach((track) => {
    const section = track.closest('section') || track.parentElement;
    const previous = section.querySelector('[data-track-prev]');
    const next = section.querySelector('[data-track-next]');
    const position = section.querySelector('.track-position');
    const count = section.querySelector('[data-track-count]');
    const progress = section.querySelector('.track-progress > span');
    const photos = [...track.querySelectorAll('.gallery-photo')];
    let trackFrame = 0;
    let drag = null;
    let suppressClickUntil = 0;
    function updateTrack() {
      trackFrame = 0;
      const max = Math.max(0, track.scrollWidth - track.clientWidth);
      if (previous) previous.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = max - track.scrollLeft <= 2;
      const fraction = max ? clamp(track.scrollLeft / max, 0, 1) : 1;
      if (progress) progress.style.transform = `scaleX(${fraction.toFixed(4)})`;
      const bounds = track.getBoundingClientRect();
      const styles = getComputedStyle(track);
      const paddingValue = styles.scrollPaddingInlineStart || styles.scrollPaddingLeft || '0';
      const paddingNumber = parseFloat(paddingValue) || 0;
      const scrollPadding = paddingValue.endsWith('%') ? paddingNumber * track.clientWidth / 100 : paddingNumber;
      let active = 0;
      let nearest = Infinity;
      photos.forEach((photo, index) => {
        const box = photo.getBoundingClientRect();
        const distance = Math.abs(box.left - bounds.left - track.clientLeft - scrollPadding);
        if (distance < nearest) { active = index; nearest = distance; }
      });
      // Wide desktop frames can show two whole photographs. Use the snap
      // position, not their relative widths, and identify the last frame at
      // the track's end instead of leaving the count on the penultimate one.
      if (max > 2 && max - track.scrollLeft <= 2) active = photos.length - 1;
      const caption = photos[active]?.querySelector('figcaption')?.textContent?.trim();
      if (position && caption && position.textContent !== caption) position.textContent = caption;
      if (count) count.textContent = config.lang === 'en' ? `${active + 1} of ${photos.length}`
        : config.lang === 'uz' ? `${photos.length} tadan ${active + 1}` : `${active + 1} из ${photos.length}`;
    }
    function queueTrack() { if (!trackFrame) trackFrame = requestAnimationFrame(updateTrack); }
    function step(direction) {
      const max = Math.max(0, track.scrollWidth - track.clientWidth);
      const current = clamp(track.scrollLeft, 0, max);
      const trackBox = track.getBoundingClientRect();
      const styles = getComputedStyle(track);
      const paddingValue = styles.scrollPaddingInlineStart || styles.scrollPaddingLeft || '0';
      const paddingNumber = parseFloat(paddingValue) || 0;
      const scrollPadding = paddingValue.endsWith('%') ? paddingNumber * track.clientWidth / 100 : paddingNumber;
      const positions = [0, max, ...Array.from(track.querySelectorAll('.gallery-photo'), (photo) =>
        clamp(photo.getBoundingClientRect().left - trackBox.left - track.clientLeft + track.scrollLeft - scrollPadding, 0, max)
      )].sort((a, b) => a - b).reduce((offsets, position) => {
        if (!offsets.length || position - offsets[offsets.length - 1] > 2) offsets.push(position);
        return offsets;
      }, []);
      const target = direction > 0
        ? positions.find((position) => position > current + 2) ?? max
        : positions.slice().reverse().find((position) => position < current - 2) ?? 0;
      track.scrollTo({
        left: target,
        behavior: paused ? 'auto' : 'smooth'
      });
    }
    previous?.addEventListener('click', () => step(-1));
    next?.addEventListener('click', () => step(1));
    if (!track.hasAttribute('tabindex')) track.tabIndex = 0;
    track.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    });
    // Touch keeps the browser's native pan and inertia. Mouse users can grab
    // the photographs without accidentally opening the lightbox after a drag.
    track.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0 || !finePointer.matches) return;
      drag = {id: event.pointerId, x: event.clientX, y: event.clientY, left: track.scrollLeft, active: false};
    });
    track.addEventListener('pointermove', (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.active && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
        drag.active = true;
        track.setPointerCapture(event.pointerId);
        track.classList.add('is-dragging');
      }
      if (!drag.active) return;
      event.preventDefault();
      track.scrollLeft = drag.left - dx;
    });
    function finishDrag() {
      if (drag?.active) suppressClickUntil = performance.now() + 350;
      drag = null;
      track.classList.remove('is-dragging');
    }
    track.addEventListener('pointerup', finishDrag);
    track.addEventListener('pointercancel', finishDrag);
    track.addEventListener('lostpointercapture', finishDrag);
    track.addEventListener('pointerleave', () => { if (!drag?.active) drag = null; });
    track.addEventListener('dragstart', (event) => event.preventDefault());
    track.addEventListener('click', (event) => {
      if (performance.now() >= suppressClickUntil) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);
    track.addEventListener('scroll', queueTrack, {passive: true});
    track.addEventListener('load', queueTrack, true);
    addEventListener('resize', queueTrack, {passive: true});
    if ('ResizeObserver' in window) new ResizeObserver(queueTrack).observe(track);
    document.fonts?.ready.then(queueTrack);
    updateTrack();
  });

  const filters = [...document.querySelectorAll('[data-filter]')];
  const eventRows = [...document.querySelectorAll('[data-event-type]')];
  const originalEventTypes = new Map(eventRows.map((row) => [row, row.dataset.eventType]));
  let activeFilter = filters.find((button) => button.classList.contains('is-active'))?.dataset.filter || 'all';
  function applyEventFilter() {
    let visible = 0;
    eventRows.forEach((row) => {
      const archivedOnHome = row.closest('[data-home-events]') && row.dataset.eventType === 'archive';
      row.hidden = Boolean(archivedOnHome || (activeFilter !== 'all' && row.dataset.eventType !== activeFilter));
      if (!row.hidden) visible += 1;
    });
    const empty = document.querySelector('.empty-state');
    if (empty) empty.hidden = visible !== 0;
  }
  function refreshEventStatus() {
    const now = Date.now();
    let archiveChanged = false;
    eventRows.forEach((row) => {
      const end = Date.parse(row.dataset.eventEnd || '');
      if (Number.isFinite(end)) {
        row.dataset.eventType = end <= now ? 'archive' : originalEventTypes.get(row) === 'ongoing' ? 'ongoing' : 'upcoming';
      }
      if (row.dataset.eventType === 'archive' && row.closest('[data-v5-event-group="current"]')) {
        const archive = document.querySelector('[data-v5-event-group="archive"]');
        if (archive) { archive.append(row); archiveChanged = true; }
      }
      const badge = row.querySelector('[data-archive-badge]');
      if (badge) badge.hidden = row.dataset.eventType !== 'archive';
    });
    if (archiveChanged) {
      const archive = document.querySelector('[data-v5-event-group="archive"]');
      const byDate = (row) => Date.parse(row.dataset.eventDate || row.dataset.eventEnd || '') || 0;
      const ordered = [...archive.querySelectorAll('[data-event-type]')].sort((a, b) => byDate(b) - byDate(a));
      archive.append(...ordered);
    }
    document.querySelectorAll('.event-status[data-end]').forEach((badge) => {
      if (Date.parse(badge.dataset.end) <= now && badge.dataset.endedLabel) badge.textContent = badge.dataset.endedLabel;
    });
    document.querySelectorAll('[data-ticket-end]').forEach((box) => {
      if (Date.parse(box.dataset.ticketEnd) <= now && (box.matches('.vp-ticket-note') || box.querySelector('a[href*="tickets"], a[href*="ticketon"]'))) {
        box.hidden = true;
        const note = box.nextElementSibling;
        if (note?.matches('.vp-ticket-note')) note.hidden = true;
      }
    });
    document.querySelectorAll('[data-count]').forEach((count) => {
      const key = count.dataset.count;
      count.textContent = String(eventRows.filter((row) => key === 'all' || row.dataset.eventType === key).length);
    });
    applyEventFilter();
    document.dispatchEvent(new Event('darcha:programme-updated'));
  }
  filters.forEach((button) => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filters.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    applyEventFilter();
  }));
  refreshEventStatus();

  // Programme filtering preserves real poster geometry and ordinary sections.
  const programmeBrowser = document.querySelector('[data-programme-browser]');
  if (programmeBrowser) {
    const buttons = [...programmeBrowser.querySelectorAll('[data-programme-filter]')];
    const sections = [...programmeBrowser.querySelectorAll('[data-programme-section]')];
    const status = programmeBrowser.querySelector('[data-programme-status]');
    let selected = 'all';
    const cards = () => [...programmeBrowser.querySelectorAll('.vp-poster-card')];
    function updateProgramme(animate = false) {
      const before = new Map();
      if (animate && !paused) cards().forEach((card) => {
        if (card.getClientRects().length) before.set(card, card.getBoundingClientRect());
        localMotions.get(card)?.cancel();
      });
      sections.forEach((section) => { section.hidden = selected !== 'all' && section.dataset.programmeSection !== selected; });
      const all = cards();
      const currentCount = all.filter((card) => card.dataset.eventType !== 'archive').length;
      const counts = {all: all.length, current: currentCount, archive: all.length - currentCount};
      buttons.forEach((button) => {
        const active = button.dataset.programmeFilter === selected;
        button.setAttribute('aria-pressed', String(active));
        button.classList.toggle('is-active', active);
      });
      programmeBrowser.querySelectorAll('[data-programme-count]').forEach((node) => {
        node.textContent = String(counts[node.dataset.programmeCount] || 0);
      });
      if (status) status.textContent = `${status.dataset.label || ''}: ${counts[selected]}`;
      if (!animate || paused) return;
      all.forEach((card) => {
        if (!card.getClientRects().length) return;
        const box = card.getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight) return;
        delete card.dataset.pending;
        showReveal(card);
        const previous = before.get(card);
        if (previous) {
          const dx = previous.left - box.left, dy = previous.top - box.top;
          if (Math.abs(dx) + Math.abs(dy) < 1) return;
          animateElement(card, [{transform: `translate(${dx}px,${dy}px)`}, {transform: 'none'}], {duration: 260});
        } else {
          animateElement(card, [{transform: 'translateY(12px)', clipPath: 'inset(0 0 5% 0)'}, {transform: 'none', clipPath: 'inset(0)'}], {duration: 220});
        }
      });
    }
    buttons.forEach((button) => {
      const controls = button.closest('[data-programme-controls]') || button.parentElement;
      if (controls) controls.hidden = false;
      button.addEventListener('click', () => {
        if (selected === button.dataset.programmeFilter) return;
        selected = button.dataset.programmeFilter;
        updateProgramme(true);
      });
    });
    updateProgramme();
    document.addEventListener('darcha:programme-updated', () => updateProgramme());
    window.DarchaProgramme = {
      capture: () => selected,
      restore: (value) => { if (['all','current','archive'].includes(value)) { selected = value; updateProgramme(); } }
    };
  }

  // One illustration accompanies the relevant chapter. Inline photographs are
  // the complete fallback on small screens and when scripting is unavailable.
  const readingControllers = [];
  document.querySelectorAll('[data-reading-story]').forEach((story, storyIndex) => {
    const chapters = [...story.querySelectorAll('[data-reading-chapter]')];
    const frames = [...story.querySelectorAll('[data-reading-frame]')];
    if (!chapters.length || !frames.length) return;
    const desktopReading = matchMedia('(min-width:1001px)');
    let current = 0, requested = 0, request = 0, frame = 0;
    let inView = true;
    function show(index, immediate = false) {
      index = Math.max(0, Math.min(frames.length - 1, index));
      if (requested === index && !immediate) return;
      requested = index;
      const token = ++request;
      const image = frames[index].querySelector('img');
      if (image) image.loading = 'eager';
      const present = () => {
        if (token !== request) return;
        current = index;
        frames.forEach((node, i) => { node.hidden = i !== index; });
        if (!immediate && !paused && image) animateElement(image, [
          {clipPath:'inset(0 0 6% 0)',transform:'translateY(6px)'},
          {clipPath:'inset(0)',transform:'none'}
        ], {duration:220});
      };
      if (immediate || !image || (image.complete && image.naturalWidth)) present();
      else if (image.decode) image.decode().then(present).catch(() => {
        if (token !== request) return;
        // A decode can be interrupted without a failed download; retain the
        // previous frame and permit the same chapter to request it again.
        if (image.complete && image.naturalWidth) present();
        else requested = -1;
      });
      else {
        image.addEventListener('load', present, {once:true});
        image.addEventListener('error', () => { if (token === request) requested = -1; }, {once:true});
      }
    }
    function paint(immediate = false) {
      frame = 0;
      if (!desktopReading.matches || !inView) return;
      const line = (header?.offsetHeight || 72) + innerHeight * .26;
      let index = 0;
      chapters.forEach((chapter, i) => { if (chapter.getBoundingClientRect().top <= line) index = i; });
      show(index, immediate);
    }
    function queue() { if (!frame) frame = requestAnimationFrame(() => paint()); }
    story.dataset.readingReady = 'true';
    show(0, true);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) queue();
      }, {rootMargin:'20% 0px'}).observe(story);
    }
    addEventListener('scroll', queue, {passive:true});
    addEventListener('resize', queue, {passive:true});
    desktopReading.addEventListener('change', queue);
    document.addEventListener('darcha:reading-restored', () => { inView = true; paint(true); });
    readingControllers.push({
      capture: () => ({key:story.dataset.readingStory || String(storyIndex), index:current}),
      restore: (state) => { if (state?.key === (story.dataset.readingStory || String(storyIndex))) show(Number(state.index) || 0, true); }
    });
  });
  window.DarchaReading = {
    capture: () => readingControllers.map((controller) => controller.capture()),
    restore: (states) => { if (Array.isArray(states)) readingControllers.forEach((controller) => states.forEach(controller.restore)); }
  };

  let toastTimer = 0;
  function toast(message) {
    const node = document.querySelector('.toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('is-visible'), 2600);
  }
  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        toast(config.copied || button.dataset.copy);
      } catch (_) {
        toast([config.copyFallback, button.dataset.copy].filter(Boolean).join(': '));
      }
    });
  });

  // Static documents keep native links, history and loading. Names are applied
  // just for a particular transition, so repeated photographs never collide.
  let arrival = window.__darchaNavigation || null;
  let arrivalConsumed = false;
  let outgoingEntry = null;
  let transitionGeneration = 0;
  const transitionNames = new Map();
  const copySelector = 'h1,h2,h3,p,address,dt,dd,.button>span:first-child,.text-link>span,.v5-room-tab-title,.v5-footer nav a,.v5-footer-bottom>a';
  let fallbackFor = '';
  let pendingDeparture = false;
  let departureTimer = 0;
  let departureHref = '';
  let departureRule = null;
  let departureMotions = [];

  function clearDeparture(cancelled = false) {
    clearTimeout(departureTimer);
    departureTimer = 0;
    pendingDeparture = false;
    departureHref = '';
    departureMotions.forEach((motion) => motion?.cancel());
    departureMotions = [];
    departureRule?.remove();
    departureRule = null;
    delete root.dataset.navigationLeaving;
    outgoingEntry = null;
    if (cancelled) {
      try { sessionStorage.removeItem('darcha-transition'); } catch (_) {}
    }
  }

  function captureReadingPosition() {
    const probeRatio = .24;
    const readingLine = (header?.offsetHeight || 0) + innerHeight * probeRatio;
    const keyed = [...document.querySelectorAll('#main [data-section-key], footer[data-section-key]')];
    const sections = keyed.length ? keyed : [...document.querySelectorAll('#main section')];
    let section = sections.filter((node) => {
      const box = node.getBoundingClientRect();
      return box.top <= readingLine && box.bottom > readingLine;
    }).at(-1);
    if (!section) section = sections.find((node) => node.getBoundingClientRect().bottom > 0) || sections.at(-1);
    const box = section?.getBoundingClientRect();
    let rooms = null, details = null, reading = null, programme = null;
    try { rooms = window.DarchaRooms?.capture?.() || null; } catch (_) {}
    try { details = window.DarchaDetails?.capture?.() || null; } catch (_) {}
    try { reading = window.DarchaReading?.capture?.() || null; } catch (_) {}
    try { programme = window.DarchaProgramme?.capture?.() || null; } catch (_) {}
    return {
      page: root.dataset.page,
      top: scrollY < 60,
      bottom: scrollY > 0 && root.scrollHeight - innerHeight - scrollY < 4,
      section: section?.dataset.sectionKey || '', id: section?.id || '',
      index: section ? sections.indexOf(section) : 0,
      fraction: box ? clamp((readingLine - box.top) / Math.max(1, box.height), 0, 1) : 0,
      probeRatio, documentFraction: scrollY / Math.max(1, root.scrollHeight - innerHeight),
      rooms, details, reading, programme
    };
  }
  function settleNavigationReveal(node) {
    delete node.dataset.pending;
    node.dataset.navigationSettled = '';
    showReveal(node);
  }
  function settleVisibleNavigationContent() {
    revealNodes.forEach((node) => {
      const box = node.getBoundingClientRect();
      if (box.width > 0 && box.height > 0 && box.bottom > 0 && box.top < innerHeight) settleNavigationReveal(node);
    });
  }
  function restoreReadingPosition(state) {
    if (!state || state.page !== root.dataset.page) return;
    try { if (state.rooms) window.DarchaRooms?.restore?.(state.rooms); } catch (_) {}
    try { if (state.details) window.DarchaDetails?.restore?.(state.details); } catch (_) {}
    try { if (state.reading) window.DarchaReading?.restore?.(state.reading); } catch (_) {}
    try { if (state.programme) window.DarchaProgramme?.restore?.(state.programme); } catch (_) {}
    const sections = [...document.querySelectorAll('#main [data-section-key], footer[data-section-key]')];
    let section = state.section ? sections.find((node) => node.dataset.sectionKey === state.section) : null;
    if (!section && state.id) section = document.getElementById(state.id);
    if (!section) section = (sections.length ? sections : [...document.querySelectorAll('#main section')])[state.index];
    const readingLine = (header?.offsetHeight || 0) + innerHeight * (Number(state.probeRatio) || .24);
    const box = section?.getBoundingClientRect();
    const next = state.top ? 0 : state.bottom ? root.scrollHeight - innerHeight : box
      ? scrollY + box.top + clamp(Number(state.fraction) || 0, 0, 1) * box.height - readingLine
      : (Number(state.documentFraction) || 0) * Math.max(0, root.scrollHeight - innerHeight);
    window.scrollTo({top: Math.max(0, next), left: 0, behavior: 'instant'});
    if (section?.matches('.reveal')) settleNavigationReveal(section);
    section?.querySelectorAll('.reveal').forEach(settleNavigationReveal);
  }
  window.__darchaPrepareArrival = (resumed = false, allowPartial = false) => {
    if (document.readyState === 'loading') return false;
    const next = window.__darchaNavigation || null;
    if (next !== arrival) { arrival = next; arrivalConsumed = false; }
    if (resumed) {
      arrivalConsumed = true;
      closeLanguages();
      closeMenu({immediate: true, restoreFocus: false});
      if (gallery?.open) closeGallery({immediate: true});
      syncDialogScroll();
    }
    if (!arrivalConsumed && arrival?.kind === 'language') {
      const needsRooms = Array.isArray(arrival.reading?.rooms) && arrival.reading.rooms.length > 0;
      if (needsRooms && !window.DarchaRooms?.restore && !allowPartial) return false;
      root.dataset.readingRestoring = '';
      try { restoreReadingPosition(arrival.reading); } catch (_) {}
      requestAnimationFrame(() => requestAnimationFrame(() => {
        delete root.dataset.readingRestoring;
      }));
      arrivalConsumed = true;
    }
    if (arrival || resumed || root.hasAttribute('data-navigation-arrival')) settleVisibleNavigationContent();
    updateViewport();
    document.dispatchEvent(new Event('darcha:reading-restored'));
    return true;
  };

  function visibleArea(node) {
    if (!node?.getClientRects().length || node.closest('[hidden]')) return 0;
    const box = node.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return 0;
    const width = Math.max(0, Math.min(innerWidth, box.right) - Math.max(0, box.left));
    const height = Math.max(0, Math.min(innerHeight, box.bottom) - Math.max(0, box.top));
    return width * height;
  }
  function scopeOf(node) { return node.closest('[data-section-key]') || document.getElementById('main'); }
  function stableTransitionNode(node) { return !node.closest('[inert],.v9-room-transition-copy,.gallery-previous'); }
  function scopedNodes(scope, selector) {
    return [...scope.querySelectorAll(selector)].filter((node) => stableTransitionNode(node) && scopeOf(node) === scope);
  }
  function describeNode(node, selector) {
    const scope = scopeOf(node);
    if (!scope) return null;
    return {section:scope.dataset.sectionKey || '__main', index:scopedNodes(scope, selector).indexOf(node)};
  }
  function findDescribedNode(description, selector) {
    if (!description || !Number.isInteger(description.index) || description.index < 0) return null;
    const scope = description.section === '__main' ? document.getElementById('main')
      : [...document.querySelectorAll('[data-section-key]')].find((node) => node.dataset.sectionKey === description.section);
    return scope ? scopedNodes(scope, selector)[description.index] || null : null;
  }
  function captureLanguageGroups() {
    const main = document.getElementById('main');
    const scopes = [main,document.querySelector('footer[data-section-key]')].filter(Boolean);
    const copies = scopes.flatMap((scope) => [...scope.querySelectorAll(copySelector)])
      .filter((node) => stableTransitionNode(node) && visibleArea(node) > 0 &&
        node.getBoundingClientRect().bottom > (header?.offsetHeight || 0) && node.textContent.trim()).slice(0,12)
      .map((node) => describeNode(node, copySelector)).filter(Boolean);
    const stills = [...(main?.querySelectorAll('img') || [])]
      .filter((node) => stableTransitionNode(node) && visibleArea(node) > 1200 && node.complete && node.naturalWidth)
      .sort((a,b) => visibleArea(b) - visibleArea(a)).slice(0,4)
      .map((node) => ({...describeNode(node,'img'), src:node.currentSrc || node.src}));
    return {copies, stills};
  }
  function findSharedImage(asset, includeMenu = false) {
    if (!asset) return null;
    const scope = includeMenu && menu?.open ? menu : document.getElementById('main');
    const candidates = [...(scope?.querySelectorAll('[data-transition-asset]') || [])]
      .filter((node) => node.dataset.transitionAsset === asset && (!node.matches('.menu-scene-image') || node.classList.contains('is-active')))
      .map((node) => node.matches('img') ? node : node.querySelector('img'))
      .filter((image) => {
        const area = visibleArea(image);
        if (area < 2000) return false;
        const box = image.getBoundingClientRect();
        return area / (box.width * box.height) > .16 && image.complete && image.naturalWidth;
      });
    return candidates.sort((a,b) => visibleArea(b) - visibleArea(a))[0] || null;
  }
  function clearTransitionNames() {
    transitionGeneration += 1;
    transitionNames.forEach((saved, node) => {
      if (node.style.viewTransitionName === saved.name) node.style.viewTransitionName = saved.previous;
    });
    transitionNames.clear();
    root.style.removeProperty('--darcha-photo-fit');
  }
  function nameForTransition(node, name) {
    if (!node || transitionNames.has(node)) return;
    transitionNames.set(node, {name, previous:node.style.viewTransitionName});
    node.style.viewTransitionName = name;
  }
  function bindLanguageGroups(entry) {
    (entry.groups?.copies || []).slice(0,12).forEach((description, i) => {
      const node = findDescribedNode(description,copySelector);
      if (visibleArea(node)) nameForTransition(node,`darcha-copy-${i}`);
    });
    (entry.groups?.stills || []).slice(0,4).forEach((description, i) => {
      const image = findDescribedNode(description,'img');
      if (visibleArea(image) && image.complete && image.naturalWidth) nameForTransition(image,`darcha-still-${i}`);
    });
  }
  function pageEntryNodes() {
    const main = document.getElementById('main');
    const heading = [...(main?.querySelectorAll('h1') || [])].find((node) => visibleArea(node));
    const copy = [...(main?.querySelectorAll('.vp-lead,.vp-kitchen-opening-copy,.hero-bottom p,.vp-overline') || [])]
      .find((node) => visibleArea(node) && !heading?.contains(node));
    return [heading,copy].filter(Boolean);
  }
  function pageEntryMedia() {
    const main = document.getElementById('main');
    return [...(main?.querySelectorAll('figure img, .vp-page header img') || [])]
      .filter((image) => stableTransitionNode(image) && !image.closest('.home-hero') &&
        visibleArea(image) > 3200 && image.complete && image.naturalWidth)
      .sort((a,b) => visibleArea(b) - visibleArea(a))[0] || null;
  }
  function writeDeparture(entry) {
    try { sessionStorage.setItem('darcha-transition', JSON.stringify(entry)); } catch (_) {}
    return entry;
  }
  function makeEntry(url, kind, targetAsset = '') {
    const image = kind === 'page' ? findSharedImage(targetAsset,true) : null;
    return {
      state:'enter', kind, from:location.pathname, to:url.pathname, search:url.search, at:Date.now(),
      reading:kind === 'language' ? captureReadingPosition() : null,
      groups:kind === 'language' ? captureLanguageGroups() : null,
      media:image ? {asset:targetAsset,src:image.currentSrc || image.src,fit:getComputedStyle(image).objectFit === 'contain' ? 'contain' : 'cover'} : null
    };
  }
  function rememberNavigation(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!anchor || anchor.hasAttribute('download') || anchor.getAttribute('target')) return;
    const href = anchor.getAttribute('href')?.trim();
    if (pendingDeparture) {
      if (anchor.href === departureHref) { event.preventDefault(); return; }
      // A new deliberate same-tab action supersedes the brief departure.
      // External links and anchors must also cancel its scheduled navigation.
      clearDeparture(true);
    }
    if (!href || href.startsWith('#')) return;
    let url;
    try { url = new URL(anchor.href, location.href); } catch (_) { return; }
    if (!/^https?:$/.test(url.protocol) || url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) {
      if (anchor.closest('.language-switch, .menu-languages') || (!url.hash && anchor.closest('#nav-dialog'))) {
        event.preventDefault(); closeLanguages(); closeMenu();
      }
      return;
    }
    const segment = url.pathname.split('/').filter(Boolean).pop() || '';
    if (/\.[a-z\d]+$/i.test(segment) && !/\.html?$/i.test(segment)) return;
    if (anchor.type && !/^text\/html(?:;|$)/i.test(anchor.type)) return;
    window.__darchaSkipTransition = anchor.hasAttribute('data-no-transition');
    if (window.__darchaSkipTransition) return;
    const kind = anchor.closest('.language-switch,.menu-languages') ? 'language' : 'page';
    outgoingEntry = makeEntry(url,kind,anchor.dataset.transitionTarget || '');
    writeDeparture(outgoingEntry);
    if (paused || !anchor.animate || typeof location.assign !== 'function' || document.hidden || !event.cancelable) {
      closeLanguages();
      return;
    }
    event.preventDefault();
    pendingDeparture = true;
    departureHref = url.href;
    root.dataset.navigationLeaving = kind;
    const duration = kind === 'language' ? 210 : 185;
    // Schedule the real navigation before optional visual work. A missing
    // animation API or an interrupted effect cannot strand a working link.
    departureTimer = setTimeout(() => {
      closeLanguages();
      try { location.assign(url.href); }
      catch (_) { clearDeparture(true); }
    },duration);
    try {
      const box = anchor.getBoundingClientRect();
      const rule = document.createElement('span');
      rule.className = 'darcha-passage-rule';
      rule.setAttribute('aria-hidden','true');
      rule.style.left = `${clamp(box.left,16,Math.max(16,innerWidth - 126))}px`;
      rule.style.top = `${clamp(box.bottom + 5,8,innerHeight - 8)}px`;
      rule.style.width = `${Math.min(Math.max(110,box.width),innerWidth - 32)}px`;
      (anchor.closest('dialog[open]') || document.body).append(rule);
      departureRule = rule;
      departureMotions.push(animateElement(rule,[
        {transform:'scaleX(0)',opacity:1},
        {transform:'scaleX(1)',opacity:.4}
      ],{duration,fill:'both'}));
      departureMotions.push(animateElement(anchor,[
        {transform:'translateY(0)'},
        {transform:'translateY(-7px)'}
      ],{duration,fill:'both'}));
      const image = anchor.querySelector('img');
      if (image && !image.closest('.home-hero') && visibleArea(image)) {
        departureMotions.push(animateElement(image,[
          {clipPath:'inset(0 0 0 0)'},
          {clipPath:'inset(0 7% 0 0)'}
        ],{duration,fill:'both'}));
      }
    } catch (_) { /* The already scheduled native navigation still completes. */ }
  }
  document.addEventListener('click', rememberNavigation);

  window.DarchaNavigation = {
    depart(event) {
      if (paused || window.__darchaSkipTransition) return;
      let destination;
      try { if (event.activation?.entry?.url) destination = new URL(event.activation.entry.url); } catch (_) {}
      let entry = outgoingEntry;
      if (entry && destination && (entry.to !== destination.pathname || entry.search !== destination.search)) entry = null;
      if (!entry && destination && destination.origin === location.origin) {
        const returningAsset = arrival?.from === destination.pathname ? arrival.media?.asset || '' : '';
        entry = makeEntry(destination,'page',returningAsset);
      }
      if (!entry) return;
      outgoingEntry = null;
      // Language selection from the menu returns to the same underlying scene.
      if (entry.kind === 'language' && menu?.open) closeMenu({immediate:true,restoreFocus:false});
      entry.at = Date.now();
      if (entry.kind === 'language') entry.groups = captureLanguageGroups();
      writeDeparture(entry);
      clearTransitionNames();
      if (entry.kind === 'language') {
        // The destination restores its reading position, then animates real
        // copy. Avoid capturing a viewport that precedes that restoration.
        event.viewTransition?.skipTransition();
        return;
      }
      if (!event.viewTransition) return;
      root.dataset.transitionKind = entry.kind;
      if (!menu?.open) nameForTransition(header,'darcha-header');
      if (entry.kind === 'language') bindLanguageGroups(entry);
      else {
        const image = findSharedImage(entry.media?.asset,true);
        if (image) {
          nameForTransition(image,'darcha-photo');
          root.style.setProperty('--darcha-photo-fit',entry.media.fit);
        }
      }
      const generation = transitionGeneration;
      event.viewTransition?.finished.catch(() => {}).finally(() => {
        if (generation === transitionGeneration) clearTransitionNames();
      });
    },
    arrive(entry, transition) {
      clearTransitionNames();
      root.dataset.transitionKind = entry?.kind === 'language' ? 'language' : 'page';
      nameForTransition(header,'darcha-header');
      if (entry?.kind === 'language') bindLanguageGroups(entry);
      else {
        const image = findSharedImage(entry?.media?.asset);
        if (image) {
          nameForTransition(image,'darcha-photo');
          root.style.setProperty('--darcha-photo-fit',entry.media.fit || 'cover');
        }
        pageEntryNodes().forEach((node,i) => nameForTransition(node,`darcha-entry-${i}`));
      }
      const generation = transitionGeneration;
      transition.finished.catch(() => {}).finally(() => {
        if (generation === transitionGeneration) clearTransitionNames();
      });
    },
    fallback(entry, resumed = false) {
      if (paused || !entry || resumed) return;
      const key = `${entry.at}:${entry.to}`;
      if (fallbackFor === key) return;
      fallbackFor = key;
      clearTransitionNames();
      const nodes = entry.kind === 'language'
        ? (entry.groups?.copies || []).map((group) => findDescribedNode(group,copySelector)).filter((node) => visibleArea(node)).slice(0,8)
        : pageEntryNodes();
      const language = entry.kind === 'language';
      nodes.forEach((node,i) => {
        const lines = [...node.querySelectorAll('.motion-line > span')];
        if (lines.length) {
          lines.forEach((line,j) => animateElement(line,[
            {transform:'translateY(94%)',opacity:.38},
            {transform:'translateY(0)',opacity:1}
          ],{duration:language ? 480 : 570,delay:i * 30 + j * 75,fill:'backwards'}));
        } else {
          animateElement(node,[
            {transform:`translateY(${language ? 16 : 21}px)`,opacity:.54},
            {transform:'translateY(0)',opacity:1}
          ],{duration:language ? 430 : 505,delay:i * (language ? 38 : 55),fill:'backwards'});
        }
      });
      if (!language) {
        const image = pageEntryMedia();
        if (image) animateElement(image,[
          {clipPath:'inset(0 36% 0 0)',transform:'translateX(-9px)'},
          {clipPath:'inset(0 0 0 0)',transform:'translateX(0)'}
        ],{duration:610,delay:70,fill:'backwards'});
      }
    },
    clear:clearTransitionNames
  };

  const prepareLoadedArrival = () => {
    if (arrival) window.__darchaPrepareArrival(false,true);
  };
  if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded',prepareLoadedArrival,{once:true});
  else prepareLoadedArrival();
  addEventListener('pagehide',() => clearDeparture());
  addEventListener('pageshow',(event) => {
    if (!event.persisted) return;
    clearDeparture();
    root.dataset.navigationArrival = '';
    window.__darchaSkipTransition = false;
    window.__darchaPrepareArrival(true,true);
  });

  try { if (config.lang) localStorage.setItem('darcha-language', config.lang); } catch (_) {}
})();
