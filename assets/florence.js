/* ==========================================================================
   SCENE 01B (v33) — FROM FLORENCE TO LAGOS: "one face, two cities". GSAP +
   ScrollTrigger, one timeline scrubbed by the page scroll while the scene is
   pinned (CSS sticky).

   The hand-off from the hero. This scene lies over the hero's last screen and
   stays invisible until it pins — the very moment the hero stops on the crown.
   At that instant it copies the hero's frame (canvas + shade), so the screen
   does not change at all. Then:
     0.0–0.9  0    the crown cracks: gold lines run along the portrait's own planes
     0.9–3.0  I    the shards lift and flip over in 3D, one by one — Lagos on one face,
                   Florence on the other — and land as a cubist portrait of Isabella;
                   the crown of the tower becomes the crown on her head. Behind them a
                   gold engraving of her face draws itself in the dark.
     3.0–4.4  II   the contours are drawn; her eyes (seen from the front) arrive
     3.8–5.2  III  the canvas: a cream ground swings in out of the night
     4.8–7.6  IV   "From Florence / to Lagos." snaps together; 1542 —— 2030; her story
     6.4–8.4       the two cities: the glass planes rise, the gold catches the light
     9.2–10.6 V    the exit: the planes scatter toward you, the canvas swings away
   Reduced motion or no GSAP: the finished painting, still (.is-static).
   ========================================================================== */
