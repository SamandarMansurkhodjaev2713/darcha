/*
 * Narrow lifecycle regression checks against the actual production scripts.
 * Run: node scripts/test-navigation.cjs
 *
 * The minimal DOM below supplies deterministic layout and browser events. It
 * does not simulate CSS rendering, real network loading or View Transition
 * snapshots. Those require the separate browser QA run.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const test = require('node:test');
const project = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(project, 'public/app.js'), 'utf8');
const early = fs.readFileSync(path.join(project, 'public/transition-init.js'), 'utf8');

class ElementStub {
  constructor(tag = 'div', attributes = {}) {
    this.tag = tag;
    this.type = '';
    this.attributes = attributes;
    this.dataset = {};
    this.style = {
      viewTransitionName: '',
      setProperty(key, value) { this[key] = value; },
      removeProperty(key) { delete this[key]; }
    };
    this.classList = {add() {}, remove() {}, toggle() {}, contains() { return false; }};
    this.isConnected = true;
    this.offsetHeight = 72;
    this.textContent = 'A visible heading';
    this.scrollHeight = 5000;
    this.clientHeight = 800;
    this.animations = [];
  }
  getAttribute(key) { return this.attributes[key] ?? null; }
  hasAttribute(key) { return key in this.attributes; }
  setAttribute(key, value) { this.attributes[key] = value; }
  removeAttribute(key) { delete this.attributes[key]; }
  closest(selector) {
    if (selector === 'a[href]') return this.tag === 'a' ? this : null;
    if (selector.includes('.language-switch') && this.languageLink) return this;
    if (selector === '#nav-dialog' && this.menuLink) return this;
    if (selector === 'dialog[open]') return this.dialog || null;
    if (selector === '.home-hero') return this.hero || null;
    return selector === '[data-section-key]' ? this.scope : null;
  }
  querySelectorAll(selector) {
    if (selector === '.motion-line > span') return this.motionLines || [];
    if (selector === 'img' || selector === 'figure img, .vp-page header img') return this.media || [];
    return this.children && (selector === 'h1' || selector.includes('h1,h2'))
      ? this.children : [];
  }
  querySelector(selector) { return selector === 'img' ? this.image || null : null; }
  append(...nodes) {
    this.children ||= [];
    for (const node of nodes) { this.children.push(node); node.parent = this; }
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter(node => node !== this);
    this.parent = null;
    this.isConnected = false;
  }
  addEventListener() {}
  getClientRects() { return [{}]; }
  getBoundingClientRect() {
    return this.rect || {top: 100, bottom: 180, left: 0, right: 800, width: 800, height: 80};
  }
  matches() { return false; }
  contains(node) { return node === this; }
  animate(frames, options) {
    const record = {frames, options, cancelled: false};
    this.animations.push(record);
    return {cancel() { record.cancelled = true; }, finished: Promise.resolve()};
  }
}

function harness({incoming, reduced = false, storageThrows = false, nativeReveal = false, animatedNavigation = false, deferApp = false} = {}) {
  const events = {}, documentEvents = {}, store = new Map(), frames = [];
  const timers = new Map(), navigations = [];
  let timerId = 0;
  const menuDialog = new ElementStub('dialog', {open: ''});
  if (incoming) {
    store.set('darcha-transition', typeof incoming === 'string' ? incoming : JSON.stringify(incoming));
  }
  const root = new ElementStub(), header = new ElementStub(), main = new ElementStub();
  const section = new ElementStub(), heading = new ElementStub('h1');
  root.dataset.page = 'space';
  section.dataset.sectionKey = 'rooms-gallery';
  heading.scope = section;
  section.children = [heading];
  main.children = [heading];

  const context = {
    console, URL, Map, WeakMap, WeakSet, Set, Date, Number, JSON, Math, Array,
    Element: ElementStub,
    Event: class { constructor(type) { this.type = type; } },
    Image: class {},
    innerWidth: 1200, innerHeight: 800, scrollY: 500,
    setTimeout(callback, delay) { timers.set(++timerId, {callback, delay}); return timerId; },
    clearTimeout(id) { timers.delete(id); }, cancelAnimationFrame() {},
    requestAnimationFrame(callback) { frames.push(callback); return frames.length; },
    getComputedStyle() { return {objectFit: 'cover'}; },
    location: {
      href: 'https://example.test/space/', origin: 'https://example.test',
      pathname: '/space/', search: ''
    },
    navigator: {},
    performance: {now: () => 100},
    matchMedia: () => ({matches: reduced, addEventListener() {}, addListener() {}}),
    localStorage: {setItem() {}},
    sessionStorage: {
      getItem: key => store.get(key),
      setItem(key, value) {
        if (storageThrows) throw new Error('Storage is unavailable');
        store.set(key, value);
      },
      removeItem: key => store.delete(key)
    },
    addEventListener(type, callback) { (events[type] ??= []).push(callback); }
  };
  if (animatedNavigation) context.location.assign = href => { navigations.push(href); };
  context.window = context;
  if (nativeReveal) context.onpagereveal = null;
  context.document = {
    documentElement: root, readyState: deferApp ? 'loading' : 'complete', body: new ElementStub(),
    head: {append() {}}, hidden: false,
    createElement: () => new ElementStub(),
    getElementById: id => id === 'main' ? main : null,
    querySelector: selector => selector === '.site-header' ? header : null,
    querySelectorAll(selector) {
      return selector === '[data-section-key]' || selector.includes('#main [data-section-key]')
        ? [section] : [];
    },
    addEventListener(type, callback) { (documentEvents[type] ??= []).push(callback); },
    dispatchEvent(event) {
      for (const callback of documentEvents[event.type] || []) callback(event);
    }
  };
  context.scrollTo = ({top}) => { context.scrollY = top; };
  context.DarchaRooms = {
    capture: () => [{key: 'house', selected: 2, photos: [0, 0, 1, 0]}],
    restore: value => { context.restoredRooms = value; }
  };
  vm.createContext(context);
  vm.runInContext(early, context, {filename: 'transition-init.js'});
  const loadApp = () => vm.runInContext(app, context, {filename: 'app.js'});
  if (!deferApp) loadApp();

  function click(destination, {language = false, menu = false, ...extra} = {}) {
    const anchor = new ElementStub('a', {href: destination});
    anchor.href = new URL(destination, context.location.href).href;
    anchor.languageLink = language;
    anchor.menuLink = menu;
    anchor.dialog = menu ? menuDialog : null;
    const event = {
      target: anchor, button: 0, cancelable: true, defaultPrevented: false,
      preventDefault() { this.defaultPrevented = true; }, ...extra
    };
    for (const callback of documentEvents.click || []) callback(event);
    return event;
  }
  function emit(type, event = {}) {
    for (const callback of events[type] || []) callback(event);
  }
  function emitDocument(type) { context.document.dispatchEvent({type}); }
  function flushFrames() {
    let count = 0;
    while (frames.length && count++ < 20) frames.shift()();
    assert.equal(frames.length, 0, 'The test must not leave a repeating animation loop');
  }
  function flushTimers() {
    const scheduled = [...timers.entries()].sort((a,b) => a[1].delay - b[1].delay);
    for (const [id, timer] of scheduled) {
      if (!timers.delete(id)) continue;
      timer.callback();
    }
  }
  return {context, root, header, main, section, heading, menuDialog, store, timers, navigations, loadApp, click, emit, emitDocument, flushFrames, flushTimers};
}

const receipt = (kind = 'page') => ({
  state: 'enter', kind, to: '/space/', search: '', at: Date.now()
});

test('ordinary internal link remains native', () => {
  const h = harness();
  assert.equal(h.click('/kitchen/').defaultPrevented, false);
  assert.equal(JSON.parse(h.store.get('darcha-transition')).to, '/kitchen/');
});

test('modifier clicks do not replace transition intent', () => {
  const h = harness();
  h.click('/kitchen/', {ctrlKey: true});
  assert.equal(h.store.has('darcha-transition'), false);
});

test('external destination is not intercepted', () => {
  const h = harness();
  assert.equal(h.click('https://elsewhere.test/').defaultPrevented, false);
  assert.equal(h.store.has('darcha-transition'), false);
});

test('hash links remain native', () => {
  const h = harness();
  h.click('#rooms');
  assert.equal(h.store.has('darcha-transition'), false);
});

test('binary file links remain native', () => {
  const h = harness();
  h.click('/assets/room.webp');
  assert.equal(h.store.has('darcha-transition'), false);
});

test('current menu page closes rather than reloads', () => {
  assert.equal(harness().click('/space/', {menu: true}).defaultPrevented, true);
});

test('language stores room and semantic state', () => {
  const h = harness();
  assert.equal(h.click('/en/space/', {language: true}).defaultPrevented, false);
  const entry = JSON.parse(h.store.get('darcha-transition'));
  assert.equal(entry.kind, 'language');
  assert.equal(entry.reading.rooms[0].selected, 2);
  assert.equal(entry.reading.section, 'rooms-gallery');
});

test('storage failure does not cancel navigation', () => {
  assert.equal(harness({storageThrows: true}).click('/kitchen/').defaultPrevented, false);
});

test('unsupported pageswap leaves no persistent transition name', () => {
  const h = harness();
  h.click('/kitchen/');
  h.context.DarchaNavigation.depart({activation: {entry: {url: 'https://example.test/kitchen/'}}});
  assert.equal(h.header.style.viewTransitionName, '');
});

test('invalid JSON is ignored', () => {
  assert.equal(harness({incoming: 'broken'}).context.__darchaNavigation, null);
});

test('wrong-route and stale receipts are ignored', () => {
  for (const incoming of [
    {...receipt(), to: '/elsewhere/'},
    {...receipt(), at: Date.now() - 70000}
  ]) assert.equal(harness({incoming}).context.__darchaNavigation, null);
});

test('language restoration runs with motion reduced', () => {
  const h = harness({reduced: true, incoming: {
    ...receipt('language'), reading: {
      page: 'space', section: 'rooms-gallery', top: false,
      fraction: .25, probeRatio: .24, rooms: [{key: 'house', selected: 1}]
    }
  }});
  assert.equal(h.context.restoredRooms[0].selected, 1);
});

test('fallback changes only the chosen text group', () => {
  const h = harness();
  h.context.DarchaNavigation.fallback(receipt());
  assert.equal(h.heading.animations.length, 1);
  assert.equal(h.root.animations.length, 0);
});

test('fallback is not replayed twice for one arrival', () => {
  const h = harness(), entry = receipt();
  h.context.DarchaNavigation.fallback(entry);
  h.context.DarchaNavigation.fallback(entry);
  assert.equal(h.heading.animations.length, 1);
});

test('reduced motion skips local entrance', () => {
  const h = harness({reduced: true});
  h.context.DarchaNavigation.fallback(receipt());
  assert.equal(h.heading.animations.length, 0);
});

test('interrupted page callbacks cannot clear a new gallery transition', async () => {
  const h = harness({incoming: receipt(), nativeReveal: true});
  let rejectReady, finish;
  const transition = {
    ready: new Promise((resolve, reject) => { rejectReady = reject; }),
    finished: new Promise(resolve => { finish = resolve; }),
    skipTransition() { rejectReady(new Error('Interrupted')); finish(); }
  };
  h.emit('pagereveal', {viewTransition: transition});
  h.context.__darchaSkipActiveTransition();
  h.root.dataset.transitionKind = 'gallery';
  h.root.style.setProperty('--darcha-photo-fit', 'contain');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.root.dataset.transitionKind, 'gallery');
  assert.equal(h.root.style['--darcha-photo-fit'], 'contain');
  assert.equal(h.heading.animations.length, 0);
  assert.equal(h.header.style.viewTransitionName, '');
});

test('late fallback keeps readable copy and does not crop the text block', () => {
  const h = harness();
  h.context.DarchaNavigation.fallback(receipt());
  const animation = h.heading.animations[0];
  assert.ok(animation, 'A brief local entrance still exists');
  assert.equal(animation.options.fill, 'backwards', 'Delayed copy must not flash before its entrance');
  for (const frame of animation.frames) {
    assert.ok(frame.opacity === undefined || Number(frame.opacity) >= .5);
    assert.ok(frame.clipPath === undefined || frame.clipPath === 'none');
    assert.ok(frame.visibility === undefined || frame.visibility === 'visible');
  }
});

test('unsupported native arrival starts at content readiness and does not replay at pageshow', () => {
  const h = harness({incoming: receipt()});
  assert.equal(h.heading.animations.length, 0);
  h.emitDocument('DOMContentLoaded');
  assert.equal(h.heading.animations.length, 1);
  h.emit('pageshow', {persisted: false});
  h.flushFrames();
  assert.equal(h.heading.animations.length, 1);
});

test('enhanced navigation responds immediately and reaches its destination once', () => {
  const h = harness({animatedNavigation: true});
  const event = h.click('/kitchen/');
  assert.equal(event.defaultPrevented, true);
  assert.equal(h.root.dataset.navigationLeaving, 'page');
  assert.equal(h.navigations.length, 0, 'The departure is visible before leaving');
  assert.equal(event.target.animations.length, 1);
  assert.equal(h.timers.size, 1);
  assert.ok([...h.timers.values()][0].delay <= 250, 'Departure must stay brief');
  h.flushTimers();
  assert.deepEqual(h.navigations, ['https://example.test/kitchen/']);
});

test('same language double tap keeps one navigation and the original reading receipt', () => {
  const h = harness({animatedNavigation: true});
  h.click('/en/space/', {language: true});
  const entry = h.store.get('darcha-transition');
  assert.equal(h.click('/en/space/', {language: true}).defaultPrevented, true);
  assert.equal(h.timers.size, 1);
  assert.equal(h.store.get('darcha-transition'), entry);
  assert.equal(JSON.parse(entry).reading.section, 'rooms-gallery');
  h.flushTimers();
  assert.deepEqual(h.navigations, ['https://example.test/en/space/']);
});

test('a new internal choice replaces a pending destination', () => {
  const h = harness({animatedNavigation: true});
  const first = h.click('/kitchen/');
  h.click('/about/');
  assert.equal(first.target.animations[0].cancelled, true);
  assert.equal(h.timers.size, 1);
  assert.equal(h.context.document.body.children.length, 1, 'The first passage rule was removed');
  h.flushTimers();
  assert.deepEqual(h.navigations, ['https://example.test/about/']);
});

test('external and hash choices cancel a pending internal navigation', () => {
  for (const destination of ['https://elsewhere.test/', '#rooms']) {
    const h = harness({animatedNavigation: true});
    const first = h.click('/kitchen/');
    assert.equal(h.click(destination).defaultPrevented, false, 'Native destination remains usable');
    assert.equal(h.store.has('darcha-transition'), false);
    assert.equal(first.target.animations[0].cancelled, true);
    assert.equal(h.context.document.body.children.length, 0);
    h.flushTimers();
    assert.deepEqual(h.navigations, []);
  }
});

test('pagehide cancels departure and bfcache return accepts a fresh click', () => {
  const h = harness({animatedNavigation: true});
  const first = h.click('/kitchen/');
  const receiptBeforeHide = h.store.get('darcha-transition');
  h.emit('pagehide');
  assert.equal(h.store.get('darcha-transition'), receiptBeforeHide, 'The destination still needs the receipt');
  assert.equal(h.root.dataset.navigationLeaving, undefined);
  assert.equal(first.target.animations[0].cancelled, true);
  assert.equal(h.context.document.body.children.length, 0);
  h.flushTimers();
  assert.deepEqual(h.navigations, []);
  h.emit('pageshow', {persisted: true});
  assert.equal(h.click('/about/').defaultPrevented, true);
  h.flushTimers();
  assert.deepEqual(h.navigations, ['https://example.test/about/']);
});

test('reduced motion uses native navigation without a departure wait', () => {
  const h = harness({animatedNavigation: true, reduced: true});
  assert.equal(h.click('/kitchen/').defaultPrevented, false);
  assert.equal(h.timers.size, 0);
  assert.equal(h.root.dataset.navigationLeaving, undefined);
});

test('a cosmetic animation failure cannot strand a navigation', () => {
  const h = harness({animatedNavigation: true});
  h.context.document.createElement = () => {
    const element = new ElementStub();
    element.animate = () => { throw new Error('Animation unavailable'); };
    return element;
  };
  assert.equal(h.click('/kitchen/').defaultPrevented, true);
  h.flushTimers();
  assert.deepEqual(h.navigations, ['https://example.test/kitchen/']);
});

test('the menu departure rule stays in the dialog top layer', () => {
  const h = harness({animatedNavigation: true});
  h.click('/kitchen/', {menu: true});
  assert.equal(h.menuDialog.children.length, 1);
  assert.equal(h.context.document.body.children?.length || 0, 0);
  h.emit('pagehide');
  assert.equal(h.menuDialog.children.length, 0);
});

test('masked headings animate their whole lines with a stable delayed start', () => {
  const h = harness();
  h.heading.motionLines = [new ElementStub('span'), new ElementStub('span')];
  h.context.DarchaNavigation.fallback(receipt());
  assert.equal(h.heading.animations.length, 0, 'The headline block is not cropped as a whole');
  for (const line of h.heading.motionLines) {
    const animation = line.animations[0];
    assert.ok(animation);
    assert.equal(animation.options.fill, 'backwards', 'A delayed line cannot flash in its final position');
    assert.ok(animation.options.duration >= 400);
    assert.equal(animation.frames.at(-1).opacity, 1);
    assert.ok(animation.frames.every(frame => frame.clipPath === undefined));
  }
  assert.ok(h.heading.motionLines[1].animations[0].options.delay > h.heading.motionLines[0].animations[0].options.delay);
});

test('page entrance reveals one loaded image while language leaves images still', () => {
  for (const kind of ['page', 'language']) {
    const h = harness();
    const photo = new ElementStub('img');
    photo.complete = true;
    photo.naturalWidth = 1200;
    const waitingPhoto = new ElementStub('img');
    waitingPhoto.complete = false;
    waitingPhoto.naturalWidth = 0;
    h.main.media = [waitingPhoto, photo];
    const entry = receipt(kind);
    if (kind === 'language') entry.groups = {copies: [{section: 'rooms-gallery', index: 0}]};
    h.context.DarchaNavigation.fallback(entry);
    assert.equal(waitingPhoto.animations.length, 0, 'An undecoded image must never be animated');
    assert.equal(photo.animations.length, kind === 'page' ? 1 : 0);
    if (kind === 'page') assert.equal(photo.animations[0].options.fill, 'backwards');
    else assert.equal(h.heading.animations.length, 1);
  }
});

function nativeTransition() {
  let resolveReady, rejectReady, finish;
  const transition = {
    skipped: false,
    ready: new Promise((resolve, reject) => { resolveReady = resolve; rejectReady = reject; }),
    finished: new Promise(resolve => { finish = resolve; }),
    skipTransition() { this.skipped = true; rejectReady(new Error('Skipped')); finish(); },
    resolveReady() { resolveReady(); },
    finish() { finish(); }
  };
  return transition;
}

test('an early native reveal retries after app readiness instead of losing entrance', async () => {
  const h = harness({incoming: receipt(), nativeReveal: true, deferApp: true});
  const transition = nativeTransition();
  h.emit('pagereveal', {viewTransition: transition});
  assert.equal(transition.skipped, true);
  assert.equal(h.heading.animations.length, 0);
  await new Promise(resolve => setImmediate(resolve)); // The skipped native lifecycle finishes before app hooks exist.
  h.context.document.readyState = 'interactive';
  h.loadApp();
  h.emitDocument('DOMContentLoaded');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.heading.animations.length, 1);
  h.emit('pageshow', {persisted: false});
  h.flushFrames();
  assert.equal(h.heading.animations.length, 1, 'Readiness and pageshow must share one arrival');
});

test('a successful native reveal does not also run a fallback entrance', async () => {
  const h = harness({incoming: receipt(), nativeReveal: true});
  const transition = nativeTransition();
  h.emit('pagereveal', {viewTransition: transition});
  transition.resolveReady();
  assert.equal(transition.skipped, false);
  assert.equal(h.heading.style.viewTransitionName, 'darcha-entry-0');
  h.emitDocument('DOMContentLoaded');
  h.emit('pageshow', {persisted: false});
  h.flushFrames();
  assert.equal(h.heading.animations.length, 0);
  transition.finish();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.heading.style.viewTransitionName, '');
});


test('language navigation captures and resolves visible footer copy', () => {
  const h = harness();
  h.heading.rect = h.section.rect = {top: -1200, bottom: -1120, left: 0, right: 800, width: 800, height: 80};
  const footer = new ElementStub('footer');
  const address = new ElementStub('address');
  const link = new ElementStub('a', {href: '/contacts/'});
  footer.dataset.sectionKey = 'visit';
  address.scope = link.scope = footer;
  footer.querySelectorAll = selector => [
    ...(selector.includes('address') ? [address] : []),
    ...(selector.includes('.v5-footer nav a') ? [link] : [])
  ];
  const query = h.context.document.querySelector;
  const queryAll = h.context.document.querySelectorAll;
  h.context.document.querySelector = selector => selector === 'footer[data-section-key]' ? footer : query(selector);
  h.context.document.querySelectorAll = selector => selector === '[data-section-key]' || selector.includes('#main [data-section-key]')
    ? [h.section, footer] : queryAll(selector);

  h.click('/en/space/', {language: true});
  const entry = JSON.parse(h.store.get('darcha-transition'));
  assert.equal(entry.reading.section, 'visit');
  assert.deepEqual(entry.groups.copies, [
    {section: 'visit', index: 0},
    {section: 'visit', index: 1}
  ]);
  h.context.DarchaNavigation.fallback(entry);
  assert.equal(address.animations.length, 1);
  assert.equal(link.animations.length, 1, 'Footer navigation labels participate in the language entrance');
  assert.equal(h.heading.animations.length, 0, 'Offscreen main content does not animate instead of the footer');
});

test('language uses one real-text entrance after restoring the reading position', async () => {
  const h = harness({nativeReveal: true, deferApp: true, incoming: {
    ...receipt('language'),
    groups: {copies: [{section: 'rooms-gallery', index: 0}]},
    reading: {
      page: 'space', section: 'rooms-gallery', top: false,
      fraction: .25, probeRatio: .24, rooms: [{key: 'house', selected: 1}]
    }
  }});
  h.context.document.readyState = 'interactive';
  h.loadApp();
  assert.equal(h.context.restoredRooms, undefined, 'The test starts before arrival preparation');
  assert.equal(h.context.scrollY, 500);
  let nativeArrivals = 0;
  h.context.DarchaNavigation.arrive = () => { nativeArrivals += 1; };
  const animate = h.heading.animate.bind(h.heading);
  const positionsWhenAnimated = [];
  h.heading.animate = (...args) => {
    assert.equal(h.context.restoredRooms[0].selected, 1, 'The selected room is restored before motion starts');
    positionsWhenAnimated.push(h.context.scrollY);
    return animate(...args);
  };
  const transition = nativeTransition();
  h.emit('pagereveal', {viewTransition: transition});
  assert.equal(transition.skipped, true, 'A stale document snapshot must not cover the restored scene');
  assert.equal(nativeArrivals, 0);
  assert.deepEqual(positionsWhenAnimated, [356]);
  assert.equal(h.heading.animations.length, 1);

  await new Promise(resolve => setImmediate(resolve));
  h.emitDocument('DOMContentLoaded');
  h.emit('pageshow', {persisted: false});
  h.flushFrames();
  assert.equal(h.heading.animations.length, 1, 'Rejected native readiness and pageshow do not replay the entrance');
  assert.equal(h.context.scrollY, 356);
});
