/* ==========================================================================
   SCENE 06 (v33) — WHERE SHE STANDS: the scroll that opens.
   One timeline scrubbed while the scene is pinned (units 0 → 100):
     0–8      the rolled map rises toward you, tied with the crimson ribbon and the gold seal
     8–15     the seal lifts and breaks in a burst of gold; the ribbon falls away
     13–36    the rollers part and the parchment opens from its centre, lying back onto the table
     36–40    Isabella's crest begins to pulse
     40–80    the routes draw out from her one by one; each journey counts its distance (v39: five, as rivers)
     37–84    the camera flies: Isabella → Ikoyi → back → the embassies → back → the airport → the whole island
     84–102   it holds; every place answers a tap (map or list): the camera flies there, the detail opens
   v39 (9 Dec): five places only (copy document: Silverbird Galleria, the U.S. Consulate General, Standard
   Chartered; and Ikoyi and the airport as before), set at 40 + 8.4k. Each route is a river: a channel that
   widens as it flows from her, with a gold current running along it, revealed as the journey is made.
   The map tours itself (assets/tour.js): the seal breaks, the map opens, and each place is visited in turn
   until the reader scrolls or chooses a place; it rests on the whole island.
     102–118  the map withdraws; Isabella's mark rolls out of it and becomes the House's coin
     118–128  the coin turns in the light: THE HOUSE OF SUJIMOTO
     128–150  the coin lifts away, the iris opens, and the House receives you
   v40 (9 Dec): THE MIDAS TOUCH, and half the length. The House now takes 100–137.5 (it took 102–187):
     100–108.5  the map withdraws as the coin rolls out of her mark   108.5–111  the coin turns in the light
     111–118.5  the coin lifts in a bloom of molten gold and a burst of gold dust; the iris opens on a ring of gold
     116.5–126  the title rises and steps up   122–131.5  the five signatures fly straight to their places,
     each gilded by a passing gleam as it lands; Isabella's card is the new aerial render. The tour plays it.
   ========================================================================== */
