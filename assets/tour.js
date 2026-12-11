/* ==========================================================================
   v39 (9 Dec) — THE TOUR: one engine for the scenes that play themselves.
   A pinned, scroll-driven scene names its resting points ("stops", as page positions). While the
   reader is still and the scene is on screen, it holds each stop for a few breaths, then glides the
   page on to the next one. The moment the reader scrolls, swipes or presses a key the glide lets go
   and the page is theirs; when they stop, wherever they stopped holds afresh before the tour moves
   on. It rests at the last stop. A hand on the scene's reading panel holds it; a Pause control stops
   it (and the scene may stop its own small motions on .is-paused). Used by the watch (collection.js)
   and the map (location.js); the residences (suites.js) carry the same behaviour inline.

   IsaTour.create({
     sec        the section (gets .is-touring / .is-paused)
     range()    [startY, endY] of the pinned stretch: the tour only runs inside it
     stops()    page positions to rest at, in order
     dwell(k)   ms to hold stop k before moving on (k = -1: before the first stop)
     glide(k)   seconds for the glide that arrives at stop k
     easing(k)  optional: the easing of that glide (default: a cubic ease in and out)
     hold()     optional: true while the scene wants to stay (a chosen place, say)
     holdEl     optional: element whose hover / focus holds the tour (filter: holdTest(target))
     pauseBtn   optional: the Pause / Resume control
     onFrac(f)  optional: how far through the hold the scene is (0–1), each frame
   })
   ========================================================================== */
(function () {
  "use strict";
  function create(o) {
    var sec = o.sec, IDLE = o.idle || 900;
    var paused = false, hover = false, gliding = false, safety = 0, lastIn = -1e9, lastScroll = -1e9, autoT = 0, cur = -2, lastT = performance.now();
    var L = function () { return window.lenis && window.lenis.scrollTo ? window.lenis : null; };
    var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    function sy() { var l = L(); return l ? l.scroll : (window.scrollY || window.pageYOffset); }
    function at(ys, y) { var k = -1; for (var i = 0; i < ys.length; i++) if (y >= ys[i] - 6) k = i; return k; }
    function glideEnd() { gliding = false; clearTimeout(safety); }
    function glideTo(y, d, ez) {
      gliding = true; autoT = 0;
      var l = L();
      if (l) l.scrollTo(y, { duration: d, easing: ez || ease, onComplete: glideEnd });
      else window.scrollTo({ top: y, behavior: "smooth" });
      clearTimeout(safety); safety = setTimeout(glideEnd, d * 1000 + 900);
    }
    // the reader takes over: their own scroll lets go of the glide, and the hold starts again
    function takeOver(e) {
      if (e.type === "keydown" && !/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| |Spacebar)$/.test(e.key)) return;
      lastIn = performance.now(); autoT = 0;
      if (gliding) { var l = L(); if (l && e.type !== "touchstart" && e.type !== "touchmove") l.scrollTo(l.animatedScroll, { immediate: true }); glideEnd(); }
    }
    ["wheel", "touchstart", "touchmove", "keydown", "mousedown"].forEach(function (t) { window.addEventListener(t, takeOver, { capture: true, passive: true }); });
    window.addEventListener("scroll", function () { lastScroll = performance.now(); }, { passive: true });
    if (o.holdEl) {
      var test = o.holdTest || function () { return true; };
      o.holdEl.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") hover = !!test(e.target); });
      o.holdEl.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") hover = false; });
      o.holdEl.addEventListener("focusin", function (e) { hover = !!test(e.target); });
      o.holdEl.addEventListener("focusout", function () { hover = false; });
    }
    var btn = o.pauseBtn;
    function setPaused(p) {
      paused = p; autoT = 0; sec.classList.toggle("is-paused", p);
      if (btn) {
        btn.setAttribute("aria-pressed", p ? "true" : "false");
        btn.setAttribute("aria-label", p ? (o.resumeLabel || "Resume the tour") : (o.pauseLabel || "Pause the tour"));
        var lb = btn.querySelector("span"); if (lb) lb.textContent = p ? "Resume tour" : "Pause tour";
      }
    }
    if (btn) btn.addEventListener("click", function () { setPaused(!paused); });

    function tick() {
      var now = performance.now(), dt = Math.min(250, now - lastT); lastT = now;
      if (document.hidden) return;
      var r = o.range(), y = sy(), on = y >= r[0] - 4 && y <= r[1] + 4;
      if (!on) { if (cur !== -2) { cur = -2; autoT = 0; if (o.onFrac) o.onFrac(0, -2); } sec.classList.remove("is-touring"); return; }
      var ys = o.stops(), k = at(ys, y);
      if (k !== cur) { cur = k; autoT = 0; }
      var still = now - Math.max(lastIn, gliding ? -1e9 : lastScroll) > IDLE;
      var more = k < ys.length - 1;
      var can = !paused && more && !gliding && !hover && !(o.hold && o.hold()) && still;
      var D = o.dwell(k);
      if (can) { autoT += dt; if (autoT >= D) glideTo(ys[k + 1], o.glide ? o.glide(k + 1) : 1.7, o.easing ? o.easing(k + 1) : null); }
      if (o.onFrac) o.onFrac(more ? Math.min(1, autoT / D) : 0, k);
      sec.classList.toggle("is-touring", !paused && more);
    }
    if (window.gsap && window.gsap.ticker) window.gsap.ticker.add(tick); else (function f() { tick(); requestAnimationFrame(f); })();
    return { pause: setPaused, isPaused: function () { return paused; }, reset: function () { autoT = 0; } };
  }
  window.IsaTour = { create: create };
})();
