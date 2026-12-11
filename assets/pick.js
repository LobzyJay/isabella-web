/* ==========================================================================
   THE RESIDENCE SELECTOR — "Why invest now?", the hour.
   Replaces the plain dropdown with a gold track of all five residences. A carriage
   glides to the one you choose (tap, swipe, drag or arrow keys); beneath it a small
   certificate shows that residence's size, price and down payment, the figures rolling
   to their new values. The original <select> stays in the page (hidden) as the source
   of truth, so everything else on the site keeps working unchanged.
   ========================================================================== */
(function () {
  "use strict";
  var sel = document.querySelector("[data-rl-pick]"), summary = document.querySelector("[data-rl-summary]"), data = document.querySelector("[data-rl-data]");
  if (!sel || !summary || !data) return;
  var D = JSON.parse(data.textContent), U = D.units, N = U.length;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var usd = function (n) { return "US$" + Math.round(n).toLocaleString("en-US"); };
  var SHORT = { "studio": "Studio", "one-bedroom": "1 Bed", "two-bedroom": "2 Bed", "three-bedroom": "3 Bed", "four-bedroom": "Penthouse" };
  var MAXSQM = Math.max.apply(null, U.map(function (u) { return u.sqm; }));

  var wrap = document.createElement("div");
  wrap.className = "rk";
  wrap.innerHTML =
    '<p class="rk-label">Choose your residence</p>' +
    '<div class="rk-track" role="radiogroup" aria-label="Choose your residence"><span class="rk-rail" aria-hidden="true"></span><span class="rk-car" aria-hidden="true"></span>' +
    U.map(function (u, n) { return '<button type="button" class="rk-stop" role="radio" aria-checked="false" data-n="' + n + '" aria-label="' + u.name + ', ' + u.sqm + ' square metres, ' + usd(u.price) + '"><b>' + (SHORT[u.id] || u.short || u.name) + '</b><small>' + u.sqm + ' sqm</small></button>'; }).join("") +
    '</div>' +
    '<div class="rk-card" aria-live="polite">' +
      '<div class="rk-head"><p class="rk-name" data-rk-name></p><p class="rk-no" data-rk-no></p></div>' +
      '<dl class="rk-figs">' +
        '<div><dt>Size</dt><dd data-rk-size></dd></div>' +
        '<div><dt>Price today</dt><dd data-rk-price></dd></div>' +
        '<div class="rk-dp"><dt>Down payment</dt><dd data-rk-dp></dd></div>' +
      '</dl>' +
      '<div class="rk-scale" aria-hidden="true"><span class="rk-bar"><i data-rk-bar></i></span><span data-rk-scale></span></div>' +
    '</div>';
  var label = sel.closest(".rl-pick");
  (label || sel).parentNode.insertBefore(wrap, label || sel);
  if (label) label.classList.add("rk-hidden");
  summary.classList.add("rk-hidden");

  var track = wrap.querySelector(".rk-track"), car = wrap.querySelector(".rk-car"), stops = Array.prototype.slice.call(wrap.querySelectorAll(".rk-stop"));
  var q = function (s) { return wrap.querySelector(s); };
  var nameEl = q("[data-rk-name]"), noEl = q("[data-rk-no]"), sizeEl = q("[data-rk-size]"), priceEl = q("[data-rk-price]"), dpEl = q("[data-rk-dp]"), bar = q("[data-rk-bar]"), scaleEl = q("[data-rk-scale]");
  var cur = -1, shownPrice = 0, shownSize = 0, tween = 0;
  // a tick on the size scale for every residence, so the bar reads as a proportion of the collection
  var barEl = wrap.querySelector(".rk-bar"), ticks = U.map(function (u) { var t = document.createElement("b"); t.style.left = (u.sqm / MAXSQM * 100).toFixed(2) + "%"; barEl.appendChild(t); return t; });

  function placeCar() {
    var b = stops[cur]; if (!b) return;
    car.style.transform = "translateX(" + b.offsetLeft + "px)";
    car.style.width = b.offsetWidth + "px";
  }
  /* the track picks its own form from the room it actually has (measured, so it holds in every
     browser and font): full — names and sizes; short — names only; scroll — a swipeable strip
     that keeps the chosen residence centred */
  var mode = "";
  function spills() {   // does any name or size need more room than its stop gives it?
    return stops.some(function (b) {
      var room = b.clientWidth - 6;
      return Array.prototype.some.call(b.children, function (k) { var w = k.getBoundingClientRect().width; return w > 0 && w > room; });
    }) || track.scrollWidth > track.clientWidth + 1;
  }
  /* the photo beside the quote gives up its place only when the selector cannot show its full form beside it */
  var step = wrap.closest(".rl-why-now"), arch = step && step.querySelector(".rl-now-arch");
  function tryModes() {
    var modes = ["", "rk--short", "rk--scroll"];
    for (var i = 0; i < modes.length; i++) {
      wrap.classList.remove("rk--short", "rk--scroll"); if (modes[i]) wrap.classList.add(modes[i]);
      if (modes[i] === "rk--scroll" || !spills()) { mode = modes[i]; break; }
    }
    if (mode === "rk--scroll") wrap.classList.add("rk--short");
  }
  function fit() {
    if (step) step.classList.remove("rk-roomy");
    tryModes();
    if (mode && step && arch && getComputedStyle(arch).display !== "none") { step.classList.add("rk-roomy"); tryModes(); }
    placeCar(); centre(false); edges();
  }
  function centre(smooth) {
    if (mode !== "rk--scroll" || !stops[cur]) return;
    var b = stops[cur], left = b.offsetLeft - (track.clientWidth - b.offsetWidth) / 2;
    track.scrollTo({ left: left, behavior: smooth && !reduced ? "smooth" : "auto" });
  }
  function edges() {
    var max = track.scrollWidth - track.clientWidth;
    wrap.classList.toggle("is-start", track.scrollLeft < 4); wrap.classList.toggle("is-end", track.scrollLeft > max - 4);
  }
  var st = 0, programmatic = false;
  track.addEventListener("scroll", function () {
    edges(); if (mode !== "rk--scroll" || programmatic) return;
    clearTimeout(st); st = setTimeout(function () {   // when a swipe settles, the residence nearest the centre is chosen
      var mid = track.scrollLeft + track.clientWidth / 2, best = cur, bd = 1e9;
      stops.forEach(function (b, j) { var d = Math.abs(b.offsetLeft + b.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = j; } });
      if (best !== cur) choose(best);
    }, 140);
  }, { passive: true });
  function roll(from, to, fn) {   // figures count to their new value, the way a mechanical counter would
    cancelAnimationFrame(tween);
    if (reduced || from === to) { fn(to); return; }
    var t0 = performance.now(), d = 700;
    (function step(t) { var k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 4); fn(from + (to - from) * e); if (k < 1) tween = requestAnimationFrame(step); })(t0);
  }
  function show(n) {
    if (n === cur || n < 0 || n >= N) return;
    var u = U[n], dep = u.price * D.depositPct;
    cur = n;
    stops.forEach(function (b, j) { var on = j === n; b.classList.toggle("is-on", on); b.setAttribute("aria-checked", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; });
    placeCar(); programmatic = true; centre(true); setTimeout(function () { programmatic = false; }, 500);
    nameEl.textContent = u.name;
    if (!reduced && nameEl.animate) nameEl.animate([{ opacity: 0, transform: "translateY(10px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "none" }], { duration: 600, easing: "cubic-bezier(.16,1,.3,1)" });
    noEl.textContent = ("0" + (n + 1)).slice(-2) + " / " + ("0" + N).slice(-2);
    dpEl.innerHTML = usd(D.deposit) + (dep > D.deposit ? "<small>or " + Math.round(D.depositPct * 100) + "%</small>" : "");
    var fromP = shownPrice || u.price, fromS = shownSize || u.sqm;
    roll(0, 1, function (k) {
      var p = fromP + (u.price - fromP) * k, s = fromS + (u.sqm - fromS) * k;
      priceEl.textContent = usd(Math.round(p / 1000) * 1000); sizeEl.textContent = Math.round(s) + " sqm";
      bar.style.transform = "scaleX(" + (s / MAXSQM).toFixed(4) + ")";
    });
    shownPrice = u.price; shownSize = u.sqm;
    scaleEl.textContent = u.sqm === MAXSQM ? "The largest residence" : u.sqm + " of " + MAXSQM + " sqm";
    ticks.forEach(function (t, j) { t.classList.toggle("is-on", j === n); });
  }
  function choose(n) {
    n = Math.max(0, Math.min(N - 1, n));
    show(n);
    if (+sel.value !== n) { sel.value = n; sel.dispatchEvent(new Event("change", { bubbles: true })); }
  }

  stops.forEach(function (b) { b.addEventListener("click", function () { choose(+b.getAttribute("data-n")); }); });
  track.addEventListener("keydown", function (e) {
    var k = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : e.key === "Home" ? -99 : e.key === "End" ? 99 : 0;
    if (!k) return; e.preventDefault(); choose(cur + k); stops[cur].focus();
  });
  // drag or swipe the carriage along the track
  var dragging = false, sx = 0;
  var pid = null;
  track.addEventListener("pointerdown", function (e) { if (mode === "rk--scroll") return; dragging = true; sx = e.clientX; pid = e.pointerId; });
  track.addEventListener("pointermove", function (e) {
    if (!dragging || Math.abs(e.clientX - sx) < 12) return;
    if (pid !== null && track.setPointerCapture) { try { track.setPointerCapture(pid); } catch (err) {} pid = null; }   // capture only once it is really a drag, so taps stay taps
    var n = cur; stops.forEach(function (b, j) { var r = b.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX < r.right) n = j; });
    if (n !== cur) { choose(n); track.classList.add("is-dragging"); }
  });
  ["pointerup", "pointercancel"].forEach(function (ev) { track.addEventListener(ev, function () { dragging = false; track.classList.remove("is-dragging"); }); });

  // stay in step when the residence is chosen elsewhere (The Collection, the floor plate)
  new MutationObserver(function () { show(+sel.value || 0); }).observe(summary, { childList: true, subtree: true, characterData: true });
  window.addEventListener("resize", fit, { passive: true });
  var lastW = 0;
  if ("ResizeObserver" in window) new ResizeObserver(function () { var w = wrap.clientWidth; if (w !== lastW) { lastW = w; fit(); } }).observe(wrap);
  show(+sel.value || 0); fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();

/* ==========================================================================
   THE HOUR, ON EVERY SCREEN: dock the watch on narrow screens and make sure the
   chosen residence, its price and the Reserve button always fit in view.
   ========================================================================== */
(function () {
  "use strict";
  var why = document.querySelector("[data-rl-why]"); if (!why) return;
  var sticky = why.querySelector(".rl-why-sticky"), dial = why.querySelector("[data-rl-dial]"), stage = why.querySelector(".rl-why-stage"),
      head = why.querySelector(".rl-why-head"), step = why.querySelector(".rl-why-now"), copy = step && step.querySelector(".rl-now-copy");
  if (!sticky || !dial || !stage || !copy) return;
  var narrow = window.matchMedia("(max-width: 899px) and (max-aspect-ratio: 1/1), (max-width: 619px)");
  var LEVELS = 8, dkt = 0;

  function dock() {
    if (!narrow.matches) { dkt = 0; sticky.classList.remove("dk-inline"); return; }
    var sw = sticky.clientWidth, dw = dial.offsetWidth; if (!dw) return;
    var pad = head.offsetLeft || 18, label = head.querySelector(".rl-act-label") || head;
    var lw = label.getBoundingClientRect().width, room = sw - pad * 2 - lw - 18;
    var beside = room >= 64, dk = Math.round(beside ? Math.min(96, room, sw * 0.24) : Math.min(84, sw * 0.22));
    var top = beside ? 6 : head.offsetTop + head.offsetHeight + 6;
    var dx = (sw - pad) - (dial.offsetLeft + dw), dy = top - dial.offsetTop;
    sticky.style.setProperty("--dkx", dx.toFixed(1) + "px");
    sticky.style.setProperty("--dky", dy.toFixed(1) + "px");
    sticky.style.setProperty("--dks", (dk / dw).toFixed(4));
    sticky.style.setProperty("--dkw", dk + "px");
    // beside the chapter label: the copy starts beneath the watch; below the label: "The hour" sits beside the watch
    dkt = beside ? top + dk + 12 : top;
    sticky.classList.toggle("dk-inline", !beside);
    sticky.style.setProperty("--dkt", dkt + "px");
  }
  function contentHeight() {
    var a = Infinity, b = -Infinity;
    Array.prototype.forEach.call(copy.children, function (k) {
      if (getComputedStyle(k).display === "none") return;
      var r = k.getBoundingClientRect(); if (!r.height) return; a = Math.min(a, r.top); b = Math.max(b, r.bottom);
    });
    return b > a ? b - a + 16 : 0;
  }
  function room() {
    var h = sticky.clientHeight;
    if (!narrow.matches) return h - 36;
    var bottom = parseFloat(getComputedStyle(stage).bottom) || 0;
    return h - dkt - bottom;
  }
  function fit() {
    dock();
    for (var i = 1; i <= LEVELS; i++) step.classList.remove("fit-" + i);
    var avail = room(), lvl = 0;
    while (lvl < LEVELS && contentHeight() > avail) { lvl++; step.classList.add("fit-" + lvl); }
  }
  var t = 0; function later() { clearTimeout(t); t = setTimeout(fit, 120); }
  window.addEventListener("resize", later, { passive: true });
  if (narrow.addEventListener) narrow.addEventListener("change", later);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener("load", function () { fit(); setTimeout(fit, 800); });
  var sum = document.querySelector("[data-rl-summary]");
  if (sum) new MutationObserver(later).observe(sum, { childList: true, subtree: true, characterData: true });
  fit();
})();