(function () {
  "use strict";
  var sec = document.querySelector("[data-fl]");
  if (!sec) return;

  /* ---------- the read-more works in every mode ---------- */
  var readBtn = sec.querySelector("[data-fl-read]"), readLabel = sec.querySelector("[data-fl-readlabel]");
  if (readBtn) readBtn.addEventListener("click", function () {
    var open = !sec.classList.contains("is-open");
    sec.classList.toggle("is-open", open);
    readBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (readLabel) readLabel.textContent = open ? "Close her story" : "Read her story";
  });

  /* ---------- the painting: planes as polygons on a 100 × 100 box (the relief's own frame) ----------
     t: a tile of the cracked crown (the tiles cover the box exactly, so they cover the screen at the start)
     k: what the Florence face is cut from · r: where its image sits [left, top, width, height] in %
     s: where the plane comes to rest, slightly dislocated (x, y in % of the box, rotation, depth px)   */
  var PLANES = [
    { t: 1, p: [[0,0],[9,0],[4,22],[0,30]],                   k: "emerald",                       s: [-1.6, -1.2, -3, 10] },
    { t: 1, p: [[9,0],[62,0],[70,26],[30,34],[4,22]],         k: "relief", r: [0,0,100,100],      s: [0, -1, 0, 0] },
    { t: 1, p: [[62,0],[100,0],[100,40],[70,26]],             k: "tower",  r: [57,-6,47,118],     s: [1.6, -1.6, 2, 22] },
    { t: 1, p: [[4,22],[30,34],[26,58],[0,64],[0,30]],        k: "relief", r: [3.5,2,100,100],    s: [-3, 1, -4, 14] },
    { t: 1, p: [[30,34],[70,26],[74,62],[40,70],[26,58]],     k: "relief", r: [-2,1,100,100],     s: [0, 0, 0, 30] },
    { t: 1, p: [[70,26],[100,40],[100,80],[74,62]],           k: "tower",  r: [66,10,38,112],     s: [2.6, 0, 1.5, 8] },
    { t: 1, p: [[0,64],[26,58],[40,70],[30,92],[0,100]],      k: "ochre",                         s: [-2, 2, -2, 4] },
    { t: 1, p: [[40,70],[74,62],[80,90],[46,100],[30,92]],    k: "relief", r: [2.5,-2.5,100,100], s: [1, 1.6, 2.5, 18] },
    { t: 1, p: [[74,62],[100,80],[100,100],[46,100],[80,90]], k: "wine",                          s: [1.6, 2, 0, 6] },
    { t: 1, p: [[0,100],[30,92],[46,100]],                    k: "emerald",                       s: [-1, 2.4, 1, 12] },
    { p: [[82,66],[100,80],[100,92],[88,84]],                 k: "lagoon",                        s: [3, 1, 3, 26] },
    { p: [[46,38],[66,35],[67,49],[47,51]],                   k: "bust",   r: [44,32,25,21],      s: [-1.2, -.6, -5, 64] },
    { p: [[30,34],[70,26],[70.6,28.6],[30.6,36.8]],           k: "gold",                          s: [0, 0, 0, 46] }
  ];
  var TOWER = [2, 5], EYE = 11, GOLD = 12;
  var planesEl = sec.querySelector("[data-fl-planes]"), linesEl = sec.querySelector("[data-fl-lines]");
  var NS = "http://www.w3.org/2000/svg";
  function poly(p) { return "polygon(" + p.map(function (q) { return q[0] + "% " + q[1] + "%"; }).join(",") + ")"; }
  function bbox(p) { var xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; }); return [Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys)]; }
  var fronts = [];   // the copied-frame image on each tile's front face
  var BB = PLANES.map(function (d) { return bbox(d.p); });   // each card is exactly its shard's bounding box (in box %)
  function loc(d, b) { return d.map(function (q) { return [(q[0] - b[0]) / (b[2] - b[0]) * 100, (q[1] - b[1]) / (b[3] - b[1]) * 100]; }); }
  var planes = PLANES.map(function (d, n) {
    var b = BB[n], bw = b[2] - b[0], bh = b[3] - b[1];
    var el = document.createElement("div"); el.className = "fl-pl";
    el.style.left = b[0] + "%"; el.style.top = b[1] + "%"; el.style.width = bw + "%"; el.style.height = bh + "%";
    var clip = poly(loc(d.p, b));
    var back = document.createElement("div"); back.className = "fl-f fl-back"; back.style.clipPath = back.style.webkitClipPath = clip;
    var i = document.createElement("i"); i.className = d.k;
    var r = d.r || [0, 0, 100, 100];
    i.style.left = ((r[0] - b[0]) / bw * 100) + "%"; i.style.top = ((r[1] - b[1]) / bh * 100) + "%";
    i.style.width = (r[2] / bw * 100) + "%"; i.style.height = (r[3] / bh * 100) + "%";
    back.appendChild(i); el.appendChild(back);
    if (d.t) {
      var front = document.createElement("div"); front.className = "fl-f fl-front"; front.style.clipPath = front.style.webkitClipPath = clip;
      var im = document.createElement("img"); im.alt = ""; im.decoding = "sync";
      im.style.left = (-b[0] / bw * 100) + "%"; im.style.top = (-b[1] / bh * 100) + "%"; im.style.width = (10000 / bw) + "%"; im.style.height = (10000 / bh) + "%";
      front.appendChild(im); el.appendChild(front); fronts.push(im);   // the whole copied frame, placed so the card shows its own shard
    }
    planesEl.appendChild(el);
    return el;
  });
  // the contours, drawn on the undisturbed grid, so the dislocated paint slips off its own drawing
  var lines = [];
  function line(tag, attrs, cls) { var e = document.createElementNS(NS, tag); for (var a in attrs) e.setAttribute(a, attrs[a]); e.setAttribute("pathLength", "1"); e.setAttribute("class", cls); linesEl.appendChild(e); lines.push(e); return e; }
  PLANES.forEach(function (d, n) {
    if (d.k === "gold" || n === 9) return;
    line("path", { d: "M" + d.p.map(function (q) { return q[0] + " " + q[1]; }).join(" L") + " Z" }, n % 3 === 1 ? "au" : "ink");
  });
  line("ellipse", { cx: 84, cy: 17, rx: 9, ry: 9.9 }, "au-hi");                         // Lagos' sun over the glass
  line("path", { d: "M-4 97 C 22 80, 44 104, 64 90 S 96 70, 104 74" }, "au-hi");         // the lagoon, one stroke
  line("path", { d: "M50 -3 C 47 18, 58 30, 54 52 S 44 84, 52 103" }, "au");             // the line of the face, one stroke

  /* ---------- the words: each split into two halves along a slant ---------- */
  var fracs = Array.prototype.slice.call(sec.querySelectorAll("[data-fl-frac]")).map(function (el) {
    var t = el.textContent; el.textContent = "";
    var a = document.createElement("span"); a.className = "fl-half fl-top"; a.textContent = t;
    var b = document.createElement("span"); b.className = "fl-half fl-bot"; b.textContent = t;
    el.appendChild(a); el.appendChild(b); el.classList.add("is-split");
    return [a, b];
  });

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !window.gsap || !window.ScrollTrigger) {
    sec.classList.add("is-static");
    planes.forEach(function (el, n) { var s = PLANES[n].s, b = BB[n]; el.style.transform = "translate(" + (s[0] * 100 / (b[2] - b[0])).toFixed(2) + "%," + (s[1] * 100 / (b[3] - b[1])).toFixed(2) + "%) rotate(" + s[2] + "deg) rotateY(180deg)"; });
    return;
  }
  // the hand-off from the hero happens only when this scene directly follows it; otherwise the night itself cracks
  var prevEl = sec.previousElementSibling; while (prevEl && prevEl.tagName === "SCRIPT") prevEl = prevEl.previousElementSibling;
  var afterHero = !!(prevEl && prevEl.id === "hero");
  if (afterHero) document.documentElement.classList.add("has-fl", "has-handoff");
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  var $ = function (s) { return sec.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(sec.querySelectorAll(s)); };
  var compact = window.matchMedia("(max-width: 860px)"), portraitMQ = window.matchMedia("(max-aspect-ratio: 17/20)");

  var sticky = $(".fl-sticky"), stage = $(".fl-stage"), port = $("[data-fl-port]"), etch = $(".fl-etch"), canvas = $("[data-fl-canvas]"), night = $(".fl-night");
  var cover = $("[data-fl-cover]"), cracks = $("[data-fl-cracks]");
  var tagA = $(".fl-tag-a"), tagB = $(".fl-tag-b"), years = $(".fl-years"), yearBar = $("[data-fl-yearbar]");
  var paras = $$(".fl-p"), copy = $(".fl-copy");
  var TILES = [], EXTRA = [];
  PLANES.forEach(function (d, n) { (d.t ? TILES : EXTRA).push(n); });

  /* ---------- geometry: where the portrait box sits, and the transform that stretches it over the whole screen ---------- */
  var G;
  function geo() {
    var vw = sticky.clientWidth, vh = sticky.clientHeight, bw = port.offsetWidth, bh = port.offsetHeight;
    var bx = stage.offsetLeft + port.offsetLeft, by = stage.offsetTop + port.offsetTop;
    return { vw: vw, vh: vh, bw: bw, bh: bh, sx: vw / bw, sy: vh / bh, x: vw / 2 - (bx + bw / 2), y: vh / 2 - (by + bh / 2) };
  }
  G = geo();

  /* ---------- the cracks, in screen pixels (the tiles' edges, as they lie over the screen) ---------- */
  var crackPaths = TILES.map(function () { var e = document.createElementNS(NS, "path"); cracks.appendChild(e); return e; });
  function buildCracks() {   // reshaped in place on resize: the timeline keeps hold of the same paths
    cracks.setAttribute("viewBox", "0 0 " + G.vw + " " + G.vh);
    TILES.forEach(function (n, k) {
      var e = crackPaths[k];
      e.setAttribute("d", "M" + PLANES[n].p.map(function (q) { return (q[0] / 100 * G.vw).toFixed(1) + " " + (q[1] / 100 * G.vh).toFixed(1); }).join(" L") + " Z");
      var L = e.getTotalLength() || 1; e._L = L; e.style.strokeDasharray = L + " " + L;
    });
  }
  buildCracks();

  /* ---------- the copy: the hero's canvas and its shade, exactly as they are on screen ---------- */
  var hero = document.querySelector("[data-hx-canvas]");
  function shade(c, w, h) {   // .hx-shade (assets/hero.css), redrawn
    var g;
    if (portraitMQ.matches) {
      g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "rgba(13,11,9,.6)"); g.addColorStop(.2, "rgba(13,11,9,0)"); g.addColorStop(.4, "rgba(13,11,9,0)"); g.addColorStop(.64, "rgba(13,11,9,.75)"); g.addColorStop(1, "rgba(13,11,9,.92)");
      c.fillStyle = g; c.fillRect(0, 0, w, h); return;
    }
    g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(13,11,9,.62)"); g.addColorStop(.22, "rgba(13,11,9,0)"); g.addColorStop(.52, "rgba(13,11,9,0)"); g.addColorStop(1, "rgba(13,11,9,.82)");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    var rx = 1.2 * w, ry = 0.9 * h;
    c.save(); c.translate(w / 2, h / 2); c.scale(1, ry / rx);
    g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(.55, "rgba(13,11,9,0)"); g.addColorStop(1, "rgba(13,11,9,.5)");
    c.fillStyle = g; c.fillRect(-w, -h * rx / ry, 2 * w, 2 * h * rx / ry); c.restore();
  }
  // the crown frame itself, drawn "cover" as the hero draws its last frame — used when the hero is not resting on it
  var crownImg = null;
  function crown() {
    if (!window.HX || !HX.crown) return null;
    var url = HX.crown();
    if (!crownImg || crownImg._u !== url) { crownImg = new Image(); crownImg._u = url; crownImg.src = url; }
    return crownImg.complete && crownImg.naturalWidth ? crownImg : null;
  }
  crown();
  function snap() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(G.vw * dpr), H = Math.round(G.vh * dpr);
    if (cover.width !== W || cover.height !== H) { cover.width = W; cover.height = H; }
    var c = cover.getContext("2d");
    c.fillStyle = "#0d0b09"; c.fillRect(0, 0, W, H);
    if (afterHero) try {
      if (hero && hero.width && window.HX && HX.settled && HX.settled()) {
        c.drawImage(hero, 0, 0, W, H);   // the frame on screen, whole (wherever the hero's own box has moved to)
      } else {
        var im = crown();
        if (im) { var k = Math.max(W / im.naturalWidth, H / im.naturalHeight) * 1.04, iw = im.naturalWidth * k, ih = im.naturalHeight * k; c.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih); }
        else if (hero && hero.width) c.drawImage(hero, 0, 0, W, H);
      }
    } catch (e) { /* a tainted or empty canvas: the shards are night */ }
    shade(c, W, H);
    // the tiles show the copy as one shared image (canvases inside clipped 3D faces are not reliable in every compositor).
    // Until it is decoded the cover canvas above them carries the frame.
    var id = ++snapId;
    sec.classList.remove("fl-ready");
    try {
      cover.toBlob(function (blob) {
        if (!blob || id !== snapId) return;
        var url = URL.createObjectURL(blob);
        fronts[0].onload = function () { if (id === snapId) sec.classList.add("fl-ready"); };
        fronts.forEach(function (im) { im.src = url; });
        if (lastUrl) { var old = lastUrl; setTimeout(function () { URL.revokeObjectURL(old); }, 2000); }
        lastUrl = url;
      }, "image/jpeg", 0.92);
    } catch (e) { /* tainted: the cover canvas alone carries the frame */ }
  }
  var snapId = 0, lastUrl = null;

  // a fixed seed, so the flight is the same on every visit (and on the way back up)
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function span(a, b) { return a + (b - a) * rnd(); }
  var LIFT = planes.map(function () { return { z: span(160, 520), rx: span(-26, 26), dir: rnd() > .5 ? 180 : -180, nudge: [span(-.5, .5), span(-.5, .5), span(20, 70)] }; });
  var OUT = planes.map(function (el, n) {
    var c = PLANES[n].p.reduce(function (m, q) { return [m[0] + q[0] / PLANES[n].p.length, m[1] + q[1] / PLANES[n].p.length]; }, [0, 0]);
    return { x: (c[0] - 50) * span(.8, 1.5), y: (c[1] - 50) * span(.8, 1.5) - 12, z: span(380, 900), rx: span(-50, 50), ry: LIFT[n].dir + span(-60, 60), rz: span(-30, 30) };
  });

  // positions in px, measured from the portrait box (functions, so a resize re-measures them)
  function cxy(n) { var b = BB[n]; return [(b[0] + b[2]) / 200 * G.bw, (b[1] + b[3]) / 200 * G.bh]; }   // the card's centre in the box
  function mapX(n) { return G.x + (G.sx - 1) * (cxy(n)[0] - G.bw / 2); }   // where the card sits when the box is stretched over the screen
  function mapY(n) { return G.y + (G.sy - 1) * (cxy(n)[1] - G.bh / 2); }
  function rx_(n, dx) { return function () { return (PLANES[n].s[0] + (dx || 0)) / 100 * G.bw; }; }   // a rest offset (box %) in px
  function ry_(n, dy) { return function () { return (PLANES[n].s[1] + (dy || 0)) / 100 * G.bh; }; }

  var tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });

  /* 0 — the crown cracks */
  tl.set(port, { rotationY: 0, rotationX: 0, z: 0 }, 0);
  TILES.forEach(function (n) {
    tl.set(planes[n], { x: function () { return mapX(n); }, y: function () { return mapY(n); }, scaleX: function () { return G.sx; }, scaleY: function () { return G.sy; },
      z: 0, rotationX: 0, rotationY: 0, rotation: 0, transformOrigin: "50% 50%" }, 0);
  });
  EXTRA.forEach(function (n) { var s = PLANES[n].s; tl.set(planes[n], { x: rx_(n), y: ry_(n), z: s[3], rotation: s[2], rotationY: 180, scale: .6, transformOrigin: "50% 50%" }, 0); tl.set(planes[n].firstChild, { opacity: 0 }, 0); });
  tl.fromTo(cover, { opacity: 1 }, { opacity: 0, duration: .25 }, .45);
  crackPaths.forEach(function (p, k) { tl.fromTo(p, { strokeDashoffset: function () { return p._L; } }, { strokeDashoffset: 0, duration: .55, ease: "power2.out" }, .05 + k * .04); });
  tl.fromTo(cracks, { opacity: 1 }, { opacity: 0, duration: .5 }, 1.0);
  // the glass gives: each tile settles a hair apart
  TILES.forEach(function (n, k) {
    var u = LIFT[n].nudge;
    tl.to(planes[n], { x: function () { return mapX(n) + u[0] / 100 * G.vw; }, y: function () { return mapY(n) + u[1] / 100 * G.vh; }, z: u[2], duration: .35, ease: "power2.out" }, .62 + k * .02);
  });

  /* I — the flip: Lagos turns over into Florence */
  tl.to(port, { rotationY: -9, rotationX: 4, duration: 2.0, ease: "power2.inOut" }, .9);
  TILES.forEach(function (n, k) {
    var s = PLANES[n].s, L = LIFT[n], at = 1.0 + k * .11;
    tl.to(planes[n], { x: rx_(n), y: ry_(n), scaleX: 1, scaleY: 1, rotationY: L.dir, rotation: s[2], duration: 1.5, ease: "power3.inOut" }, at);
    tl.to(planes[n], { z: L.z, rotationX: L.rx, duration: .75, ease: "power2.out" }, at);
    tl.to(planes[n], { z: s[3], rotationX: 0, duration: .75, ease: "power2.in" }, at + .75);
  });
  tl.fromTo(etch, { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power1.inOut" }, 1.1);
  tl.fromTo(tagA, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .6, ease: "power2.out" }, 1.8);
  EXTRA.forEach(function (n, k) {
    tl.to(planes[n], { scale: 1, duration: .8, ease: "back.out(1.4)" }, 2.6 + k * .18);
    tl.to(planes[n].firstChild, { opacity: 1, duration: .4 }, 2.6 + k * .18);
  });
  tl.to(etch, { opacity: .55, duration: 1 }, 3.2);

  /* II — the contours */
  lines.forEach(function (l, n) { tl.fromTo(l, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .9, ease: "power1.inOut" }, 3.0 + n * .07); });

  /* III — the canvas */
  tl.fromTo(canvas, { opacity: 0, rotationY: 86, transformOrigin: "0% 50%" }, { opacity: 1, duration: .25 }, 3.8);
  tl.to(canvas, { rotationY: 0, duration: 1.4, ease: "power3.inOut" }, 3.8);
  tl.to(night, { opacity: 0, duration: .6 }, 4.8);
  tl.to(port, { rotationY: 0, rotationX: 0, duration: 1.6, ease: "power1.inOut" }, 4.4);

  /* IV — the words */
  tl.fromTo(years, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5, ease: "power2.out" }, 4.9);
  tl.fromTo(yearBar, { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: "power1.inOut" }, 5.2);
  [[0, 4.8], [1, 5.0], [2, 5.7], [3, 5.9]].forEach(function (o) {   // From · Florence · to · Lagos.
    var h = fracs[o[0]], big = o[0] % 2 === 1;
    tl.fromTo(h[0], { x: big ? -70 : -30, y: -8, skewX: -10, opacity: 0 }, { x: 0, y: 0, skewX: 0, opacity: 1, duration: big ? .9 : .6, ease: "power3.out" }, o[1]);
    tl.fromTo(h[1], { x: big ? 70 : 30, y: 8, skewX: 10, opacity: 0 }, { x: 0, y: 0, skewX: 0, opacity: 1, duration: big ? .9 : .6, ease: "power3.out" }, o[1] + .08);
  });
  tl.fromTo(tagB, { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: .6, ease: "power2.out" }, 6.0);
  paras.forEach(function (p, n) { tl.fromTo(p, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .7, ease: "power2.out" }, 6.4 + n * .3); });
  tl.fromTo(readBtn, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5, ease: "power2.out" }, 7.2);

  /* the two cities: Lagos rises in the glass, and the gold catches the light */
  TOWER.forEach(function (n, k) { tl.to(planes[n], { y: ry_(n, -3.2 - k), duration: 2, ease: "power1.inOut" }, 6.4); });
  tl.to(planes[EYE], { rotationY: 170, z: 90, duration: 2, ease: "power1.inOut" }, 6.4);
  tl.fromTo(planes[GOLD].querySelector("i"), { backgroundPosition: "0% 50%" }, { backgroundPosition: "100% 50%", duration: 2 }, 6.4);
  tl.to({}, { duration: .8 }, 8.4);   // a held breath to read

  /* V — the exit */
  tl.to(copy, { opacity: 0, y: -50, duration: .7, ease: "power2.in" }, 9.2);
  tl.to([tagA, tagB, etch, linesEl], { opacity: 0, duration: .5 }, 9.3);
  planes.forEach(function (el, n) {
    var o = OUT[n], at = 9.3 + (n % 4) * .06;
    tl.to(el, { x: function () { return o.x / 100 * G.bw; }, y: function () { return o.y / 100 * G.bh; }, z: o.z, rotationX: o.rx, rotationY: o.ry, rotation: o.rz, duration: 1, ease: "power2.in" }, at);
    tl.to(el.children, { opacity: 0, duration: .8, ease: "power1.in" }, at + .2);
  });
  tl.set(canvas, { transformOrigin: "100% 50%" }, 9.7);
  tl.to(canvas, { rotationY: -86, duration: .8, ease: "power3.in" }, 9.7);
  tl.to(canvas, { opacity: 0, duration: .2 }, 10.3);
  tl.to(night, { opacity: 1, duration: .4 }, 10.0);
  tl.to({}, { duration: .2 }, 10.4);

  // render every starting state now (a scrubbed timeline that sits at 0 never draws its first frame)
  tl.progress(1).progress(0);

  /* the switch: the scene shows itself the instant it pins — on the raw scroll, never the smoothed playhead,
     so the hero is never seen sliding away underneath */
  var on = false;
  function setOn(v) {
    if (!afterHero) v = true;   // nothing to take over: the scene is simply there
    if (v === on) return;
    on = v;
    if (v) snap();
    sec.classList.toggle("fl-on", v);
  }
  ST.create({
    trigger: sec, start: "top top", end: "bottom bottom", scrub: .6, animation: tl, invalidateOnRefresh: true,
    onRefreshInit: function () { G = geo(); },
    onRefresh: function (self) { buildCracks(); var p = tl.progress(); tl.progress(1).progress(p); if (on) snap(); setOn(self.progress > 0 || self.scroll() > self.start); },
    onUpdate: function (self) { setOn(self.scroll() > self.start + 1); }
  });
})();
