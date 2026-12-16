/* ==========================================================================
   v48 — ONE SWIPE, ONE SCENE (phones and small tablets held upright).
   The pinned scenes (the hero, the amenities, the building, the residences, the clock, the map) each
   name their resting points. On a touch screen a swipe inside a scene no longer drags the page an
   unpredictable distance through it: one swipe glides the page to the next resting point (or back to
   the one before), so every swipe brings exactly one transition, at its own pace. Between scenes,
   where the page is ordinary reading (the heritage, the letter, the form, the questions, the footer),
   the finger scrolls as it always has; a swipe there that would carry a scene's first moment into
   view glides to it, and a fling of native momentum that ends half-way through a scene settles on
   its next resting point. Sideways swipes (the chips, the residence strip) are left to the page.

   IsaSteps.add({
     sec      the section (its place in the page and its height mark where the scene lies)
     stops()  page positions to rest at (any order)
   })
   Off with reduced motion, with a mouse, and on wide screens (fit.js stages landscape phones at 980+).
   ========================================================================== */
(function () {
  "use strict";
  var mq = window.matchMedia("(pointer: coarse) and (max-width: 900px)");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var scenes = [];
  var api = { on: mq.matches && !reduced, add: function (s) { if (s && s.sec && s.stops) scenes.push(s); } };
  window.IsaSteps = api;
  if (!api.on) return;
  document.documentElement.classList.add("has-steps");

  var EPS = 4;
  var L = function () { return window.lenis && window.lenis.scrollTo ? window.lenis : null; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  function sy() { var l = L(); return l ? l.scroll : (window.scrollY || window.pageYOffset); }
  function vh() { return window.innerHeight; }
  function top(el) { var y = 0, e = el; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; }

  // where the scenes lie (a scene covers its section from its top to its bottom) and where they rest
  function layout() {
    var list = [];
    scenes.forEach(function (s) {
      if (!s.sec.offsetHeight) return;
      var a = top(s.sec), b = a + s.sec.offsetHeight, st;
      try { st = s.stops(); } catch (e) { st = null; }
      if (!st || !st.length) return;
      st = st.filter(function (y) { return isFinite(y); }).map(function (y) { return Math.round(y); }).sort(function (x, y) { return x - y; });
      list.push({ a: a, b: b, stops: st });
    });
    list.sort(function (x, y) { return x.a - y.a; });
    // the stretches a finger never leaves a scene in (scenes that meet are one stretch)
    var runs = [];
    list.forEach(function (s) { var r = runs[runs.length - 1]; if (r && s.a <= r.b + EPS) r.b = Math.max(r.b, s.b); else runs.push({ a: s.a, b: s.b }); });
    var all = [];
    list.forEach(function (s) { s.stops.forEach(function (y) { all.push({ y: y, s: s }); }); });
    all.sort(function (x, y) { return x.y - y.y; });
    return { list: list, runs: runs, all: all };
  }
  function covered(M, y1, y2) {
    var lo = Math.min(y1, y2), hi = Math.max(y1, y2);
    for (var i = 0; i < M.runs.length; i++) if (lo >= M.runs[i].a - EPS && hi <= M.runs[i].b + EPS) return true;
    return false;
  }
  // where a swipe from y in this direction should rest, or null: the page's own scroll
  function plan(y, dir) {
    var M = layout(), V = vh(), i, s;
    if (!M.all.length) return null;
    if (dir > 0) {
      for (i = 0; i < M.all.length; i++) if (M.all[i].y > y + EPS) break;
      if (i === M.all.length) return null;
      s = M.all[i];
      if (covered(M, y, s.y)) return s.y;                                           // the next moment of this scene (or the next scene, if they meet)
      if (s.s.a - y <= V * .98 && s.s.a > y) return s.y;                             // a scene just coming into view: its first moment
      return null;
    }
    for (i = M.all.length - 1; i >= 0; i--) if (M.all[i].y < y - EPS) break;
    if (i < 0) return null;
    s = M.all[i];
    if (covered(M, y, s.y)) return s.y;
    if (y - s.s.b <= V * .98 && y >= s.s.b - EPS) return s.y;                       // just past a scene, going back: its last moment
    return null;
  }
  // between two moments of one stretch of scenes (not in the ordinary reading after a scene's last moment)
  function midScene(y) { var M = layout(), i, prev = null, next = null;
    for (i = 0; i < M.all.length; i++) { if (M.all[i].y <= y - EPS) prev = M.all[i].y; else if (M.all[i].y >= y + EPS) { next = M.all[i].y; break; } else return false; }
    return prev !== null && next !== null && covered(M, prev, next); }

  // the glide
  var gliding = false, target = 0, queued = 0, safety = 0;
  function done() { gliding = false; clearTimeout(safety); document.documentElement.classList.remove("is-stepping"); if (queued) { var q = queued; queued = 0; step(q); } }
  function glide(y) {
    var l = L(), from = sy(), d = Math.max(.85, Math.min(2.1, .8 + .3 * Math.abs(y - from) / vh()));
    gliding = true; target = y; document.documentElement.classList.add("is-stepping");
    if (l) l.scrollTo(y, { duration: d, easing: ease, force: true, lock: true, onComplete: done });
    else window.scrollTo({ top: y, behavior: "smooth" });
    clearTimeout(safety); safety = setTimeout(done, d * 1000 + 700);
  }
  function step(dir) {
    if (gliding) { queued = dir; return; }
    var y = plan(sy(), dir);
    if (y !== null) glide(y);
  }
  api.step = step;
  api.plan = plan;
  api.busy = function () { return gliding; };
  api.map = function () { var M = layout(); return { runs: M.runs, stops: M.all.map(function (s) { return s.y; }) }; };

  // the finger
  var NO = "input, textarea, select, [contenteditable], #mmenu, .nx-menu, .nx-panel, [role=dialog], .pk, .pk-list, .rg-veil, .lo-veil, [data-no-steps]";
  var g = null, lastNative = -1e9;
  var burger = document.getElementById("burger");
  function menuOpen() { return !!(burger && burger.classList.contains("open")) || !!document.querySelector(".open[role=dialog], .is-open[role=dialog]"); }
  window.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1 || menuOpen() || document.documentElement.classList.contains("op-on")) { g = null; return; }
    var t = e.touches[0];
    g = { x: t.clientX, y: t.clientY, t: performance.now(), cap: null, dir: 0, el: e.target };
  }, { capture: true, passive: true });
  window.addEventListener("touchmove", function (e) {
    if (!g) return;
    if (e.touches.length !== 1) { g.cap = false; return; }
    var t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (g.cap === null) {
      if (Math.abs(dx) > Math.abs(dy) || (g.el && g.el.closest && g.el.closest(NO))) { g.cap = false; return; }
      g.dir = dy < 0 ? 1 : dy > 0 ? -1 : 0;
      if (gliding) g.cap = true;
      else g.cap = g.dir ? plan(sy(), g.dir) !== null : (plan(sy(), 1) !== null || plan(sy(), -1) !== null);
    }
    if (g.cap && e.cancelable) e.preventDefault();
  }, { capture: true, passive: false });
  window.addEventListener("touchend", function (e) {
    if (!g) return;
    var q = g; g = null;
    if (q.cap === false) { lastNative = performance.now(); return; }
    if (!q.cap) return;
    var t = e.changedTouches[0], dy = t.clientY - q.y, dt = performance.now() - q.t;
    if (Math.abs(dy) < 16 && !(Math.abs(dy) > 7 && dt < 160)) return;   // a touch, not a swipe
    step(dy < 0 ? 1 : -1);
  }, { capture: true, passive: true });
  window.addEventListener("touchcancel", function () { g = null; }, { capture: true, passive: true });

  // a fling of the page's own scroll that stops half-way through a scene settles on its next moment
  var lastY = sy(), lastDir = 0, idleT = 0;
  window.addEventListener("scroll", function () {
    var y = sy(); if (y !== lastY) lastDir = y > lastY ? 1 : -1; lastY = y;
    if (gliding || g) return;
    clearTimeout(idleT);
    idleT = setTimeout(function () {
      if (gliding || g || performance.now() - lastNative > 2600) return;
      var y2 = sy();
      if (!midScene(y2)) return;
      var to = plan(y2, lastDir || 1);
      if (to !== null) glide(to);
    }, 160);
  }, { passive: true });
})();
