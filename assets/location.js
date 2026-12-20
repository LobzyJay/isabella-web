/* ==========================================================================
   SCENE 06 (v33) — WHERE SHE STANDS: the map.
   v59 (12 Dec, Adewale): optional map. Nothing pins the page and nothing is forced:
     look and leave   the section is one screen. The first time it comes into view the opening plays once on a short
                      timer (about 2 s): the seal breaks, the rollers part, the parchment opens, the five places arrive.
                      It rests on the whole island, every pin named. Scrolling passes straight through.
     explore (opt-in) "Explore the map", or a tap on a place (pin, list row, tile): the page is held still (lenis
                      stopped) with the map in view, and each wheel notch, swipe or arrow key steps one place (the
                      camera flies there, its detail opens). "2 / 5" says where you are; Exit, the ×, or Esc leaves.
                      Stepping past the last place, or before the first, leaves too: the whole island again, and the
                      next gesture scrolls the page on. No timers, no autoplay: the reader drives every step.
     the House        v60 (12 Dec, Adewale): House reveal restored. The House of Sujimoto (v40, as it was) has its own
                      pinned screen below the map, scrubbed by scroll: the coin, the iris opening, the title, the five
                      cards (about 2.6 screens of scroll). The map itself still never pins.
   Pins carry only the name; the detail shows on hover or focus, and for the place on show. Labels and details are
   placed so they never cover the Isabella crest, each other, or the paper's edge (placePins).
   v52/v53 gone: the pinned scrub (five viewports), the timed tour, assets/tour.js and assets/steps.js hooks for this
   scene, "Skip the map" and its veil, the big detail card.
   v39 (9 Dec): five places only (copy document). Each route is a river: a channel that widens as it flows from her.
   ========================================================================== */
