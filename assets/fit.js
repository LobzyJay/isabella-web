/* ==========================================================================
   FIT ENGINE — one layer that makes every page sit right on every screen.
   · reads the real screen (width, height, orientation, finger or mouse) and tags
     <html data-fit="…"> so the stylesheet can respond to the shape, not just the width
   · phones held sideways: the page is laid out on a calm "virtual stage" a little wider
     than the phone (the browser scales it to fit), so the cinematic scenes keep their
     desktop composition instead of a portrait layout squeezed into 390px of height
   · publishes --app-h (the true visible height; iOS 100vh is unreliable) and --nav-h
   · the bottom contact bar steps aside while a full-screen scene is playing, and the
     top bar tucks away on short screens while scrolling down
   No dependencies; safe to load on every page.
   ========================================================================== */
(function () {
  "use strict";
  var html = document.documentElement, meta = document.querySelector('meta[name="viewport"]');
  var BASE = "width=device-width, initial-scale=1.0";
  var mm = function (q) { return window.matchMedia(q).matches; };
  var lastMeta = "";

  function shape() {
    var coarse = mm("(pointer: coarse)"), land = mm("(orientation: landscape)");
    var sw = screen.width, sh = screen.height, long = Math.max(sw, sh), short = Math.min(sw, sh);
    if (coarse && land && short < 540 && long < 1000) return { fit: "phone-land", stage: Math.round(Math.min(1280, Math.max(980, long * 600 / short))) };
    var w = window.innerWidth, h = window.innerHeight, a = w / h;
    if (w < 600) return { fit: "phone" };
    if (coarse && w < 1100 && !land) return { fit: "tablet" };
    if (coarse && w <= 1400) return { fit: "tablet-land" };
    if (h < 700) return { fit: "laptop-short" };
    if (a > 2.05) return { fit: "ultrawide" };
    if (w >= 1800) return { fit: "wide" };
    return { fit: "desktop" };
  }
  function apply() {
    var s = shape();
    var content = s.stage ? "width=" + s.stage : BASE;
    if (meta && content !== lastMeta) { meta.setAttribute("content", content); lastMeta = content; }
    html.setAttribute("data-fit", s.fit);
    html.style.setProperty("--app-h", window.innerHeight + "px");
    var nav = document.getElementById("nav") || document.querySelector("body > nav, header nav");
    if (nav) html.style.setProperty("--nav-h", (nav.getAttribute("data-navh") ? +nav.getAttribute("data-navh") : Math.round(nav.getBoundingClientRect().height)) + "px");
  }
  apply();
  var rt = 0;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(apply, 80); }, { passive: true });
  window.addEventListener("orientationchange", function () { setTimeout(apply, 120); setTimeout(apply, 500); });

  /* ---- full-screen scenes: the contact bar steps aside, the top bar tucks on short screens ---- */
  var RUNS = "#journey, #hero, #ownership.is-3d, #vertical-world, #ascent, #film, #pioneer[data-rl], #plate .fp-stage, .tl-run";
  var runs = [], lastY = window.scrollY, ticking = false, travel = 0, lastFlip = 0;
  function collect() { runs = Array.prototype.slice.call(document.querySelectorAll(RUNS)); }
  function onScroll() {
    ticking = false;
    var H = window.innerHeight, y = window.scrollY, immersive = false;
    for (var i = 0; i < runs.length; i++) { var r = runs[i].getBoundingClientRect(); if (r.top <= 2 && r.bottom >= H - 2 && r.height > H * 1.2) { immersive = true; break; } }
    html.classList.toggle("is-immersive", immersive);
    var short = false, dy = y - lastY;   // v47 (GMD): the top bar no longer tucks away on scroll; header.js hides it only after idleness
    var menuOpen = (document.getElementById("burger") || {classList:{contains:function(){return false;}}}).classList.contains("open");
    // v37.7: hysteresis, so trackpad and smooth-scroll jitter can't make the bar blink in and out:
    // it tucks after 60px of steady downward travel and returns after 140px upward, never twice within 450ms
    if (dy * travel < 0) travel = 0;
    travel += dy;
    var now = Date.now(), tucked = html.classList.contains("nav-tucked");
    if (!short || immersive || y < 80 || menuOpen) { if (tucked) html.classList.remove("nav-tucked"); travel = 0; }   // full-screen scenes are composed around the bar, so it stays
    else if (now - lastFlip > 450) {
      if (!tucked && travel > 60) { html.classList.add("nav-tucked"); lastFlip = now; travel = 0; }
      else if (tucked && travel < -140) { html.classList.remove("nav-tucked"); lastFlip = now; travel = 0; }
    }
    lastY = y;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { collect(); onScroll(); apply(); });
  else { collect(); onScroll(); }
  window.addEventListener("load", function () { collect(); apply(); onScroll(); });

  /* ---- the hero's scroll hint finds a free lane: it tries the right edge, then just above the flight
     path, then the left edge, then a quiet line between the buttons and the path — and only steps
     aside if none is clear. It is measured against the ink itself (each line of text, each button). ---- */
  function obstacles() {
    var rects = [];
    Array.prototype.slice.call(document.querySelectorAll(".hx-intro .hx-title, .hx-intro .hx-sub, .hx-intro .hx-eyebrow")).forEach(function (el) {
      var rg = document.createRange(); rg.selectNodeContents(el); rects = rects.concat(Array.prototype.slice.call(rg.getClientRects()));
    });
    Array.prototype.slice.call(document.querySelectorAll(".hx-intro .rl-btn, .hx-path, .hx-alt, .hx-geo")).forEach(function (el) { rects.push(el.getBoundingClientRect()); });
    return rects.filter(function (r) { return r.width > 0; });
  }
  function clear(cue, rs) {
    var c = cue.getBoundingClientRect(), H = window.innerHeight;
    if (c.top < 70 || c.bottom > H) return false;
    return !rs.some(function (r) { return r.left < c.right + 6 && r.right > c.left - 6 && r.top < c.bottom + 6 && r.bottom > c.top - 6; });
  }
  function guard() {
    var cue = document.querySelector("[data-hx-cue]"); if (!cue || getComputedStyle(cue).display === "none") return;
    var path = document.querySelector(".hx-path"), ctas = document.querySelector(".hx-intro .hx-ctas");
    var H = window.innerHeight, rs = obstacles(), pt = path ? path.getBoundingClientRect().top : H - 60;
    var side = getComputedStyle(cue).right;
    var tries = [
      function () {},
      function () { cue.style.bottom = (H - pt + 16) + "px"; },
      function () { cue.style.bottom = (H - pt + 16) + "px"; cue.style.right = "auto"; cue.style.left = side; },
      function () { if (!ctas) return; var cb = ctas.getBoundingClientRect().bottom; cue.classList.add("is-flat"); cue.style.bottom = Math.max(H - pt + 8, H - (cb + (pt - cb) / 2) - 12) + "px"; },
      function () { if (!path) return; var pb = path.getBoundingClientRect().bottom; if (H - pb < 34) return; cue.classList.add("is-flat"); cue.style.bottom = Math.round((H - pb) / 2 - 7) + "px"; }   // phones: beneath the flight path
    ];
    cue.classList.remove("is-clash", "is-flat");
    for (var i = 0; i < tries.length; i++) {
      cue.classList.remove("is-flat"); cue.style.bottom = cue.style.left = cue.style.right = "";
      tries[i]();
      if (clear(cue, rs)) return;
    }
    cue.classList.add("is-clash");
  }
  window.addEventListener("load", function () { setTimeout(guard, 400); setTimeout(guard, 3200); });

  /* ---- the WhatsApp button steps up and out of the way whenever it would sit on a button ---- */
  var fabT = 0;
  function dodge() {
    var fab = document.getElementById("waFab");   // looked up when needed: this script runs before the page body exists
    fabT = 0; if (!fab) return;
    fab.style.removeProperty("--dodge");
    var f = fab.getBoundingClientRect(); if (!f.width) return;
    var bs = Array.prototype.slice.call(document.querySelectorAll(".rl-btn, .fx-cta, .fx-price, .vw-cbtn, .nav-cta, .rf-submit, button[type=submit]")).map(function (b) { return b.getBoundingClientRect(); })
      .filter(function (r) { return r.width && r.bottom > 0 && r.top < window.innerHeight; });
    var lift = 0;
    for (var n = 0; n < 5; n++) {   // keep stepping up until the button lands on nothing (never onto the next control)
      var top = f.top - lift, bot = f.bottom - lift, need = 0;
      bs.forEach(function (r) { if (r.left < f.right + 8 && r.right > f.left - 8 && r.top < bot + 8 && r.bottom > top - 8) need = Math.max(need, bot - r.top + 14); });
      if (!need) break; lift += need;
    }
    if (lift) fab.style.setProperty("--dodge", (-lift) + "px");
  }
  window.addEventListener("scroll", function () { if (!fabT) fabT = setTimeout(dodge, 90); }, { passive: true });
  window.addEventListener("resize", function () { setTimeout(dodge, 120); }, { passive: true });
  window.addEventListener("resize", function () { setTimeout(guard, 200); }, { passive: true });

  /* ---- network hints: a slow or data-saving line gets quieter effects (and a lighter hero film) ---- */
  var conn = navigator.connection;
  function net() {
    var slow = !!(conn && (conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || "") || (conn.downlink && conn.downlink < 1.5) || (conn.rtt && conn.rtt > 500)));
    if (slow) html.setAttribute("data-net", "slow"); else html.removeAttribute("data-net");
  }
  net(); if (conn && conn.addEventListener) conn.addEventListener("change", net);

  /* ---- inner pages: the home key appears once the visitor has scrolled into the page ---- */
  var away = false;
  function home() { var a = window.scrollY > Math.min(320, window.innerHeight * 0.4); if (a !== away) { away = a; html.classList.toggle("is-away", a); } }
  window.addEventListener("scroll", home, { passive: true }); home();

  /* ---- touch screens: inside a long scroll-driven scene, a quiet "Skip" key with the scene's progress
     lets the visitor glide straight to what follows. Nothing is taken away; it only appears mid-scene. ---- */
  function setupSkip() {
  if (window.matchMedia("(hover: none) and (pointer: coarse)").matches && !/sub/.test(document.body.className)) {
    var SCENES = ["#ownership.is-3d", "#vertical-world", "#ascent", "#film", ".tl-run"];
    var skip = null, skipEl = null, skipFill = null, sk = false;
    function mkSkip() {
      skip = document.createElement("button"); skip.type = "button"; skip.className = "scene-skip"; skip.setAttribute("aria-label", "Skip to the next part of the page");
      skip.innerHTML = '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16"/><circle class="p" cx="18" cy="18" r="16"/><path d="M18 11v13M12.5 19l5.5 5.5 5.5-5.5"/></svg><span>Skip</span>';
      skipFill = skip.querySelector(".p"); document.body.appendChild(skip);
      skip.addEventListener("click", function () {
        if (!skipEl) return; var r = skipEl.getBoundingClientRect(), y = window.scrollY + r.bottom - window.innerHeight + 2;
        if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: "smooth" });
      });
    }
    function sceneKey() {
      sk = false; var H = window.innerHeight, found = null, p = 0;
      for (var j = 0; j < SCENES.length; j++) {
        var el = document.querySelector(SCENES[j]); if (!el) continue;
        var r = el.getBoundingClientRect();
        if (r.height > H * 2 && r.top <= -H * 0.35 && r.bottom > H * 1.6) { found = el; p = -r.top / (r.height - H); break; }
      }
      if (found && !skip) mkSkip();
      skipEl = found;
      if (skip) { skip.classList.toggle("is-on", !!found); if (found) skipFill.style.strokeDashoffset = (100.5 * (1 - Math.min(1, p))).toFixed(1); }
    }
    window.addEventListener("scroll", function () { if (!sk) { sk = true; requestAnimationFrame(sceneKey); } }, { passive: true });
  }
  }
  if (document.body) setupSkip(); else document.addEventListener("DOMContentLoaded", setupSkip);
})();
