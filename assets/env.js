/* ==========================================================================
   v33.18 — ENVIRONMENT SENSE. Loaded first, synchronously, in <head>.
   The page learns where it is running and tells the CSS:
     env-phone | env-tablet | env-desktop      (by size AND input, not size alone)
     env-touch | env-mouse                      (coarse or fine pointer)
     env-portrait | env-landscape, env-short (height < 700), env-tiny (width < 360)
     env-ios | env-android, env-lowpower (few cores, little memory or Save-Data), env-reduced
   It also keeps --app-h / --app-w equal to the real visible viewport (address bars
   included), re-measures on rotation and keyboard, and re-flows the scroll scenes.
   A legibility guard makes sure no readable text is drawn smaller than 10px on a phone.
   ========================================================================== */
(function () {
  "use strict";
  var d = document.documentElement, ua = navigator.userAgent || "", mm = window.matchMedia ? function (q) { return window.matchMedia(q).matches; } : function () { return false; };
  var conn = navigator.connection || {};
  function sense() {
    var vv = window.visualViewport, w = Math.round(vv ? vv.width : window.innerWidth), h = Math.round(vv ? vv.height : window.innerHeight);
    var coarse = mm("(pointer: coarse)") || ("ontouchstart" in window && !mm("(pointer: fine)")), short = Math.min(w, h);
    var phone = w < 600 || (coarse && short < 500), tablet = !phone && (w < 1100 && coarse || (w >= 600 && w < 900));
    var cls = {
      "env-phone": phone, "env-tablet": tablet, "env-desktop": !phone && !tablet,
      "env-touch": coarse, "env-mouse": !coarse, "env-portrait": h >= w, "env-landscape": w > h,
      "env-short": h < 700, "env-tiny": w < 360,
      "env-ios": /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), "env-android": /Android/.test(ua),
      "env-lowpower": (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4) || !!conn.saveData,
      "env-reduced": mm("(prefers-reduced-motion: reduce)")
    };
    for (var k in cls) d.classList.toggle(k, !!cls[k]);
    d.style.setProperty("--app-h", h + "px"); d.style.setProperty("--app-w", w + "px");
    return { w: w, h: h };
  }
  var last = sense(), t = 0;
  function onChange(force) {
    clearTimeout(t);
    t = setTimeout(function () {
      var now = sense();
      // a rotation or a real resize (not just a mobile address bar sliding) re-flows the scroll scenes
      var big = Math.abs(now.w - last.w) > 40 || Math.abs(now.h - last.h) > 140 || force === true;
      last = now;
      if (big && window.ScrollTrigger) window.ScrollTrigger.refresh();
      guard();
    }, 180);
  }
  window.addEventListener("resize", onChange);
  window.addEventListener("orientationchange", function () { onChange(true); });
  if (window.visualViewport) window.visualViewport.addEventListener("resize", onChange);

  // legibility guard: on phones, readable text never falls below 10px (decorative text is left alone)
  var MIN = 10;
  function guard() {
    if (!d.classList.contains("env-phone") || !document.body) return;
    var els = document.body.querySelectorAll("span, em, b, small, dt, dd, label, figcaption, a, button, li, p, i, sup");
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.closest("[aria-hidden='true'], svg, .lo-deck, .hx-c, .cl-face")) continue;
      var has = false; for (var c = e.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.textContent.trim().length > 1) { has = true; break; }
      if (!has) continue;
      var fs = parseFloat(getComputedStyle(e).fontSize);
      if (fs && fs < MIN) { e.style.fontSize = MIN + "px"; e.setAttribute("data-env-lift", fs); }
    }
  }
  window.addEventListener("load", function () { sense(); guard(); setTimeout(guard, 2500); });
  window.ISA_ENV = { sense: sense, refresh: function () { onChange(true); } };
})();