(function () {
  "use strict";
  var sec = document.querySelector("[data-lo]");
  if (!sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || sec).querySelectorAll(s)); };
  var sticky = $(".lo-sticky"), stage = $("[data-lo-stage]"), map = $("[data-lo-map]"), lean = $("[data-lo-lean]"), paper = $("[data-lo-paper]"), zoom = $("[data-lo-zoom]");
  var rl = $("[data-lo-rl]"), rr = $("[data-lo-rr]"), band = $("[data-lo-band]"), seal = $("[data-lo-seal]"), ribbon = $("[data-lo-ribbon]"), burst = $$("[data-lo-burst] i"), cue = $("[data-lo-cue]");
  var deck = $$("[data-lo-deck] .lo-card5"), motes = $("[data-lo-motes]"), crest = $(".lo-crest"), houseT = $(".lo-house-t"), coinBox = $("[data-lo-coin]"), hint2 = $("[data-lo-hint2]"), iris = $("[data-lo-iris]"), irisIn = $("[data-lo-irisin]"), copy = $(".lo-copy");
  var ISA = { x: 37.9, y: 63.3 }, OVER = { x: 50, y: 50, s: 1 };
  var routesSvg = $("[data-lo-routes]"), pins = $$("[data-lo-pin]"), rows = $$("[data-lo-go]"), card = $("[data-lo-card]");
  // the places, as the copy document names them (category and distance as supplied)
  var PLACES = [
    { name: "Silverbird Galleria", cat: "Mall", d: "3 min drive", x: 28, y: 74.5, w: .9 },
    { name: "U.S. Consulate General", cat: "Consulate", d: "~2.7 km", x: 10.5, y: 88.5, w: 1.3 },
    { name: "Standard Chartered Nigeria HQ", cat: "International bank", d: "~1.6 km", x: 20, y: 55, w: 1 },
    { name: "Ikoyi", cat: "", d: "7 min", x: 45.9, y: 19.7, w: 1.4 },
    { name: "The airport", cat: "", d: "18 min", x: 9.2, y: 13, w: 1.8 }];
  var N = PLACES.length, AT = function (k) { return 40 + 8.4 * k; };
  var phoneMQ = window.matchMedia("(max-width: 860px), (max-aspect-ratio: 4/5)");

  // phones: the places as three tiles under the map
  var mlist = document.createElement("div"); mlist.className = "lo-mlist";
  PLACES.forEach(function (p, k) { var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-lo-go", k); b.innerHTML = "<b>" + p.d + "</b>" + (k === 2 ? "Standard Chartered" : p.name); mlist.appendChild(b); });
  stage.appendChild(mlist);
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

  /* ---------- the camera ----------
     CAM is where the scroll wants the eye; VIEW is what is shown. Without a chosen place VIEW follows CAM;
     a chosen place flies VIEW there along an arc (out, across, in), and scrolling on hands it back. */
  var CAM = { x: 50, y: 50, s: 1 }, VIEW = { x: 50, y: 50, s: 1 }, flight = null, handing = false;
  function W() { return M; } function H() { return M * 1125 / 2020; }
  function render() {
    var w = W(), h = H(), s = Math.max(1, VIEW.s);
    var tx = w / 2 - VIEW.x / 100 * w * s, ty = h / 2 - VIEW.y / 100 * h * s;
    tx = Math.min(0, Math.max(w - w * s, tx)); ty = Math.min(0, Math.max(h - h * s, ty));
    zoom.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0) scale(" + s.toFixed(4) + ")";
    zoom.style.setProperty("--cs", s.toFixed(4));
  }
  function fly(to, dur, done) {
    if (flight) flight.kill();
    var from = { x: VIEW.x, y: VIEW.y, s: VIEW.s }, dist = Math.hypot(to.x - from.x, to.y - from.y), dip = Math.min(from.s, to.s) - Math.min(.55, dist / 110);
    var o = { p: 0 };
    flight = window.gsap.to(o, { p: 1, duration: dur || 1.5, ease: "power2.inOut", onUpdate: function () {
      var p = o.p, e = p; VIEW.x = from.x + (to.x - from.x) * e; VIEW.y = from.y + (to.y - from.y) * e;
      // the arc: rise out of the map mid-flight, settle into the place
      var lin = from.s + (to.s - from.s) * p; VIEW.s = Math.max(1, lin - (lin - Math.max(1, dip)) * Math.sin(Math.PI * p));
      render();
    }, onComplete: function () { flight = null; if (done) done(); } });
  }

  /* ---------- the detail card ---------- */
  var cardK = -2;
  function showCard(k) {
    if (k === cardK) return; cardK = k;
    if (k < 0) { card.classList.remove("is-on"); return; }
    var p = PLACES[k];
    card.classList.remove("is-on"); void card.offsetWidth;
    card.classList.toggle("is-top", p.y > 60);
    card.innerHTML = "<b>" + p.name + "</b><span>" + (p.cat ? p.cat + " · " : "") + "<em>" + p.d + "</em> from Isabella, Victoria Island</span>";
    card.classList.add("is-on");
  }
  var markK = -9;
  function mark(k) {
    rivers.forEach(function (r, j) { r.classList.toggle("is-on", j === k); });
    routesSvg.classList.toggle("is-focus", k >= 0);
    pins.forEach(function (p, j) { p.classList.toggle("is-on", j === k); });
    rows.forEach(function (b) { b.classList.toggle("is-on", +b.getAttribute("data-lo-go") === k); });
    // phones: the row of tiles slides to the place on show
    if (k !== markK) { markK = k; var mb = k >= 0 ? mlist.querySelector('[data-lo-go="' + k + '"]') : null; if (mb && mlist.scrollWidth > mlist.clientWidth + 2) mlist.scrollTo({ left: Math.max(0, mb.offsetLeft - 12), behavior: "smooth" }); }
  }

  /* ---------- focus a place (tap) ---------- */
  var focus = -1, focusT = 0;
  function setFocus(k) {
    focus = focus === k ? -1 : k;
    focusT = window.__loT || 0;
    if (focus >= 0) { var p = PLACES[focus]; handing = false; mark(focus); showCard(focus); rvKick(); fly({ x: p.x, y: p.y, s: 2.1 }, 1.6); }
    else release();
  }
  function release() {
    focus = -1; mark(-1); showCard(-1); handing = true; rvKick();
    if (window.gsap) fly({ x: CAM.x, y: CAM.y, s: CAM.s }, 1.1, function () { handing = false; });
    else { handing = false; VIEW.x = CAM.x; VIEW.y = CAM.y; VIEW.s = CAM.s; render(); }
  }
  rows.concat(pins).forEach(function (b) { b.addEventListener("click", function () { if (!sec.classList.contains("is-open")) return; setFocus(+(b.getAttribute("data-lo-go") || b.getAttribute("data-lo-pin"))); }); });

  /* ---------- layout ---------- */
  var pinWrap = null, M = 840;
  function navH() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 72; }
  function layout() {
    var phone = phoneMQ.matches;
    if (phone && !pinWrap) { pinWrap = document.createElement("div"); pinWrap.className = "lo-pin-wrap"; sec.insertBefore(pinWrap, sticky); pinWrap.appendChild(sticky); }
    else if (!phone && pinWrap) { sec.insertBefore(sticky, pinWrap); pinWrap.remove(); pinWrap = null; }
    var vw = sticky.clientWidth, vh = sticky.clientHeight, nh = navH();
    if (!phone) {
      var k = Math.min(vw / 1440, (vh - nh) / (900 - 104)), L = (vw - 1440 * k) / 2, T = nh - 104 * k;
      stage.style.transform = "translate(" + L.toFixed(1) + "px," + T.toFixed(1) + "px) scale(" + k.toFixed(4) + ")";
    } else stage.style.transform = "none";
    M = map.offsetWidth;
    // where Isabella sits on screen (the coin is born there), and how big the coin may be
    var kk = phone ? 1 : Math.min(vw / 1440, (vh - nh) / (900 - 104)), LL = phone ? 0 : (vw - 1440 * kk) / 2, TT = phone ? 0 : nh - 104 * kk;
    var mx = map.offsetLeft, my = map.offsetTop;
    GEO.ix = LL + (mx + ISA.x / 100 * M) * kk - vw / 2; GEO.iy = TT + (my + ISA.y / 100 * H()) * kk - (vh + nh) / 2;
    GEO.cy = nh / 2; GEO.f = Math.min(440, (vh - nh) * .62, vw * .78) / 440;
    if (typeof render === "function") render();
  }
  var GEO = { ix: 0, iy: 0, cy: 0, f: 1 }, deckWarm = false;
  // v40: the Midas touch: a bloom of molten gold and a ring of gold dust, both born where the coin lifts
  var midas = document.createElement("i"); midas.className = "lo-midas"; midas.setAttribute("aria-hidden", "true"); sticky.appendChild(midas);
  var dustBox = document.createElement("span"); dustBox.className = "lo-dust"; dustBox.setAttribute("aria-hidden", "true"); sticky.appendChild(dustBox);
  var dust = []; for (var di = 0; di < 34; di++) { var de0 = document.createElement("i"); de0.style.setProperty("--s", (2 + Math.random() * 4).toFixed(1) + "px"); dustBox.appendChild(de0); dust.push({ el: de0, a: Math.random() * Math.PI * 2, r: 140 + Math.random() * 360 }); }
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
  layout();

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var P = { open: 0, r0: 0, r1: 0, r2: 0, r3: 0, r4: 0, t0: 0, t1: 0, t2: 0, t3: 0, t4: 0, away: 0, coin: 0, out: 0, iris: 0, inn: 0, lift: 0, spread: 0, lab: 0 };
  /* ---------- the streams: what is shown follows what is wanted ---------- */
  var RV = PLACES.map(function () { return { a: 0, b: 0 }; }), TG = PLACES.map(function () { return { a: 0, b: 0 }; }), rvRaf = 0, rvLast = 0, lens = mids.map(function (m) { return m.getTotalLength(); });
  function seen(s) { return s.b - s.a > .003; }
  function rvTargets() {
    for (var k = 0; k < N; k++) {
      if (focus >= 0) { TG[k].a = 0; TG[k].b = k === focus ? 1 : 0; }
      else { TG[k].b = P["r" + k]; TG[k].a = Math.min(P["t" + k], TG[k].b); }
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
      var pv = Math.max(P["r" + k], s.b), shown = Math.max(0, Math.min(1, (pv - .8) / .2)), cv = on ? s.b : P["r" + k];
      pins[k].style.opacity = shown.toFixed(3); pins[k].style.transform = "translateY(" + (10 * (1 - shown)).toFixed(1) + "px)";
      pins[k].classList.toggle("is-reached", on && s.b > .985);
      pins[k].querySelectorAll("[data-lo-n]").forEach(function (e) { var n = +e.getAttribute("data-lo-n"), dp = (String(n).split(".")[1] || "").length, v = (n * cv).toFixed(dp); if (e.textContent !== v) e.textContent = v; });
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
  if (reduced || !window.gsap || !window.ScrollTrigger) { sec.classList.add("is-static", "is-open"); for (var q = 0; q < N; q++) { P["r" + q] = 1; P["t" + q] = 1; } rvKick(); render(); return; }
  var gsap = window.gsap, ST = window.ScrollTrigger; gsap.registerPlugin(ST);
  document.documentElement.classList.add("lo-iris-on");

  /* ---------- the timeline ---------- */
  var D = [0, 0, 0, 0, 0].map(function () { return { v: 0 }; });
  var tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
  tl.fromTo(lean, { rotationX: 24, y: 80, scale: .82 }, { rotationX: 10, y: 0, scale: .94, duration: 8, ease: "power3.out" }, 0);
  tl.to(cue, { opacity: 0, duration: 2 }, 8);
  // the seal lifts and breaks; gold flies; the ribbon falls away
  tl.to(seal, { scale: 1.5, rotation: 28, y: -30, duration: 2.4, ease: "power2.out" }, 8.5);
  tl.to(seal, { scale: 2.2, opacity: 0, filter: "blur(6px) brightness(1.8)", duration: 1.8, ease: "power2.in" }, 10.6);
  burst.forEach(function (b) {
    var a = parseFloat(b.style.getPropertyValue("--a")) * Math.PI / 180, d = +b.style.getPropertyValue("--d") * 3.2;
    tl.fromTo(b, { x: 0, y: 0, opacity: 0, scale: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d, opacity: 1, scale: .4, duration: 2.2, ease: "power3.out" }, 11)
      .to(b, { opacity: 0, duration: 1.4 }, 12.4);
  });
  tl.to(ribbon, { yPercent: 70, opacity: 0, duration: 3.6, ease: "power2.in" }, 11);
  // the rollers part
  tl.fromTo(P, { open: 0 }, { open: 1, duration: 23, ease: "power2.inOut" }, 13);
  tl.to(lean, { rotationX: 0, scale: 1, duration: 23, ease: "power2.inOut" }, 13);
  // the routes, one by one
  PLACES.forEach(function (pl, k) { var key = "r" + k, o = {}, f = {}; o[key] = 1; f[key] = 0; tl.fromTo(P, f, Object.assign(o, { duration: 6.4, ease: "power2.inOut" }), AT(k)); });
  // v43: as the eye leaves each place its stream drains forward into it, gone before the next sets out
  PLACES.forEach(function (pl, k) { var key = "t" + k, o = {}, f = {}; o[key] = 1; f[key] = 0; tl.fromTo(P, f, Object.assign(o, { duration: 1.7, ease: "power1.in" }), k < N - 1 ? AT(k) + 6.6 : AT(k) + 7.2); });
  // the camera's journey (scrubbed): out to each place along her route, back to her, and on
  function cam(to, at, dur, ease) { tl.to(CAM, { x: to.x, y: to.y, s: to.s, duration: dur, ease: ease || "power2.inOut" }, at); }
  var near = { x: ISA.x, y: ISA.y, s: 1.5 }, back = { x: ISA.x, y: ISA.y, s: 1.3 };
  cam(near, 37, 4);
  PLACES.forEach(function (p, k) { var at = AT(k) + .6; if (k) cam(back, at - 2.6, 2.2); cam({ x: p.x, y: p.y, s: 1.95 }, at, 5.8); });
  cam(OVER, AT(N - 1) + 7.8, 8);
  // the map withdraws; the coin rolls out of Isabella's mark; it turns; it lifts; the iris opens
  tl.fromTo(P, { away: 0 }, { away: 1, duration: 6, ease: "power2.inOut" }, 100);
  tl.fromTo(P, { coin: 0 }, { coin: 1, duration: 8, ease: "power3.inOut" }, 100.5);
  tl.fromTo(P, { out: 0 }, { out: 1, duration: 5, ease: "power2.in" }, 111);
  tl.fromTo(P, { iris: 0 }, { iris: 1, duration: 6.5, ease: "power3.inOut" }, 112);
  tl.fromTo(P, { inn: 0 }, { inn: 1, duration: 4.5, ease: "power3.out" }, 116.5);
  // the title steps back; the House's five signatures rise into a fan, then open into the line
  tl.fromTo(P, { lift: 0 }, { lift: 1, duration: 5, ease: "power3.inOut" }, 121);
  [2, 1, 3, 0, 4].forEach(function (k, j) { tl.fromTo(D[k], { v: 0 }, { v: 1, duration: 5, ease: "power3.out" }, 122 + j * .9); });
  tl.fromTo(P, { spread: 0 }, { spread: 1, duration: 7, ease: "power3.inOut" }, 124.5);
  // landed: the cards come alive as they did in v32 — the labels rise, the frames draw, the gold motes drift
  tl.fromTo(P, { lab: 0 }, { lab: 1, duration: 5, ease: "power2.out" }, 129.5);
  tl.to({}, { duration: 1 }, 136.5);

  function derived() {
    var t = tl.time(); window.__loT = t; var p = P.open, wl = .042 * M, d = (1 - p) * (M / 2 - wl);
    // rolled, the paper is thick on its rods; it thins as it gives itself to the table
    var fat = (1 + 1.1 * (1 - p)).toFixed(3);
    rl.style.transform = "translateX(" + d.toFixed(1) + "px) scaleX(" + fat + ")"; rr.style.transform = "translateX(" + (-d).toFixed(1) + "px) scaleX(" + fat + ")";
    var ins = (4.2 + (1 - p) * (50 - 4.2)).toFixed(2) + "%";
    paper.style.clipPath = "inset(0 " + ins + " 0 " + ins + ")";
    band.style.opacity = p > .3 ? 0 : 1;
    sec.classList.toggle("is-open", p >= .999 && t > 36 && t < 100);
    rvKick();
    // scrolling on takes the eye back from a chosen place
    if (focus >= 0 && (t < 36 || t > 99 || Math.abs(t - focusT) > 2)) release();
    if (focus < 0) {
      // the scripted tour names where the eye is
      var sk = -1; PLACES.forEach(function (pl, k) { if (t >= AT(k) + 3.6 && t < AT(k) + (k < N - 1 ? 7 : 7.6)) sk = k; });
      mark(sk); showCard(sk);
      if (!handing) { VIEW.x = CAM.x; VIEW.y = CAM.y; VIEW.s = CAM.s; render(); }
    }
    // the House: map away, coin out of her mark, lift, iris
    var aw = P.away, c = P.coin, o = P.out;
    stage.style.opacity = (1 - aw).toFixed(3);
    stage.style.filter = aw > 0 ? "blur(" + (aw * 6).toFixed(1) + "px)" : "";
    stage.style.visibility = aw >= .999 ? "hidden" : "";
    sec.classList.toggle("is-house", t > 100);
    var cx = GEO.ix * (1 - c), cy = GEO.iy * (1 - c), sc = GEO.f * (.08 + .92 * c) * (1 + .5 * o);
    coinBox.style.transform = "translate(" + cx.toFixed(1) + "px," + (cy + GEO.cy).toFixed(1) + "px) rotate(" + (-540 * (1 - c)).toFixed(1) + "deg) scale(" + sc.toFixed(4) + ")";
    coinBox.style.opacity = (c <= 0 ? 0 : Math.min(1, c * 6) * (1 - o)).toFixed(3);
    coinBox.style.visibility = c <= 0 || o >= 1 ? "hidden" : "visible";
    hint2.style.opacity = (Math.max(0, Math.min(1, (t - 107.5) / 1.5)) * Math.max(0, 1 - (t - 110.5) / 1.2)).toFixed(3);
    // the Midas touch: as the coin lifts, molten gold blooms from it and a burst of gold dust flies out
    var mo = Math.max(0, Math.min(1, (t - 110.5) / 8.5)), bloom = Math.sin(Math.PI * mo);
    midas.style.opacity = (bloom * .8).toFixed(3); midas.style.transform = "translate(" + (GEO.ix * 0).toFixed(1) + "px," + GEO.cy.toFixed(1) + "px) scale(" + (.4 + 1.6 * mo).toFixed(3) + ")";
    midas.style.visibility = mo > 0 && mo < 1 ? "visible" : "hidden";
    var dq = Math.max(0, Math.min(1, (t - 111) / 6)), de = 1 - Math.pow(1 - dq, 3);
    dust.forEach(function (d) { d.el.style.transform = "translate(" + (Math.cos(d.a) * d.r * de).toFixed(1) + "px," + (Math.sin(d.a) * d.r * de + GEO.cy).toFixed(1) + "px) scale(" + (1 - .6 * dq).toFixed(3) + ")"; d.el.style.opacity = (dq > 0 && dq < 1 ? Math.sin(Math.PI * dq) : 0).toFixed(3); });
    irisIn.classList.toggle("is-gilt", P.inn > .96);
    iris.style.clipPath = "circle(" + (P.iris * 88).toFixed(2) + "% at 50% " + (50 + 0).toFixed(1) + "%)";
    iris.style.visibility = P.iris <= 0 ? "hidden" : "visible";
    var vh2 = sticky.clientHeight, vw2 = sticky.clientWidth, phoneNow = phoneMQ.matches, lf = P.lift, inn = P.inn;
    // the ring of light rides the opening edge, then lets go
    var R = P.iris * .88 * Math.sqrt(vw2 * vw2 + vh2 * vh2) / Math.SQRT2;
    ring.style.width = ring.style.height = (2 * R).toFixed(1) + "px"; ring.style.marginLeft = ring.style.marginTop = (-R).toFixed(1) + "px";
    ring.style.opacity = (P.iris > 0 && P.iris < 1 ? Math.sin(Math.PI * P.iris) : 0).toFixed(3);
    // the title: crest turns into the light, the words rise one after another; then it steps up and makes room
    var land = vw2 > vh2 && vh2 < 560; if (land) phoneNow = false;   // landscape phones lay the House out as on a desktop, smaller
    var tTop = irisIn.offsetTop, tH = irisIn.offsetHeight, targetTop = Math.max(land ? 8 : 14, navH() * (land ? .2 : .5)), sc2 = land ? .4 : phoneNow ? .64 : .56;
    irisIn.style.opacity = Math.min(1, inn * 1.6).toFixed(3);
    irisIn.style.transform = "translateY(" + ((targetTop - tTop) * lf).toFixed(1) + "px) scale(" + (1 - (1 - sc2) * lf).toFixed(4) + ")";
    if (crest) crest.style.transform = "rotateY(" + (90 * (1 - Math.min(1, inn * 1.4))).toFixed(1) + "deg)";
    tWords.forEach(function (w, i) { var q = Math.max(0, Math.min(1, (inn - .12 - i * .1) / .5)); w.style.opacity = q.toFixed(3); w.style.transform = "translateY(" + (38 * (1 - q)).toFixed(1) + "px)"; w.style.filter = q < 1 ? "blur(" + (6 * (1 - q)).toFixed(1) + "px)" : ""; });
    // the five signatures: dealt into a fan, then laid out as the House's line (the v32 cards)
    if (t > 104 && !deckWarm) { deckWarm = true; deck.forEach(function (f) { var im = f.querySelector("img"); if (im) { im.loading = "eager"; if (im.decode) im.decode().catch(function () {}); } }); }
    if (t > 121.5 && deck.length) {
      var mbar = document.querySelector(".mobile-contact-bar"), barH = mbar && getComputedStyle(mbar).display !== "none" ? mbar.offsetHeight : 0;
      var gridTop = targetTop + tH * sc2 + (land ? 6 : phoneNow ? 10 : 18), gridBot = vh2 - (phoneNow ? barH + 14 : 26);
      var pad = phoneNow ? vw2 * .04 : Math.max(24, vw2 * .06), W2 = Math.min(1180, vw2 - 2 * pad), L2 = (vw2 - W2) / 2, Hg = Math.max(land ? 120 : 220, gridBot - gridTop), g = phoneNow ? 8 : 16, rects = [];
      if (!phoneNow) {
        var u = (W2 - 2 * g) / 3.2, rh = (Hg - g) / 2, c2 = L2 + 1.2 * u + g, c3 = c2 + u + g;
        rects[2] = [L2, gridTop, 1.2 * u, Hg]; rects[0] = [c2, gridTop, u, rh]; rects[1] = [c3, gridTop, u, rh]; rects[3] = [c2, gridTop + rh + g, u, rh]; rects[4] = [c3, gridTop + rh + g, u, rh];
      } else {
        var lh = Hg * .5, sh = (Hg - lh - 2 * g) / 2, hw = (W2 - g) / 2;
        rects[2] = [L2, gridTop, W2, lh]; rects[0] = [L2, gridTop + lh + g, hw, sh]; rects[1] = [L2 + hw + g, gridTop + lh + g, hw, sh]; rects[3] = [L2, gridTop + lh + 2 * g + sh, hw, sh]; rects[4] = [L2 + hw + g, gridTop + lh + 2 * g + sh, hw, sh];
      }
      var dw = phoneNow ? vw2 * .3 : Math.max(120, Math.min(232, vw2 * .15)), dh = dw * 4 / 3, fcx = vw2 / 2, fcy = vh2 * .64, sp = P.spread, lab = P.lab;
      deck.forEach(function (f) {
        var k = +f.getAttribute("data-k"), v = D[k].v, o = k - 2, big = k === 2 ? 1.12 : 1;
        var fw = dw * big, fh = dh * big, fx = fcx + o * dw * .42, fy = fcy + Math.abs(o) * dw * .06 + (1 - v) * vh2 * .7, fr = o * 7.5;
        var r = rects[k], gx = r[0] + r[2] / 2, gy = r[1] + r[3] / 2;
        // the arc: each card lifts a little on its way, like a card being placed on the table
        var arcY = -Math.sin(Math.PI * sp) * (phoneNow ? 20 : 40) * (1 + Math.abs(o) * .3);
        var w = fw + (r[2] - fw) * sp, h = fh + (r[3] - fh) * sp, x = fx + (gx - fx) * sp, y = fy + (gy - fy) * sp + arcY, rot = fr * (1 - sp);
        f.style.width = w.toFixed(1) + "px"; f.style.height = h.toFixed(1) + "px";
        f.style.transform = "translate(" + (x - w / 2).toFixed(1) + "px," + (y - h / 2).toFixed(1) + "px) rotate(" + rot.toFixed(2) + "deg)";
        f.style.opacity = Math.min(1, v * 2).toFixed(3);
        f.style.visibility = v <= 0 ? "hidden" : "visible";
        f.style.setProperty("--lab", Math.max(0, Math.min(1, (lab - (k === 2 ? 0 : .12 + (k > 2 ? k - 1 : k + 1) * .08)) / .7)).toFixed(3));
        f.classList.toggle("is-live", lab > .6);
        f.classList.toggle("is-small", r[3] < 150 || r[2] < 150);
        f.classList.toggle("is-gilt", sp > .97 && v > .97);   // the gleam passes once as it lands
      });
      if (motes) { motes.style.opacity = lab.toFixed(3); motesOn(lab > 0 && t < tl.duration() - .5); }
    } else {
      deck.forEach(function (f) { f.style.visibility = "hidden"; f.style.opacity = 0; f.classList.remove("is-live", "is-gilt"); });
      if (motes) { motes.style.opacity = 0; motesOn(false); }
    }
  }
  // v32's gold motes, drifting over the House once the line is laid
  var mOn = false, mCtx = motes && motes.getContext ? motes.getContext("2d") : null, mP = [];
  function motesOn(v) { if (!mCtx || v === mOn) return; mOn = v; if (v) { sizeMotes(); requestAnimationFrame(moteFrame); } }
  function sizeMotes() { var w = motes.offsetWidth, h = motes.offsetHeight, d = Math.min(2, window.devicePixelRatio || 1); motes.width = w * d; motes.height = h * d; mCtx.setTransform(d, 0, 0, d, 0, 0);
    mP = []; for (var i = 0; i < Math.round(w * h / 14000); i++) mP.push({ x: Math.random() * w, y: Math.random() * h, r: .5 + Math.random() * 1.8, v: .1 + Math.random() * .35, a: Math.random() * 6.3 }); }
  function moteFrame(tm) {
    if (!mOn) { mCtx.clearRect(0, 0, motes.width, motes.height); return; }
    var w = motes.offsetWidth, h = motes.offsetHeight; mCtx.clearRect(0, 0, w, h);
    mP.forEach(function (q) { q.y -= q.v; q.x += Math.sin(tm / 2000 + q.a) * .3; if (q.y < -5) { q.y = h + 5; q.x = Math.random() * w; }
      mCtx.beginPath(); mCtx.arc(q.x, q.y, q.r, 0, 6.283); mCtx.fillStyle = "rgba(244,176,62," + (.25 + .45 * Math.abs(Math.sin(tm / 1400 + q.a))).toFixed(3) + ")"; mCtx.fill(); });
    requestAnimationFrame(moteFrame);
  }
  tl.eventCallback("onUpdate", derived);
  tl.progress(1).progress(0); derived();

  var lst = ST.create({
    trigger: pinWrap || sec, start: "top top", end: "bottom bottom", scrub: .6, animation: tl, invalidateOnRefresh: true,
    onRefreshInit: layout,
    onRefresh: function () { var pr = tl.progress(); tl.progress(1).progress(pr); derived(); }
  });
  // once open, the map follows the hand a little
  var tx = 0, ty = 0, px = 0, py = 0, raf = 0;
  map.addEventListener("pointermove", function (e) { var r = map.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; if (!raf) raf = requestAnimationFrame(tilt); });
  map.addEventListener("pointerleave", function () { tx = ty = 0; if (!raf) raf = requestAnimationFrame(tilt); });
  function tilt() {
    px += (tx - px) * .08; py += (ty - py) * .08;
    if (sec.classList.contains("is-open")) paper.style.transform = "rotateY(" + (px * 3).toFixed(2) + "deg) rotateX(" + (-py * 2.5).toFixed(2) + "deg)";
    raf = Math.abs(tx - px) + Math.abs(ty - py) > .002 ? requestAnimationFrame(tilt) : 0;
  }
  window.addEventListener("load", function () { ST.refresh(); });

  // v39 — the map tours itself: the seal breaks and the map opens, each place is visited in turn, and it
  // rests on the whole island. The reader's own scroll, or a chosen place, takes over.
  if (window.IsaTour) {
    var STOPS = [40].concat(PLACES.map(function (pl, k) { return AT(k) + 6.4; })).concat([92, 135.5]);
    window.IsaTour.create({
      sec: sec,
      range: function () { return [lst.start, lst.end]; },
      stops: function () { var d = tl.duration(); return STOPS.map(function (u) { return lst.start + (lst.end - lst.start) * u / d; }); },
      dwell: function (k) { return k < 0 ? 1400 : k === 0 ? 1200 : 5200; },
      glide: function (k) { return k === 0 ? 3.6 : k === STOPS.length - 1 ? 6.2 : k === STOPS.length - 2 ? 2.8 : 3.2; },
      hold: function () { return focus >= 0 || skipped; },
      holdEl: copy, holdTest: function (t) { return !!(t.closest && t.closest(".lo-list")); },
      pauseBtn: $("[data-lo-auto]"), pauseLabel: "Pause the tour of the map", resumeLabel: "Resume the tour of the map",
      onFrac: function (f) { sec.style.setProperty("--auto", f.toFixed(3)); }
    });
  }
  // v48: on phones each swipe is one moment of the map (assets/steps.js): open; each place; the whole island; the House
  if (window.IsaSteps) window.IsaSteps.add({ sec: sec, stops: function () { var d = tl.duration(); return [40].concat(PLACES.map(function (pl, k) { return AT(k) + 6.4; })).concat([99.2, 135.5]).map(function (u) { return lst.start + (lst.end - lst.start) * u / d; }); } });
  // v48 (the user): "Skip the map" simply ends the map. No glide through the remaining places: a quick dusk
  // veil, and behind it the page is set where the map has finished, on the whole island, at the threshold of
  // the House of Sujimoto. The tour then waits there: the reader's own next scroll (one swipe on a phone)
  // calls in the transition to the House.
  var skipBtn = $("[data-lo-skip]"), skipped = false, skipVeil = null;
  function untilTouched() {
    var off = function (e) { if (e.type === "keydown" && !/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| |Spacebar)$/.test(e.key)) return; skipped = false; ["wheel", "touchstart", "keydown"].forEach(function (t) { window.removeEventListener(t, off, true); }); };
    ["wheel", "touchstart", "keydown"].forEach(function (t) { window.addEventListener(t, off, { capture: true, passive: true }); });
  }
  if (skipBtn) skipBtn.addEventListener("click", function () {
    var end = lst.start + (lst.end - lst.start) * 99.2 / tl.duration(), l = window.lenis;
    if (focus >= 0) release();
    skipped = true;
    var jumpTo = function () { if (l && l.scrollTo) l.scrollTo(end, { immediate: true, force: true }); else window.scrollTo(0, end); if (ST.update) ST.update(); };
    if (reduced) { jumpTo(); untilTouched(); return; }
    if (!skipVeil) { skipVeil = document.createElement("div"); skipVeil.className = "lo-veil"; skipVeil.setAttribute("aria-hidden", "true"); document.body.appendChild(skipVeil); }
    skipVeil.classList.remove("is-off"); void skipVeil.offsetWidth; skipVeil.classList.add("is-on");
    setTimeout(function () {
      jumpTo();
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        jumpTo(); untilTouched();
        setTimeout(function () { skipVeil.classList.add("is-off"); setTimeout(function () { skipVeil.classList.remove("is-on", "is-off"); }, 900); }, 120);
      }); });
    }, 420);
  });
  // the meeting with the wine of Why invest above: the top is still wine as the page arrives, clearing to the dusk
  ST.create({ trigger: sec, start: "top bottom", end: "top top", onUpdate: function (s) { sec.style.setProperty("--lo-in", (1 - s.progress).toFixed(3)); } });
})();