(function () {
  "use strict";
  var sec = document.querySelector("[data-lo]");
  if (!sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || sec).querySelectorAll(s)); };
  var sticky = $(".lo-sticky"), stage = $("[data-lo-stage]"), map = $("[data-lo-map]"), lean = $("[data-lo-lean]"), paper = $("[data-lo-paper]"), zoom = $("[data-lo-zoom]");
  var rl = $("[data-lo-rl]"), rr = $("[data-lo-rr]"), band = $("[data-lo-band]"), seal = $("[data-lo-seal]"), ribbon = $("[data-lo-ribbon]"), burst = $$("[data-lo-burst] i");
  var hpin = $("[data-lo-house-pin]"), hbox = $("[data-lo-house]"), deck = $$("[data-lo-deck] .lo-card5"), motes = $("[data-lo-motes]"), crest = $(".lo-crest"), houseT = $(".lo-house-t"), coinBox = $("[data-lo-coin]"), hint2 = $("[data-lo-hint2]"), iris = $("[data-lo-iris]"), irisIn = $("[data-lo-irisin]");
  var exBtn = $("[data-lo-explore]"), exBox = $("[data-lo-ex]"), exN = $("[data-lo-exn]"), exX = $("[data-lo-exx]");
  var OVER = { x: 50, y: 50, s: 1 };
  var CREST = { x0: .31, x1: .45, y0: .51, y1: .73 };   // the Isabella crest, its rings and its label, as a share of the map: nothing of the pins may cover it
  var routesSvg = $("[data-lo-routes]"), pins = $$("[data-lo-pin]"), rows = $$("[data-lo-go]");
  // the places, as the copy document names them (category and distance as supplied)
  var PLACES = [
    { name: "Silverbird Galleria", cat: "Mall", d: "3 min drive", x: 28, y: 74.5, w: .9 },
    { name: "U.S. Consulate General", cat: "Consulate", d: "~2.7 km", x: 10.5, y: 88.5, w: 1.3 },
    { name: "Standard Chartered Nigeria HQ", cat: "International bank", d: "~1.6 km", x: 20, y: 55, w: 1 },
    { name: "Ikoyi", cat: "", d: "7 min", x: 45.9, y: 19.7, w: 1.4 },
    { name: "The airport", cat: "", d: "18 min", x: 9.2, y: 13, w: 1.8 }];
  var N = PLACES.length;
  var phoneMQ = window.matchMedia("(max-width: 860px), (max-aspect-ratio: 4/5)");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // phones: the places as tiles under the map
  var mlist = document.createElement("div"); mlist.className = "lo-mlist";
  PLACES.forEach(function (p, k) { var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-lo-go", k); b.innerHTML = "<b>" + p.d + "</b>" + (k === 2 ? "Standard Chartered" : p.name); mlist.appendChild(b); });
  stage.appendChild(mlist);
  // a soft fade at an edge of the strip only where more tiles continue
  function fadeTiles() { mlist.style.setProperty("--fl", mlist.scrollLeft > 2 ? "22px" : "0px"); mlist.style.setProperty("--fr", mlist.scrollLeft + mlist.clientWidth < mlist.scrollWidth - 2 ? "28px" : "0px"); }
  mlist.addEventListener("scroll", fadeTiles, { passive: true }); window.addEventListener("resize", fadeTiles); window.addEventListener("load", fadeTiles); setTimeout(fadeTiles, 0);
  rows = $$("[data-lo-go]");

  /* ---------- the rivers ----------
     Each journey is drawn as water leaving Isabella: a channel that meanders and widens on its way, a darker
     bank along its edges, and a current of gold light running out along it. It is revealed by a mask that
     follows the journey (P.r0 … P.r4), so the river seems to find its way across the map.
     v43 (10 Dec): ONE STREAM AT A TIME, IN MOLTEN GOLD. The teal read as the map's own sea and the five
     crossed one another. Now each route is a stream of gold that sets out from Isabella, led by a bead of
     light; when the eye moves on, the stream drains forward into its place and is gone before the next
     sets out. A chosen place (map or list) clears whatever is showing first; scrolling on clears it too.
     What is shown (RV) follows what is wanted (TG: the scroll's P.rk / P.tk, or the chosen place). */
  var SVGNS = "http://www.w3.org/2000/svg", defs = $("[data-lo-defs]"), riversG = $("[data-lo-rivers]"), SRC = { x: 766, y: 712 };
  function sv(tag, a, parent) { var e = document.createElementNS(SVGNS, tag); for (var k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; }
  var routes = [], rivers = [], mids = [];
  PLACES.forEach(function (p, k) {
    var E = { x: p.x / 100 * 2020, y: p.y / 100 * 1125 }, dx = E.x - SRC.x, dy = E.y - SRC.y, len = Math.hypot(dx, dy);
    var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    var amp = Math.max(16, Math.min(58, len * .065)), waves = len > 560 ? 1.75 : len > 400 ? 1.35 : 1, ph = k % 2 ? Math.PI : 0;
    var C = [], S = 64;
    for (var i = 0; i <= S; i++) {
      var t = i / S, env = Math.pow(Math.sin(Math.PI * t), .85), off = amp * env * (Math.sin(2 * Math.PI * waves * t + ph) + .28 * Math.sin(6.1 * Math.PI * t + k));
      C.push({ x: SRC.x + dx * t + nx * off, y: SRC.y + dy * t + ny * off, t: t });
    }
    // the channel: narrow at her door, broadening downstream
    var L2 = [], R2 = [], LI = [], RI = [];
    C.forEach(function (c, i) {
      var a = C[Math.max(0, i - 1)], b = C[Math.min(S, i + 1)], tx = b.x - a.x, ty = b.y - a.y, tl = Math.hypot(tx, ty) || 1, qx = -ty / tl, qy = tx / tl;
      var w = (2.6 + 6.6 * Math.pow(c.t, .9)) * p.w * (1 + .12 * Math.sin(9 * c.t + k)) * (phoneMQ.matches ? 1.7 : 1);   // phones see the map small: broader water
      L2.push((c.x + qx * w).toFixed(1) + " " + (c.y + qy * w).toFixed(1)); R2.unshift((c.x - qx * w).toFixed(1) + " " + (c.y - qy * w).toFixed(1));
      // two inner threads of current, either side of the middle, drifting a little as the channel turns
      var o1 = w * (.42 + .12 * Math.sin(5 * c.t + k)), o2 = w * (.38 + .1 * Math.cos(4 * c.t + k));
      LI.push((c.x + qx * o1).toFixed(1) + " " + (c.y + qy * o1).toFixed(1)); RI.push((c.x - qx * o2).toFixed(1) + " " + (c.y - qy * o2).toFixed(1));
    });
    var mid = "M" + C.map(function (c) { return c.x.toFixed(1) + " " + c.y.toFixed(1); }).join(" L");
    // the water deepens as it travels: light at her door, deep at the far place
    var gr = sv("linearGradient", { id: "loRg" + k, gradientUnits: "userSpaceOnUse", x1: SRC.x, y1: SRC.y, x2: E.x.toFixed(1), y2: E.y.toFixed(1) }, defs);
    sv("stop", { offset: "0", "stop-color": "#ffe1a0" }, gr); sv("stop", { offset: ".45", "stop-color": "#e5a640" }, gr); sv("stop", { offset: "1", "stop-color": "#a9681a" }, gr);
    var m = sv("mask", { id: "loRv" + k, maskUnits: "userSpaceOnUse", x: -200, y: -200, width: 2420, height: 1525 }, defs);
    var mp = sv("path", { d: mid, pathLength: 1, fill: "none", stroke: "#fff", "stroke-width": 64, "stroke-linecap": "round", "stroke-dasharray": "1 1", "stroke-dashoffset": 1 }, m);
    var g = sv("g", { "class": "lo-river", mask: "url(#loRv" + k + ")" }, riversG);
    var mp2 = sv("path", { "class": "lo-rv-glow", d: mid }, g);
    sv("path", { "class": "lo-rv-shade", d: "M" + L2.join(" L") + " L" + R2.join(" L") + " Z", transform: "translate(2.5 4)" }, g);
    sv("path", { "class": "lo-rv-water", d: "M" + L2.join(" L") + " L" + R2.join(" L") + " Z", fill: "url(#loRg" + k + ")" }, g);
    sv("path", { "class": "lo-rv-flow a", d: "M" + LI.join(" L"), style: "animation-delay:" + (-k * .7).toFixed(1) + "s" }, g);
    sv("path", { "class": "lo-rv-flow c", d: "M" + RI.join(" L"), style: "animation-delay:" + (-k * 1.1).toFixed(1) + "s" }, g);
    sv("path", { "class": "lo-rv-flow b", d: mid, style: "animation-delay:" + (-k * .4).toFixed(1) + "s" }, g);
    sv("circle", { "class": "lo-rv-mouth", cx: E.x.toFixed(1), cy: E.y.toFixed(1), r: 14 }, g);
    routes.push(mp); rivers.push(g); mids.push(mp2);
  });
  // the head of the stream: a bead of light that leads the gold out across the paper
  var head = sv("g", { "class": "lo-head" }, riversG);
  sv("circle", { "class": "h1", r: 26 }, head); sv("circle", { "class": "h2", r: 9.5 }, head); sv("circle", { "class": "h3", r: 3.8 }, head);

  /* ---------- the camera: VIEW is what is shown; a place flies it there along an arc (out, across, in) ---------- */
  var VIEW = { x: 50, y: 50, s: 1 }, flight = null;
  function W() { return M; } function H() { return M * 1125 / 2020; }
  function render() {
    var w = W(), h = H(), s = Math.max(1, VIEW.s);
    var tx = w / 2 - VIEW.x / 100 * w * s, ty = h / 2 - VIEW.y / 100 * h * s;
    tx = Math.min(0, Math.max(w - w * s, tx)); ty = Math.min(0, Math.max(h - h * s, ty));
    zoom.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0) scale(" + s.toFixed(4) + ")";
    zoom.style.setProperty("--cs", s.toFixed(4));
  }
  function fly(to, dur) {
    if (flight) flight.kill();
    if (reduced || !window.gsap) { flight = null; VIEW.x = to.x; VIEW.y = to.y; VIEW.s = to.s; render(); return; }
    var from = { x: VIEW.x, y: VIEW.y, s: VIEW.s }, dist = Math.hypot(to.x - from.x, to.y - from.y), dip = Math.min(from.s, to.s) - Math.min(.55, dist / 110);
    var o = { p: 0 };
    flight = window.gsap.to(o, { p: 1, duration: dur || 1.5, ease: "power2.inOut", onUpdate: function () {
      var p = o.p; VIEW.x = from.x + (to.x - from.x) * p; VIEW.y = from.y + (to.y - from.y) * p;
      var lin = from.s + (to.s - from.s) * p; VIEW.s = Math.max(1, lin - (lin - Math.max(1, dip)) * Math.sin(Math.PI * p));
      render();
    }, onComplete: function () { flight = null; } });
  }
  var markK = -9;
  function mark(k) {
    rivers.forEach(function (r, j) { r.classList.toggle("is-on", j === k); });
    routesSvg.classList.toggle("is-focus", k >= 0);
    pins.forEach(function (p, j) { p.classList.toggle("is-on", j === k); });
    rows.forEach(function (b) { b.classList.toggle("is-on", +b.getAttribute("data-lo-go") === k); });
    // phones: the row of tiles slides so the place on show is the first whole tile (tiles snap to the strip's left edge)
    if (k !== markK) { markK = k; var mb = k >= 0 ? mlist.querySelector('[data-lo-go="' + k + '"]') : null; if (mb && mlist.scrollWidth > mlist.clientWidth + 2) mlist.scrollTo({ left: Math.max(0, mb.offsetLeft), behavior: "smooth" }); }
  }


  /* ---------- explore: opt-in, one place per gesture, the reader drives every step ---------- */
  var exploring = false, engaged = false, exK = -1, focus = -1, lenisHeld = false, htmlHeld = false, lockUntil = 0, tY = null, tDone = false;
  function setShown(k) { focus = k; mark(k); rvKick(); }
  function holdPage(on) {
    var l = window.lenis;
    if (on) { if (l && l.stop) { l.stop(); lenisHeld = true; } else { document.documentElement.style.overflow = "hidden"; htmlHeld = true; } }
    else { if (lenisHeld && l && l.start) l.start(); lenisHeld = false; if (htmlHeld) { document.documentElement.style.overflow = ""; htmlHeld = false; } }
  }
  function exShow(k) {
    exK = k; setShown(k); var p = PLACES[k];
    fly({ x: p.x, y: p.y, s: 2.1 }, 1.6);
    if (exN) exN.textContent = (k + 1) + " / " + N;
  }
  function exStep(dir) {
    if (!engaged) return;
    var nk = exK + dir;
    if (nk < 0 || nk >= N) exitExplore(); else exShow(nk);
  }
  function onWheel(e) {
    e.preventDefault();
    if (!engaged || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 4) return;
    var now = performance.now(), d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (now < lockUntil) { lockUntil = Math.max(lockUntil, now + 140); return; }   // one place per gesture: the lock holds until the wheel has been quiet
    lockUntil = now + 650; exStep(d > 0 ? 1 : -1);
  }
  function onTouchStart(e) { tY = e.touches.length === 1 ? e.touches[0].clientY : null; tDone = false; }
  function onTouchMove(e) {
    if (e.cancelable) e.preventDefault();
    if (!engaged || tY === null || tDone) return;
    var dy = e.touches[0].clientY - tY;
    if (Math.abs(dy) > 36) { tDone = true; exStep(dy < 0 ? 1 : -1); }
  }
  function onKey(e) {
    var k = e.key;
    if (k === "Escape") { e.preventDefault(); exitExplore(); return; }
    var inBar = e.target && e.target.closest && e.target.closest(".lo-bar") && (k === " " || k === "Enter");
    if (inBar) return;
    if (/^(ArrowDown|ArrowRight|PageDown| |Spacebar)$/.test(k)) { e.preventDefault(); if (engaged) exStep(1); }
    else if (/^(ArrowUp|ArrowLeft|PageUp)$/.test(k)) { e.preventDefault(); if (engaged) exStep(-1); }
    else if (/^(Home|End)$/.test(k)) { e.preventDefault(); exitExplore(); }
  }
  function enterExplore(k) {
    if (reduced || !window.gsap) { setShown(focus === k ? -1 : k); var p0 = PLACES[k]; fly(focus === k ? { x: p0.x, y: p0.y, s: 2.1 } : OVER, 0); return; }   // still page: a tap just shows the place
    if (exploring) { exShow(k); lockUntil = performance.now() + 500; return; }
    if (tl && tl.progress() < 1) { played = true; if (openST) openST.kill(); tl.progress(1); }   // a tap before the opening has finished: it finishes
    exploring = true; engaged = false; sec.classList.add("is-exploring");
    if (exBox) exBox.hidden = false; if (exBtn) exBtn.hidden = true;
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
    window.addEventListener("keydown", onKey, true);
    var engage = function () { if (!exploring) return; holdPage(true); engaged = true; lockUntil = performance.now() + 500; exShow(k); if (exX) exX.focus({ preventScroll: true }); };
    var top = sticky.getBoundingClientRect().top + (window.scrollY || window.pageYOffset), here = window.scrollY || window.pageYOffset, l = window.lenis;
    if (Math.abs(top - here) < 8) engage();
    else if (l && l.scrollTo) l.scrollTo(top, { duration: .9, onComplete: engage });
    else { window.scrollTo({ top: top, behavior: "smooth" }); setTimeout(engage, 800); }
  }
  function exitExplore() {
    if (!exploring) return;
    exploring = false; engaged = false; exK = -1;
    window.removeEventListener("wheel", onWheel, true); window.removeEventListener("touchstart", onTouchStart, true); window.removeEventListener("touchmove", onTouchMove, true); window.removeEventListener("keydown", onKey, true);
    holdPage(false); sec.classList.remove("is-exploring");
    if (exBox) exBox.hidden = true; if (exBtn) { exBtn.hidden = false; if (sec.contains(document.activeElement) || document.activeElement === document.body) exBtn.focus({ preventScroll: true }); }
    setShown(-1); fly(OVER, 1.2);
  }
  rows.forEach(function (b) { b.addEventListener("click", function () { enterExplore(+b.getAttribute("data-lo-go")); }); });
  pins.forEach(function (b) { b.addEventListener("click", function () { enterExplore(+b.getAttribute("data-lo-pin")); }); });
  if (exBtn) exBtn.addEventListener("click", function () { enterExplore(0); });
  if (exX) exX.addEventListener("click", exitExplore);

  /* ---------- layout ---------- */
  var M = 840, GEO = { ix: 0, iy: 0, cy: 0, f: 1 }, deckWarm = false;
  function navH() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 72; }
  var copy = sec.querySelector(".lo-copy");
  function layout() {
    var vw = sticky.clientWidth, vh = sticky.clientHeight, nh = navH();
    if (!phoneMQ.matches) {
      // v63 (12 Dec, Adewale): two columns that always fit. The stage keeps its 1440 x 900 design scale, but its width follows the viewport
      // (SW design px): the words get at least 300 real px, the map takes the rest (about 62%), both inside 80 px side margins.
      var k = Math.min(vw / 1440, (vh - nh) / (900 - 104)), SW = Math.max(1100, vw / k), mg = 80, gap = 56, cw = Math.min(480, Math.max(378, 310 / k, (SW - 2 * mg) * .36)), mw = Math.min(900, SW - 2 * mg - gap - cw);
      var L = (vw - SW * k) / 2, T = nh - 104 * k;
      stage.style.width = SW.toFixed(1) + "px";
      map.style.left = mg + "px"; map.style.width = mw.toFixed(1) + "px";
      copy.style.left = (SW - mg - cw).toFixed(1) + "px"; copy.style.width = cw.toFixed(1) + "px";
      stage.style.transform = "translate(" + L.toFixed(1) + "px," + T.toFixed(1) + "px) scale(" + k.toFixed(4) + ")";
    } else { stage.style.transform = "none"; stage.style.width = map.style.left = map.style.width = copy.style.left = copy.style.width = ""; }
    M = map.offsetWidth;
    // the House's coin is born at the middle of its own screen
    var hw = hbox ? hbox.clientWidth : vw, hh = hbox ? hbox.clientHeight : vh;
    GEO.ix = 0; GEO.iy = 0; GEO.cy = nh / 2; GEO.f = Math.min(440, (hh - nh) * .62, hw * .78) / 440;
    render(); placePins();
  }
  // v40: the Midas touch: a bloom of molten gold and a ring of gold dust, both born where the coin lifts
  var midas = document.createElement("i"); midas.className = "lo-midas"; midas.setAttribute("aria-hidden", "true"); hbox.appendChild(midas);
  var dustBox = document.createElement("span"); dustBox.className = "lo-dust"; dustBox.setAttribute("aria-hidden", "true"); hbox.appendChild(dustBox);
  var dust = []; for (var di = 0; di < 0; di++)   /* v88 (19 Dec, Adewale): gold dust burst removed */
    { var de0 = document.createElement("i"); de0.style.setProperty("--s", (2 + Math.random() * 4).toFixed(1) + "px"); dustBox.appendChild(de0); dust.push({ el: de0, a: Math.random() * Math.PI * 2, r: 140 + Math.random() * 360 }); }
  deck.forEach(function (f) { var gl = document.createElement("i"); gl.className = "lo-gild"; gl.setAttribute("aria-hidden", "true"); f.appendChild(gl); });
  // the iris carries a ring of gold light on its edge; the title arrives word by word
  var ring = document.createElement("i"); ring.className = "lo-ring"; ring.setAttribute("aria-hidden", "true"); iris.parentNode.insertBefore(ring, iris.nextSibling);
  var tWords = [];
  if (houseT) (function split(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (c) {
      if (c.nodeType === 3) { var f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(" ")); return; } var sp = document.createElement("span"); sp.className = "lo-w"; sp.textContent = w; f.appendChild(sp); tWords.push(sp); }); node.replaceChild(f, c); }
      else if (c.nodeType === 1) split(c);
    });
  })(houseT);
  var lyRaf = 0;
  window.addEventListener("resize", function () { if (!lyRaf) lyRaf = requestAnimationFrame(function () { lyRaf = 0; layout(); }); });

  /* ---------- the pins' labels and details: placed where they cover neither the crest nor each other ----------
     Each label goes on the side of its pin that is clear (right, left, above, below), the one farthest from the
     Isabella crest first; its detail goes under or over the label, or beside it, by the same rule. The crest's
     box (the seal, its rings and "ISABELLA BY SUJIMOTO") is kept clear of both, and the paper's edge, the other
     pins and the other labels. Measured on the map at rest, so it holds at any width. */
  function hit(a, b) { return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; }
  function placePins() {
    if (!CREST || !M || !pins.length || pins.some(function (p) { return !p.querySelector(".lo-pn") || !p.querySelector(".lo-pt"); })) return;   // nothing to measure yet
    var w = M, h = H(), pts = PLACES.map(function (p) { return { x: p.x / 100 * w, y: p.y / 100 * h }; });
    var cb = { x: CREST.x0 * w, y: CREST.y0 * h, w: (CREST.x1 - CREST.x0) * w, h: (CREST.y1 - CREST.y0) * h }, cc = { x: cb.x + cb.w / 2, y: cb.y + cb.h / 2 };
    // v57 (12 Dec, Adewale): the torn edge counts as outside. The paper's ragged top and foot reach about 22px and 25px into the map box (measured on the map
    // image, scaled to the box); labels and details keep another 10px inside that, so none sits on the edge or is cut by it.
    var tornT = 22 * w / 840, tornB = 25 * w / 840, inset = 10, pb = { x: .045 * w, y: tornT + inset, w: .91 * w, h: h - tornT - tornB - 2 * inset };
    var out = function (r) { return r.x < pb.x || r.x + r.w > pb.x + pb.w || r.y < pb.y || r.y + r.h > pb.y + pb.h; };
    var dia = pts.map(function (q) { return { x: q.x - 14, y: q.y - 14, w: 28, h: 28 }; });
    // a candidate costs what it covers: the crest most, then the paper's edge, then another pin; far from the crest is a little better
    var cost = function (r, skip) { var c = 0; if (hit(r, cb)) c += 1000; if (out(r)) c += 500; dia.forEach(function (d, j) { if (j !== skip && hit(r, d)) c += 300; }); return c; };
    var cands = pins.map(function (pin, k) {
      var n = pin.querySelector(".lo-pn"), lw = n.offsetWidth, lh = n.offsetHeight, q = pts[k], g = 14, v = 10;
      return [{ x: q.x + g + 2, y: q.y - lh / 2 }, { x: q.x - g - 2 - lw, y: q.y - lh / 2 }, { x: q.x - lw / 2, y: q.y - g - lh }, { x: q.x - lw / 2, y: q.y + g },
        { x: q.x - lw + v, y: q.y - g - lh }, { x: q.x - v, y: q.y - g - lh }, { x: q.x - lw + v, y: q.y + g }, { x: q.x - v, y: q.y + g },
        { x: q.x + g + 2, y: q.y - lh - 1 }, { x: q.x + g + 2, y: q.y + 1 }, { x: q.x - g - 2 - lw, y: q.y - lh - 1 }, { x: q.x - g - 2 - lw, y: q.y + 1 }].map(function (r, i) { r.w = lw; r.h = lh; r.c = cost(r, k) + i * .5 - Math.min(40, Math.hypot(r.x + r.w / 2 - cc.x, r.y + r.h / 2 - cc.y)) * .02; return r; });
    });
    var best = null, bestC = 1e12, cur = [];
    (function walk(k, c) {   // every combination of sides, the cheapest wins
      if (c >= bestC) return;
      if (k === pins.length) { bestC = c; best = cur.slice(); return; }
      cands[k].forEach(function (r) { var add = r.c; cur.forEach(function (o) { if (hit(r, o)) add += 400; }); cur[k] = r; walk(k + 1, c + add); cur.length = k; });
    })(0, 0);
    var labels = best;
    labels.forEach(function (L) { L.y = Math.max(pb.y, Math.min(pb.y + pb.h - L.h, L.y)); });   // v57: whatever side won, a label never sits past the safe edge
    pins.forEach(function (pin, k) { var q = pts[k]; pin.style.setProperty("--lx", (labels[k].x - q.x).toFixed(1) + "px"); pin.style.setProperty("--ly", (labels[k].y - q.y).toFixed(1) + "px"); });
    pins.forEach(function (pin, k) {
      var t = pin.querySelector(".lo-pt"), tw = t.offsetWidth, th = t.offsetHeight, q = pts[k], L = labels[k], a = 4, bestT = null, bc = 1e12;
      [{ x: L.x, y: L.y + L.h + a }, { x: L.x + L.w - tw, y: L.y + L.h + a }, { x: L.x, y: L.y - a - th }, { x: L.x + L.w - tw, y: L.y - a - th }, { x: L.x + L.w + a, y: L.y + (L.h - th) / 2 }, { x: L.x - a - tw, y: L.y + (L.h - th) / 2 },
        { x: L.x + L.w / 2 - tw / 2, y: L.y + L.h + a }, { x: L.x + L.w / 2 - tw / 2, y: L.y - a - th }].forEach(function (r, i) {
        r.w = tw; r.h = th; var c = cost(r, -1) + i * .5 + (hit(r, L) ? 400 : 0); labels.forEach(function (l, j) { if (j !== k && hit(r, l)) c += 300; });
        if (c < bc) { bc = c; bestT = r; }
      });
      bestT.x = Math.max(pb.x, Math.min(pb.x + pb.w - tw, bestT.x)); bestT.y = Math.max(pb.y, Math.min(pb.y + pb.h - th, bestT.y));   // always inside the paper
      pin.style.setProperty("--tx", (bestT.x - q.x).toFixed(1) + "px"); pin.style.setProperty("--ty", (bestT.y - q.y).toFixed(1) + "px");
    });
  }

  var P = { open: 0, r0: 0, r1: 0, r2: 0, r3: 0, r4: 0, away: 0, coin: 0, out: 0, iris: 0, inn: 0, lift: 0, spread: 0, lab: 0 };
  var tl = null, hl = null, played = false, openST = null;
  /* ---------- the streams: what is shown follows what is wanted ---------- */
  var RV = PLACES.map(function () { return { a: 0, b: 0 }; }), TG = PLACES.map(function () { return { a: 0, b: 0 }; }), rvRaf = 0, rvLast = 0, lens = mids.map(function (m) { return m.getTotalLength(); });
  function seen(s) { return s.b - s.a > .003; }
  function rvTargets() {
    for (var k = 0; k < N; k++) {
      TG[k].a = 0; TG[k].b = k === focus ? 1 : 0;   // v52: at rest on the whole island no stream shows; a chosen place draws its own
    }
  }
  function rvStep(dt) {
    var busy = false, draining = false, k, s, g;
    for (k = 0; k < N; k++) { s = RV[k]; g = TG[k];   // anything that should not be showing drains forward into its place
      if (!seen(g) && seen(s)) { draining = true; busy = true; s.a = reduced ? s.b : Math.min(s.b, s.a + Math.max(dt * 1.4, (s.b - s.a) * (1 - Math.exp(-dt * 5)))); }
      if (!seen(g) && !seen(s)) { s.a = s.b = 0; }
    }
    for (k = 0; k < N; k++) { s = RV[k]; g = TG[k];
      if (!seen(g)) continue;
      if (!seen(s)) { if (draining) { busy = true; continue; } s.a = s.b = g.a; }   // the next waits until the last has gone
      if (reduced) { s.a = g.a; s.b = g.b; continue; }
      var db = g.b - s.b, da = g.a - s.a;
      s.b += (db < 0 ? -1 : 1) * Math.min(Math.abs(db), Math.max(dt * .5, Math.abs(db) * (1 - Math.exp(-dt * 4.2))));
      s.a += (da < 0 ? -1 : 1) * Math.min(Math.abs(da), Math.max(dt * .9, Math.abs(da) * (1 - Math.exp(-dt * 6))));
      if (Math.abs(g.b - s.b) > .0005 || Math.abs(g.a - s.a) > .0005) busy = true;
    }
    return busy;
  }
  function rvPaint() {
    var lead = -1;
    for (var k = 0; k < N; k++) {
      var s = RV[k], on = seen(s);
      rivers[k].style.visibility = on ? "" : "hidden";
      if (on) { routes[k].setAttribute("stroke-dasharray", (s.b - s.a).toFixed(4) + " 3"); routes[k].setAttribute("stroke-dashoffset", (-s.a).toFixed(4)); }
      rivers[k].classList.toggle("is-done", on && s.b > .985 && s.a < .02);
      if (on && s.a < .02 && s.b < .985) lead = k;
      // the place appears as its stream reaches it; its distance counts with the stream
      var shown = Math.max(0, Math.min(1, P["r" + k]));   // v52: P.rk is the pin's own arrival (0 to 1); its distance counts up with it
      pins[k].style.opacity = shown.toFixed(3); pins[k].style.transform = "translateY(" + (10 * (1 - shown)).toFixed(1) + "px)";
      pins[k].classList.toggle("is-reached", on && s.b > .985);
    }
    head.classList.toggle("is-on", lead >= 0);
    if (lead >= 0) { var pt = mids[lead].getPointAtLength(RV[lead].b * lens[lead]); head.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ")"); }
  }
  function rvLoop(now) {
    var dt = Math.min(.05, Math.max(0, (now - rvLast) / 1000)); rvLast = now;
    rvTargets(); var busy = rvStep(dt); rvPaint();
    rvRaf = busy ? requestAnimationFrame(rvLoop) : 0;
  }
  function rvKick() { if (!rvRaf) { rvLast = performance.now(); rvRaf = requestAnimationFrame(rvLoop); } }
  layout();
  if (reduced || !window.gsap) { sec.classList.add("is-static", "is-open"); P.open = 1; for (var q = 0; q < N; q++) P["r" + q] = 1; rvKick(); render(); return; }
  var gsap = window.gsap;
  document.documentElement.classList.add("lo-iris-on");

  /* ---------- the opening: a timeline scrubbed by the scroll (v63) ---------- */
  var D = [0, 0, 0, 0, 0].map(function () { return { v: 0 }; });
  tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
  // v63 (12 Dec, Adewale): the opening restored from the live build (HEAD): same tweens, eases, order and 0 to 36 units of scroll, pinned (about 250vh).
  tl.fromTo(lean, { rotationX: 24, y: 80, scale: .82 }, { rotationX: 10, y: 0, scale: .94, duration: 8, ease: "power3.out" }, 0);
  tl.to(seal, { scale: 1.5, rotation: 28, y: -30, duration: 2.4, ease: "power2.out" }, 8.5);
  tl.to(seal, { scale: 2.2, opacity: 0, filter: "blur(6px) brightness(1.8)", duration: 1.8, ease: "power2.in" }, 10.6);
  burst.forEach(function (b) {
    var a = parseFloat(b.style.getPropertyValue("--a")) * Math.PI / 180, d = +b.style.getPropertyValue("--d") * 3.2;
    tl.fromTo(b, { x: 0, y: 0, opacity: 0, scale: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d, opacity: 1, scale: .4, duration: 2.2, ease: "power3.out" }, 11)
      .to(b, { opacity: 0, duration: 1.4 }, 12.4);
  });
  tl.to(ribbon, { yPercent: 70, opacity: 0, duration: 3.6, ease: "power2.in" }, 11);
  tl.fromTo(P, { open: 0 }, { open: 1, duration: 23, ease: "power2.inOut" }, 13);
  tl.to(lean, { rotationX: 0, scale: 1, duration: 23, ease: "power2.inOut" }, 13);
  // the names and routes arrive as the scroll finishes unrolling; no place-by-place tour any more
  PLACES.forEach(function (pl, k) { var key = "r" + k, o = {}, f = {}; o[key] = 1; f[key] = 0; tl.fromTo(P, f, Object.assign(o, { duration: 3, ease: "power2.inOut" }), 30 + k * .6); });
  tl.to({}, { duration: .4 }, 36);

  function mapUpd() {
    var p = P.open, wl = .042 * M, d = (1 - p) * (M / 2 - wl);
    var fat = (1 + 1.1 * (1 - p)).toFixed(3);   // rolled, the paper is thick on its rods; it thins as it gives itself to the table
    rl.style.transform = "translateX(" + d.toFixed(1) + "px) scaleX(" + fat + ")"; rr.style.transform = "translateX(" + (-d).toFixed(1) + "px) scaleX(" + fat + ")";
    var ins = (3.4 + (1 - p) * (50 - 3.4)).toFixed(2) + "%";   // open, the paper tucks a little way under each roller
    paper.style.clipPath = "inset(0 " + ins + " 0 " + ins + ")";
    band.style.opacity = p > .3 ? 0 : 1;
    sec.classList.toggle("is-open", p >= .999);
    rvKick();
  }
  tl.eventCallback("onUpdate", mapUpd);
  tl.progress(1).progress(0); mapUpd();

  /* ---------- the House (v40, as it was): the coin rolls out, the iris opens, the five signatures fly to their places ---------- */
  hl = gsap.timeline({ paused: true, defaults: { ease: "none" } });   // v60 (12 Dec, Adewale): House reveal restored: scrubbed by scroll while the House's own screen is pinned
  hl.fromTo(P, { coin: 0 }, { coin: 1, duration: 8, ease: "power2.out" }, 0);   // 16 Dec: starts on entry and shows at once (was power3.inOut from .5: an empty screen first)
  hl.fromTo(P, { out: 0 }, { out: 1, duration: 5, ease: "power2.in" }, 11);
  hl.fromTo(P, { iris: 0 }, { iris: 1, duration: 6.5, ease: "power3.inOut" }, 12);
  hl.fromTo(P, { inn: 0 }, { inn: 1, duration: 4.5, ease: "power3.out" }, 16.5);
  hl.fromTo(P, { lift: 0 }, { lift: 1, duration: 5, ease: "power3.inOut" }, 21);
  [2, 1, 3, 0, 4].forEach(function (k, j) { hl.fromTo(D[k], { v: 0 }, { v: 1, duration: 5, ease: "power3.out" }, 22 + j * .9); });
  hl.fromTo(P, { spread: 0 }, { spread: 1, duration: 7, ease: "power3.inOut" }, 24.5);
  hl.fromTo(P, { lab: 0 }, { lab: 1, duration: 5, ease: "power2.out" }, 29.5);
  hl.to({}, { duration: 1 }, 36.5);

  // v88 (19 Dec, Adewale): THE HOUSE GRID AT ANY WIDTH. Every building is a square photo of one size with its caption stacked under it.
  // Captions are measured at their final width (hCap), so rows align and nothing overlaps. If the square cards do not fit the pinned screen
  // the grid flows taller: the pin gains hExtra px and the title and grid ride up through that last stretch (hShift), the reveal itself unchanged.
  var fineEl = $("[data-lo-fine]"), hCapCache = {}, hc = { key: "" }, hExtra = 0, hShift = 0, hRefTimer = 0;
  function hCap(k, w) {
    var key = k + "|" + Math.round(w); if (hCapCache[key] != null) return hCapCache[key];
    var f = deck[k], ow = f.style.width, oh = f.style.height, oi = f.style.getPropertyValue("--iw");
    f.style.width = Math.round(w) + "px"; f.style.height = "auto"; f.style.setProperty("--iw", "0px");
    var c = f.offsetHeight; f.style.width = ow; f.style.height = oh; if (oi) f.style.setProperty("--iw", oi); else f.style.removeProperty("--iw");
    return (hCapCache[key] = c);
  }
  function hCtx() {
    var vw2 = hbox.clientWidth, vh2 = hbox.clientHeight, phoneNow = phoneMQ.matches, land = vw2 > vh2 && vh2 < 560; if (land) phoneNow = false;
    var mbar = document.querySelector(".mobile-contact-bar"), barH = mbar && getComputedStyle(mbar).display !== "none" ? mbar.offsetHeight : 0;
    var lastK = irisIn.lastElementChild, tH = irisIn.offsetHeight, cH = lastK && lastK.offsetParent === irisIn ? lastK.offsetTop + lastK.offsetHeight : tH;
    var targetTop = Math.max(land ? 8 : 14, navH() * (land ? .2 : .5)), sc2 = land ? .4 : phoneNow ? .64 : Math.min(1, Math.max(.8, vh2 / 860));
    return { vw2: vw2, vh2: vh2, phoneNow: phoneNow, land: land, barH: barH, gridTop: targetTop + cH * sc2 + (land ? 8 : phoneNow ? 22 : 30) };
  }
  function hGeo() {
    var X = hCtx(), vw2 = X.vw2, vh2 = X.vh2, gridTop = X.gridTop, key = [vw2, vh2, X.barH, Math.round(gridTop)].join("|");
    if (hc.key === key) return hc;
    if (fineEl) fineEl.style.setProperty("--lo-bar", X.barH + "px");
    var fh = fineEl ? fineEl.offsetHeight : 40, mx = Math.max, rects = [], capF = [0, 0, 0, 0, 0], need, g = Math.round(mx(10, Math.min(26, vw2 * .018)));
    var pad = mx(16, vw2 * (vw2 < 700 ? .045 : .06)), W2 = Math.min(1180, vw2 - 2 * pad), L2 = (vw2 - W2) / 2, availG = vh2 - gridTop - fh - 14, i, u, c1, c2;
    if (W2 >= 800) {   // three columns: Lucrezia over Leonardo, Isabella tall, Giuliano over Queen Amina
      var nat = (W2 - 2 * g) / 3.15; u = nat;
      for (i = 0; i < 3; i++) { c1 = mx(hCap(0, u), hCap(3, u)); c2 = mx(hCap(1, u), hCap(4, u)); u = Math.min(nat, mx((availG - c1 - c2 - g) / 2, Math.min(nat, 200))); }
      c1 = mx(hCap(0, u), hCap(3, u)); c2 = mx(hCap(1, u), hCap(4, u));
      var isaW = Math.min(W2 - 2 * u - 2 * g, 2.1 * u), tot = 2 * u + isaW + 2 * g, LL = (vw2 - tot) / 2, cc = LL + u + g, c3 = cc + isaW + g, r1 = u + c1, r2 = u + c2, H = r1 + g + r2;
      rects[0] = [LL, gridTop, u, r1]; rects[1] = [LL, gridTop + r1 + g, u, r2]; rects[2] = [cc, gridTop, isaW, H]; rects[3] = [c3, gridTop, u, r1]; rects[4] = [c3, gridTop + r1 + g, u, r2];
      capF[2] = 0; need = H;
    } else {           // Isabella across the top, then the four squares (a row of four, or two by two on narrow screens)
      var iH = Math.round(W2 < 640 ? W2 * .95 : Math.min(W2 * .6, 440)), y = gridTop + iH + g;
      rects[2] = [L2, gridTop, W2, iH]; capF[2] = 0;
      if (W2 >= 640) {
        u = (W2 - 3 * g) / 4; c1 = mx(hCap(0, u), hCap(1, u), hCap(3, u), hCap(4, u));
        [0, 1, 3, 4].forEach(function (k, j) { rects[k] = [L2 + j * (u + g), y, u, u + c1]; }); need = y + u + c1 - gridTop;
      } else {
        u = (W2 - g) / 2; c1 = mx(hCap(0, u), hCap(3, u)); c2 = mx(hCap(1, u), hCap(4, u)); var y2 = y + u + c1 + g;
        rects[0] = [L2, y, u, u + c1]; rects[3] = [L2 + u + g, y, u, u + c1]; rects[1] = [L2, y2, u, u + c2]; rects[4] = [L2 + u + g, y2, u, u + c2]; need = y2 + u + c2 - gridTop;
      }
    }
    for (i = 0; i < 5; i++) if (i !== 2) capF[i] = rects[i][3] - rects[i][2];
    hc = { key: key, rects: rects, capF: capF, need: need, fineTop: gridTop + need + 14, E: Math.max(0, Math.ceil(gridTop + need + 14 + fh - vh2)) };
    return hc;
  }
  function applyFine(G) { if (fineEl) { fineEl.style.top = G.fineTop.toFixed(1) + "px"; fineEl.style.transform = "translateY(" + (-hShift).toFixed(1) + "px)"; } }
  function ensureFit() {   // the pin's extra height follows the grid's need; ScrollTrigger re-measures when it changes
    if (!hpin || !hbox || !deck.length) return;
    var G = hGeo(); if (Math.abs(G.E - hExtra) < 2) return;
    hExtra = G.E; hpin.style.setProperty("--lo-extra", hExtra + "px");
    if (window.ScrollTrigger) { clearTimeout(hRefTimer); hRefTimer = setTimeout(function () { window.ScrollTrigger.refresh(); }, 60); }
  }
  function refit() { hCapCache = {}; hc = { key: "" }; ensureFit(); }
  window.addEventListener("resize", function () { hc = { key: "" }; ensureFit(); });
  window.addEventListener("load", refit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
  function applyShift(v) { hShift = v; deck.length && (deck[0].parentNode.style.transform = v ? "translateY(" + (-v).toFixed(1) + "px)" : ""); if (hc.fineTop != null) applyFine(hc); houseUpd(); }

  function houseUpd() {   // v61 (12 Dec, Adewale): the cue shows from the House's first frame, so the stage is never an empty box
    var t = 100 + hl.time();   // the House's own v40 time
    // the House: map away, coin out of her mark, lift, iris
    var aw = P.away, c = P.coin, o = P.out;
    var cx = GEO.ix * (1 - c), cy = GEO.iy * (1 - c), sc = GEO.f * (.08 + .92 * c) * (1 + .5 * o);
    coinBox.style.transform = "translate(" + cx.toFixed(1) + "px," + (cy + GEO.cy).toFixed(1) + "px) rotate(" + (-540 * (1 - c)).toFixed(1) + "deg) scale(" + sc.toFixed(4) + ")";
    coinBox.style.opacity = (c <= 0 ? 0 : Math.min(1, c * 6) * (1 - o)).toFixed(3);
    coinBox.style.visibility = c <= 0 || o >= 1 ? "hidden" : "visible";
    hint2.style.opacity = (Math.max(0, Math.min(1, (t - 100.2) / 1.2)) * Math.max(0, 1 - (t - 110.5) / 1.2)).toFixed(3);
    // the Midas touch: as the coin lifts, molten gold blooms from it and a burst of gold dust flies out
    var mo = Math.max(0, Math.min(1, (t - 110.5) / 8.5)), bloom = Math.sin(Math.PI * mo);
    midas.style.opacity = (bloom * .8).toFixed(3); midas.style.transform = "translate(" + (GEO.ix * 0).toFixed(1) + "px," + GEO.cy.toFixed(1) + "px) scale(" + (.4 + 1.6 * mo).toFixed(3) + ")";
    midas.style.visibility = mo > 0 && mo < 1 ? "visible" : "hidden";
    var dq = Math.max(0, Math.min(1, (t - 111) / 6)), de = 1 - Math.pow(1 - dq, 3);
    dust.forEach(function (d) { d.el.style.transform = "translate(" + (Math.cos(d.a) * d.r * de).toFixed(1) + "px," + (Math.sin(d.a) * d.r * de + GEO.cy).toFixed(1) + "px) scale(" + (1 - .6 * dq).toFixed(3) + ")"; d.el.style.opacity = (dq > 0 && dq < 1 ? Math.sin(Math.PI * dq) : 0).toFixed(3); });
    irisIn.classList.toggle("is-gilt", P.inn > .96);
    iris.style.clipPath = "circle(" + (P.iris * 88).toFixed(2) + "% at 50% " + (50 + 0).toFixed(1) + "%)";
    iris.style.visibility = P.iris <= 0 ? "hidden" : "visible";
    var vh2 = hbox.clientHeight, vw2 = hbox.clientWidth, phoneNow = phoneMQ.matches, lf = P.lift, inn = P.inn;
    // the ring of light rides the opening edge, then lets go
    var R = P.iris * .88 * Math.sqrt(vw2 * vw2 + vh2 * vh2) / Math.SQRT2;
    ring.style.width = ring.style.height = (2 * R).toFixed(1) + "px"; ring.style.marginLeft = ring.style.marginTop = (-R).toFixed(1) + "px";
    ring.style.opacity = (P.iris > 0 && P.iris < 1 ? Math.sin(Math.PI * P.iris) : 0).toFixed(3);
    // the title: crest turns into the light, the words rise one after another; then it steps up and makes room
    var land = vw2 > vh2 && vh2 < 560; if (land) phoneNow = false;   // landscape phones lay the House out as on a desktop, smaller
    var tTop = irisIn.offsetTop, tH = irisIn.offsetHeight, targetTop = Math.max(land ? 8 : 14, navH() * (land ? .2 : .5)), sc2 = land ? .4 : phoneNow ? .64 : Math.min(1, Math.max(.8, vh2 / 860));   // 16 Dec: desktop title stays full size, matching Amenities (was .56); eases to .8 only on short screens
    irisIn.style.opacity = Math.min(1, inn * 1.6).toFixed(3);
    irisIn.style.transform = "translateY(" + ((targetTop - tTop) * lf - hShift).toFixed(1) + "px) scale(" + (1 - (1 - sc2) * lf).toFixed(4) + ")";
    if (crest) crest.style.transform = "rotateY(" + (90 * (1 - Math.min(1, inn * 1.4))).toFixed(1) + "deg)"; if (crest) crest.style.opacity = sc2 > .7 && !phoneNow ? Math.max(0, 1 - lf * 1.6).toFixed(3) : "";   // 16 Dec: at full size the lifted crest would sit under the menu bar
    tWords.forEach(function (w, i) { var q = Math.max(0, Math.min(1, (inn - .12 - i * .025) / .4));   /* v113 (19 Dec, Adewale): the words rise almost together, so a paused scroll never leaves "The House" alone and off to one side with "of Sujimoto." still invisible */ w.style.opacity = q.toFixed(3); w.style.transform = "translateY(" + (38 * (1 - q)).toFixed(1) + "px)"; w.style.filter = q < 1 ? "blur(" + (6 * (1 - q)).toFixed(1) + "px)" : ""; });
    // the five signatures: dealt into a fan, then laid out as the House's line (the v32 cards)
    if (t > 104 && !deckWarm && sec.getBoundingClientRect().top < innerHeight * 2.5) {   /* v131: only once the House is near (the timeline reads "past 104" before the first scroll, which fetched all five at page load) */ deckWarm = true; deck.forEach(function (f) { var im = f.querySelector("img"); if (im) { im.loading = "eager"; if (im.decode) im.decode().catch(function () {}); } }); }
    if (t > 121.5 && deck.length) {
      var gx0 = hGeo(), rects = gx0.rects;   // v88 (19 Dec, Adewale): the grid's geometry comes from hGeo (square photos, measured captions, any width)
      applyFine(gx0);
      var dw = phoneNow ? vw2 * .3 : Math.max(120, Math.min(232, vw2 * .15)), dh = dw * 4 / 3, fcx = vw2 / 2, fcy = vh2 * .64, sp = P.spread, lab = P.lab;
      deck.forEach(function (f) {
        var k = +f.getAttribute("data-k"), v = D[k].v, o = k - 2, big = k === 2 ? 1.12 : 1;
        var fw = dw * big, fh = dh * big, fx = fcx + o * dw * .42, fy = fcy + Math.abs(o) * dw * .06 + (1 - v) * vh2 * .7, fr = o * 7.5;
        var r = rects[k], gx = r[0] + r[2] / 2, gy = r[1] + r[3] / 2;
        // the arc: each card lifts a little on its way, like a card being placed on the table
        var arcY = -Math.sin(Math.PI * sp) * (phoneNow ? 20 : 40) * (1 + Math.abs(o) * .3);
        var w = fw + (r[2] - fw) * sp, h = fh + (r[3] - fh) * sp, x = fx + (gx - fx) * sp, y = fy + (gy - fy) * sp + arcY, rot = fr * (1 - sp);
        f.style.width = w.toFixed(1) + "px"; f.style.height = h.toFixed(1) + "px";
        var capNow = k === 2 && false ? 0 : gx0.capF[k] * sp; f.style.setProperty("--cap", capNow.toFixed(1) + "px"); f.style.setProperty("--iw", Math.max(0, h - capNow).toFixed(1) + "px");   // v88: photo height = card height less the caption
        f.style.transform = "translate(" + (x - w / 2).toFixed(1) + "px," + (y - h / 2).toFixed(1) + "px) rotate(" + rot.toFixed(2) + "deg)";
        f.style.opacity = Math.min(1, v * 2).toFixed(3);
        f.style.visibility = v <= 0 ? "hidden" : "visible";
        f.style.setProperty("--lab", Math.max(0, Math.min(1, (lab - (k === 2 ? 0 : .12 + (k > 2 ? k - 1 : k + 1) * .08)) / .7)).toFixed(3));
        f.classList.toggle("is-live", lab > .6);
        f.classList.toggle("is-gilt", sp > .97 && v > .97);   // the gleam passes once as it lands
      });
      if (motes) { motes.style.opacity = lab.toFixed(3); motesOn(lab > 0 && t < 136); }
    } else {
      deck.forEach(function (f) { f.style.visibility = "hidden"; f.style.opacity = 0; f.classList.remove("is-live", "is-gilt"); });
      if (motes) { motes.style.opacity = 0; motesOn(false); }
    }
  }
  // v32's gold motes, drifting over the House once the line is laid
  var mOn = false, mCtx = motes && motes.getContext ? motes.getContext("2d") : null, mP = [];
  function motesOn(v) { return; /* v88 (19 Dec, Adewale): drifting gold motes removed */ if (!mCtx || v === mOn) return; mOn = v; if (v) { sizeMotes(); requestAnimationFrame(moteFrame); } }
  function sizeMotes() { var w = motes.offsetWidth, h = motes.offsetHeight, d = Math.min(2, window.devicePixelRatio || 1); motes.width = w * d; motes.height = h * d; mCtx.setTransform(d, 0, 0, d, 0, 0);
    mP = []; for (var i = 0; i < Math.round(w * h / 14000); i++) mP.push({ x: Math.random() * w, y: Math.random() * h, r: .5 + Math.random() * 1.8, v: .1 + Math.random() * .35, a: Math.random() * 6.3 }); }
  function moteFrame(tm) {
    if (!mOn) { mCtx.clearRect(0, 0, motes.width, motes.height); return; }
    var w = motes.offsetWidth, h = motes.offsetHeight; mCtx.clearRect(0, 0, w, h);
    mP.forEach(function (q) { q.y -= q.v; q.x += Math.sin(tm / 2000 + q.a) * .3; if (q.y < -5) { q.y = h + 5; q.x = Math.random() * w; }
      mCtx.beginPath(); mCtx.arc(q.x, q.y, q.r, 0, 6.283); mCtx.fillStyle = "rgba(244,176,62," + (.25 + .45 * Math.abs(Math.sin(tm / 1400 + q.a))).toFixed(3) + ")"; mCtx.fill(); });
    requestAnimationFrame(moteFrame);
  }
  hl.eventCallback("onUpdate", houseUpd);
  // v88 (19 Dec, Adewale): NO EMPTY LEAD-IN. The scrub starts with the coin already shown (and, on phones and narrow windows, the iris about to open),
  // so the House is on screen the moment it is reached instead of an empty wine screen: the pin's scrub drives hl from hOff() to 1.
  function hOff() { return (phoneMQ.matches ? 10.5 : 6) / 36.5; }
  var hLead = gsap.timeline({ paused: true, defaults: { ease: "none" } }); hLead.fromTo(hl, { progress: hOff() }, { progress: 1, duration: 1 });
  hl.progress(1).progress(hOff()); houseUpd();
  layout();

  // once open, the map follows the hand a little
  var tx = 0, ty = 0, px = 0, py = 0, raf = 0;
  map.addEventListener("pointermove", function (e) { return; var r = map.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; if (!raf) raf = requestAnimationFrame(tilt); });
  map.addEventListener("pointerleave", function () { tx = ty = 0; if (!raf) raf = requestAnimationFrame(tilt); });
  function tilt() {
    px += (tx - px) * .08; py += (ty - py) * .08;
    /* v63 (12 Dec, Adewale): map hover. The 3D tilt of the paper broke hit-testing (elementFromPoint returned .lo-lean over every pin), so it is off */ if (false && sec.classList.contains("is-open") && !exploring) paper.style.transform = "rotateY(" + (px * 3).toFixed(2) + "deg) rotateX(" + (-py * 2.5).toFixed(2) + "deg)";
    raf = Math.abs(tx - px) + Math.abs(ty - py) > .002 ? requestAnimationFrame(tilt) : 0;
  }

  // v63: pinned while the opening scrubs (as HEAD), then the pin releases
  var watch = sec.querySelector(".lo-sticky") || sec;
  if (window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
    var pw = document.createElement("div"); pw.className = "lo-open-pin"; watch.parentNode.insertBefore(pw, watch); pw.appendChild(watch);
    openST = window.ScrollTrigger.create({ trigger: pw, start: "top top", end: "bottom bottom", scrub: .6, animation: tl, invalidateOnRefresh: true,
      onRefreshInit: layout, onRefresh: function () { var pr = tl.progress(); tl.progress(1).progress(pr); mapUpd(); } });
  } else { tl.progress(1); }
  // v60 (12 Dec, Adewale): House reveal restored. The House's own screen is pinned (CSS sticky inside .lo-house-pin) and the
  // coin, the iris, the title and the five cards are scrubbed by the scroll, as in v40. The map above is untouched and never pins.
  if (window.ScrollTrigger && hpin) {
    window.ScrollTrigger.create({
      trigger: hpin, start: "top 45%", end: function () { return "bottom-=" + hExtra + " bottom"; }, scrub: .6, animation: hLead,   // 16 Dec: begins as the House slides in (was "top top") invalidateOnRefresh: true,
      onRefresh: function () { var pr = hl.progress(); hl.progress(1).progress(pr); hLead.invalidate(); houseUpd(); }
    });
  }
  ensureFit();
  if (window.ScrollTrigger && hpin) window.ScrollTrigger.create({ trigger: hpin, start: function () { return "bottom-=" + hExtra + " bottom"; }, end: "bottom bottom", scrub: true, invalidateOnRefresh: true, onUpdate: function (st) { applyShift(hExtra * st.progress); }, onRefresh: function (st) { applyShift(hExtra * st.progress); } });   // v88: the grid and title ride up through the extra stretch
  window.addEventListener("load", function () { layout(); });
  // the meeting with the wine of Why invest above: the top is still wine as the page arrives, clearing to the dusk
  if (window.ScrollTrigger) { window.ScrollTrigger.create({ trigger: sec, start: "top bottom", end: "top top", onUpdate: function (s) { sec.style.setProperty("--lo-in", (1 - s.progress).toFixed(3)); } }); }
})();
