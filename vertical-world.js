/* ============================================================
   A VERTICAL WORLD (v2) — the climb plays as you scroll
   No dragging: scroll position drives the camera up the tower,
   each level's card appears in turn, and "Step inside" opens it.
   Self-contained; works alongside GSAP / Lenis / Three.js.
   ============================================================ */
(function () {
  "use strict";
  var root = document.querySelector("[data-vw]");
  if (!root || getComputedStyle(root.closest("section") || root).display === "none") return;   /* v131: parked chapter fetches nothing */
  var $ = function (s, el) { return (el || root).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };
  var data = JSON.parse($("[data-vw-data]").textContent);
  var base = root.getAttribute("data-vw-assets") || "assets/vertical-world/";
  var reserveHref = root.getAttribute("data-reserve-href") || "#register";
  $$("[data-vw-reserve]").forEach(function (a) { a.setAttribute("href", reserveHref); });
  var items = data.levels.concat(data.more);
  function item(id) { for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i]; return null; }

  var track = $("[data-vw-track]"), sticky = $(".vw-sticky"), stage = $(".vw-stagewrap");
  var world = $("[data-vw-world]"), skyImg = $("[data-vw-sky]"), fgImg = $("[data-vw-fg]");
  var readout = $("[data-vw-readout]"), floorName = $("[data-vw-floorname]"), fill = $("[data-vw-fill]"), cue = $("[data-vw-cue]");
  var peek = $("[data-vw-peek]"), peekImg = $("[data-vw-peek-img]"), live = $("[data-vw-live]");
  var cards = $$("[data-vw-level]"), jumps = $$("[data-vw-jump]");

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var compactMQ = window.matchMedia("(max-width: 899px), (max-aspect-ratio: 17/20)");
  var conn = navigator.connection;
  var lowData = !!(conn && (conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || "")));

  /* ---------- Camera over the layered tower render ---------- */
  var LAYOUTS = {
    wide: { size: [2880, 1620], fg: ["tower-d-fg-1600.webp", "tower-d-fg-2880.webp"], sky: "tower-d-sky-1600.webp",
      overview: { x: 0.64, y: 0.47, z: 1 },
      // Ground-level zoom stays modest until the podium sign in the render is retouched.
      keys: [{ f: 1, x: 0.653, y: 0.66, z: 1.08 }, { f: 4, x: 0.653, y: 0.6, z: 1.6 }, { f: 12, x: 0.653, y: 0.5, z: 1.75 }, { f: 55, x: 0.653, y: 0.1, z: 1.8 }],
      // num: two gold 5s standing either side of the tower (image px): left digit ends at l, right begins at r
      crown: { num: { l: 1712, r: 2050, base: 800, size: 940 },
        start: { x: 0.653, y: 0.2, z: 1.55 }, portrait: { x: 0.6, y: 0.45, z: 1.08 }, end: { x: 0.62, y: 0.4, z: 1.18 } } },
    tall: { size: [1620, 2880], fg: ["tower-m-fg-900.webp", "tower-m-fg-1620.webp"], sky: "tower-m-sky-900.webp",
      overview: { x: 0.54, y: 0.46, z: 1 },
      keys: [{ f: 1, x: 0.555, y: 0.68, z: 1.12 }, { f: 4, x: 0.555, y: 0.62, z: 1.5 }, { f: 55, x: 0.555, y: 0.15, z: 1.6 }],
      crown: { num: { l: 680, r: 1125, base: 760, size: 760 },
        start: { x: 0.555, y: 0.2, z: 1.4 }, portrait: { x: 0.555, y: 0.42, z: 1.08 }, end: { x: 0.555, y: 0.38, z: 1.16 } } }
  };
  var L = compactMQ.matches ? LAYOUTS.tall : LAYOUTS.wide;
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function camForFloor(f) {
    var k = L.keys;
    for (var i = 0; i < k.length - 1; i++) if (f <= k[i + 1].f) {
      var t = clamp((f - k[i].f) / (k[i + 1].f - k[i].f), 0, 1);
      return { x: lerp(k[i].x, k[i + 1].x, t), y: lerp(k[i].y, k[i + 1].y, t), z: lerp(k[i].z, k[i + 1].z, t) };
    }
    var l = k[k.length - 1]; return { x: l.x, y: l.y, z: l.z };
  }

  /* ---------- The script of the climb (progress through the pinned scroll) ---------- */
  // Holds give each level time on screen; climbs move between them.
  var PLAN = [[0, 0], [0.1, 1], [0.2, 1], [0.34, 17], [0.46, 17], [0.6, 32], [0.72, 32], [0.86, 55], [1, 55]];
  // The climb uses the first part of the pinned scroll; the crown finale uses the rest.
  var CLIMB = 0.62, FIN0 = 0.6;
  function climbOf(p) { return clamp(p / CLIMB, 0, 1); }
  function finaleOf(p) { return clamp((p - FIN0) / (1 - FIN0), 0, 1); }
  var HOLD = { arrival: 0.15 * CLIMB, pioneer: 0.4 * CLIMB, skypool: 0.66 * CLIMB, crown: FIN0 + 0.55 * (1 - FIN0) };
  function levelAt(p) { return p < 0.27 ? "arrival" : p < 0.53 ? "pioneer" : p < 0.79 ? "skypool" : "crown"; }
  function camAt(p) {
    for (var i = 0; i < PLAN.length - 1; i++) {
      var a = PLAN[i], b = PLAN[i + 1];
      if (p <= b[0]) {
        var t = smooth(clamp((p - a[0]) / (b[0] - a[0]), 0, 1));
        if (a[1] === 0) { var o = L.overview, c = camForFloor(1); return { f: 1, x: lerp(o.x, c.x, t), y: lerp(o.y, c.y, t), z: lerp(o.z, c.z, t) }; }
        var f = lerp(a[1], b[1], t), cf = camForFloor(f); cf.f = f; return cf;
      }
    }
    var e = camForFloor(55); e.f = 55; return e;
  }

  var progress = 0, cam = null, visible = false, loaded = false, hiLoaded = false;
  var dive = 1, diveTween = null, focus = { x: 0, y: 0 }, activeId = null;

  function sizeWorld() { world.style.width = L.size[0] + "px"; world.style.height = L.size[1] + "px"; }
  function readProgress() {
    var r = track.getBoundingClientRect(), span = track.offsetHeight - window.innerHeight;
    progress = span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }
  function render(now) {
    var vw = stage.clientWidth, vh = stage.clientHeight, iw = L.size[0], ih = L.size[1];
    var bz = 1, bx = 0, by = 0;
    if (!reduced) { bz = 1 + 0.008 * Math.sin(now / 3800); bx = 0.003 * Math.sin(now / 5100); by = 0.002 * Math.sin(now / 4300 + 1); }
    var s = Math.max(vw / iw, vh / ih) * cam.z * bz * dive;
    var x = 0.5 * vw - (cam.x + bx) * iw * s, y = 0.5 * vh - (cam.y + by) * ih * s;
    x = clamp(x, vw - iw * s, 0); y = clamp(y, vh - ih * s, 0);
    world.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" + s.toFixed(5) + ")";
    skyImg.style.transform = "translate3d(" + (-bx * 0.6 * iw).toFixed(1) + "px,0,0)";
    focus.x = stage.offsetLeft + x + cam.x * iw * s; focus.y = stage.offsetTop + y + cam.y * ih * s;
  }
  function setLevel(id) {
    if (id === activeId) return; activeId = id;
    cards.forEach(function (c) { c.classList.toggle("is-on", c.getAttribute("data-vw-level") === id); });
    jumps.forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-vw-jump") === id); });
    var it = item(id); floorName.textContent = it.name;
    live.textContent = it.floorLabel + ". " + it.name + ".";
  }

  /* ---------- The crown finale ---------- */
  var crown = $("[data-vw-crown]"), cworld = $("[data-vw-cworld]"), csky = $("[data-vw-csky]"), cnum = $("[data-vw-cnum]"), cfg = $("[data-vw-cfg]");
  var cskyD = $("[data-vw-csky-d]"), cfgD = $("[data-vw-cfg-d]"), nsvg = $("[data-vw-cnum-svg]"), n1 = $("[data-vw-n1]"), n2 = $("[data-vw-n2]");
  var ctext = $("[data-vw-ctext]");
  var crownFor = null, ptr = { x: 0 }, pl = 0, lastF = -1;
  function loadCrown() {
    if (crownFor === L) return; crownFor = L;
    var iw = L.size[0], ih = L.size[1], N = L.crown.num;
    cworld.style.width = iw + "px"; cworld.style.height = ih + "px";
    nsvg.setAttribute("viewBox", "0 0 " + iw + " " + ih);
    [[n1, N.l], [n2, N.r]].forEach(function (d) { d[0].setAttribute("x", d[1]); d[0].setAttribute("y", N.base); d[0].setAttribute("font-size", N.size); });
    cskyD.src = base + L.sky; cfgD.src = fgImg.getAttribute("src") || base + L.fg[0];
  }
  function band(f, a, b) { return smooth(clamp((f - a) / (b - a), 0, 1)); }
  function hideCrown() { crown.classList.remove("is-on"); crown.style.opacity = "0"; ctext.classList.remove("is-in"); ctext.style.visibility = "hidden"; ctext.style.pointerEvents = "none"; }
  function renderCrown(f, now) {
    if (f <= 0) { if (lastF !== 0) { hideCrown(); lastF = 0; } return; }
    lastF = f; loadCrown();
    if (hiLoaded && cfgD.getAttribute("src") !== fgImg.getAttribute("src")) cfgD.src = fgImg.getAttribute("src");
    var out = band(f, 0.88, 1);                       // gentle dip to the next chapter's tone
    crown.classList.add("is-on"); crown.style.opacity = band(f, 0, 0.05).toFixed(3);
    cworld.style.opacity = (band(f, 0.05, 0.14) * (1 - out)).toFixed(3);
    var C = L.crown, c;
    if (f < 0.42) { var t = band(f, 0, 0.42); c = { x: lerp(C.start.x, C.portrait.x, t), y: lerp(C.start.y, C.portrait.y, t), z: lerp(C.start.z, C.portrait.z, t) }; }
    else { var u = band(f, 0.42, 1); c = { x: lerp(C.portrait.x, C.end.x, u), y: lerp(C.portrait.y, C.end.y, u), z: lerp(C.portrait.z, C.end.z, u) }; }
    var cw = sticky.clientWidth, ch = sticky.clientHeight, iw = L.size[0], ih = L.size[1];
    var z = c.z * (reduced ? 1 : 1 + 0.005 * Math.sin(now / 4200));
    var s = Math.max(cw / iw, ch / ih) * z, m = 130 * s;
    var x = 0.5 * cw - c.x * iw * s, y = 0.5 * ch - c.y * ih * s;
    x = iw * s - cw > 2 * m ? clamp(x, cw - iw * s + m, -m) : (cw - iw * s) / 2;
    y = clamp(y, ch - ih * s, 0);
    cworld.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" + s.toFixed(5) + ")";
    // depth: sky far, numerals middle, tower near; drifts on its own and leans with the pointer
    pl = lerp(pl, ptr.x, 0.06);
    var d = reduced ? 0 : pl + (f - 0.5) * 0.9 + 0.22 * Math.sin(now / 5200);
    var numIn = band(f, 0.06, 0.24);
    csky.style.transform = "translate3d(" + (-d * 45).toFixed(1) + "px,0,0)";
    cnum.style.transform = "translate3d(" + (d * 35).toFixed(1) + "px," + ((1 - numIn) * 90).toFixed(1) + "px,0)";
    cnum.style.opacity = numIn.toFixed(3);
    cfg.style.transform = "translate3d(" + (d * 110).toFixed(1) + "px,0,0)";
    // the card: children reveal in sequence once, then the whole card dips out with the scene
    var show = f > 0.15;
    if (show !== ctext.classList.contains("is-in")) ctext.classList.toggle("is-in", show);
    var vis = band(f, 0.12, 0.17) * (1 - band(f, 0.84, 0.94));
    ctext.style.opacity = vis.toFixed(3);
    ctext.style.visibility = vis > 0.01 ? "visible" : "hidden"; ctext.style.pointerEvents = vis > 0.5 ? "auto" : "none";
  }
  if (!window.matchMedia("(pointer: coarse)").matches) window.addEventListener("pointermove", function (e) { ptr.x = e.clientX / window.innerWidth - 0.5; }, { passive: true });

  /* ---------- Loop ---------- */
  var raf = 0;
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  var lastIn = -1, lastOut = -1;
  function tick(now) {
    raf = 0;
    readProgress();
    var climb = climbOf(progress), fin = finaleOf(progress);
    var target = camAt(climb);
    if (!cam || reduced) cam = target;
    else { var k = 0.14; cam = { f: lerp(cam.f, target.f, k), x: lerp(cam.x, target.x, k), y: lerp(cam.y, target.y, k), z: lerp(cam.z, target.z, k) }; }
    if (diveTween) {
      var t = clamp((now - diveTween.t0) / diveTween.dur, 0, 1), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      dive = lerp(diveTween.from, diveTween.to, e);
      if (t >= 1) { var d = diveTween.done; diveTween = null; d(); }
    }
    render(now);
    readout.textContent = cam.f < 1.5 ? "G" : String(Math.round(cam.f));
    fill.style.height = ((cam.f - 1) / 54 * 100).toFixed(2) + "%";
    setLevel(levelAt(climb));
    renderCrown(fin, now);
    cue.style.opacity = progress > 0.03 ? "0" : "1";
    // soft seams with the chapters above and below
    var vin = Math.max(0, 1 - progress / 0.06), vout = Math.min(1, Math.max(0, (progress - 0.9) / 0.1));
    if (Math.abs(vin - lastIn) > 0.005 || Math.abs(vout - lastOut) > 0.005) { root.style.setProperty("--vw-in", vin.toFixed(3)); root.style.setProperty("--vw-out", vout.toFixed(3)); lastIn = vin; lastOut = vout; }
    if (progress > 0.3 && loaded) loadCrown();
    var moving = Math.abs(target.f - cam.f) > 0.01 || Math.abs(target.z - cam.z) > 0.001;
    if (visible || moving || diveTween) kick();
  }
  function tweenDive(to, dur) {
    return new Promise(function (res) {
      if (reduced) { dive = to; res(); return; }
      diveTween = { from: dive, to: to, dur: dur, t0: performance.now(), done: res }; kick();
    });
  }

  /* ---------- Images ---------- */
  function loadBase() {
    if (loaded) return; loaded = true;
    var n = 0, done = function () { if (++n === 2) { root.classList.add("is-loaded"); kick(); } };
    skyImg.onload = done; fgImg.onload = done;
    skyImg.src = base + L.sky; fgImg.src = base + L.fg[0];
  }
  function loadHiRes() {
    if (hiLoaded || lowData || !loaded) return; hiLoaded = true;
    var want = base + L.fg[1], pre = new Image();
    pre.onload = function () { if (base + L.fg[1] === want) fgImg.src = want; }; pre.src = want;
  }
  function viewSrc(v) { return base + (compactMQ.matches && v.m ? v.m : v.d); }
  function preload(src) {
    return new Promise(function (res) {
      var im = new Image(), t = setTimeout(res, 2500);
      im.onload = im.onerror = function () { clearTimeout(t); res(); }; im.src = src;
    });
  }

  /* ---------- Step inside ---------- */
  var current = null, busy = false, openY = 0, returnFocus = null;
  function fillCard(it) {
    $("[data-vw-pfloor]", peek).textContent = it.floorLabel;
    $("[data-vw-ptitle]", peek).textContent = it.name;
    $("[data-vw-ptext]", peek).textContent = it.text;
    var views = $("[data-vw-views]", peek); views.innerHTML = ""; views.hidden = it.views.length < 2;
    it.views.forEach(function (v, i) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = v.label;
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.addEventListener("click", function () {
        $$("button", views).forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        var src = viewSrc(v); peekImg.style.opacity = "0";
        preload(src).then(function () { peekImg.src = src; peekImg.alt = v.alt; peekImg.style.opacity = "1"; });
      });
      views.appendChild(b);
    });
    $("[data-vw-pactions]", peek).hidden = !it.reserve;
  }
  function pinned() { var r = track.getBoundingClientRect(); return r.top <= 1 && r.bottom >= window.innerHeight - 1; }
  function scrollToProgress(p, then) {
    var y = track.getBoundingClientRect().top + window.scrollY + p * (track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: Math.round(y), behavior: reduced ? "auto" : "smooth" });
    if (!then) return;
    var tries = 0, wait = function () { if (Math.abs(window.scrollY - y) < 4 || ++tries > 90) then(); else setTimeout(wait, 50); };
    setTimeout(wait, 120);
  }
  function enter(id, from) {
    var it = item(id);
    if (!it || !it.views.length || busy) return;
    if (!pinned()) { scrollToProgress(HOLD[id] || HOLD[activeId] || 0.15, function () { enter(id, from); }); return; }
    busy = true; returnFocus = from || null;
    var first = it.views[0], src = viewSrc(first);
    preload(src).then(function () {
      current = it; fillCard(it); openY = window.scrollY;
      peekImg.src = src; peekImg.alt = first.alt; peekImg.style.opacity = "1";
      peek.classList.add("is-open"); peek.setAttribute("aria-hidden", "false");
      live.textContent = "Inside: " + it.name + ".";
      if (reduced) { peek.style.clipPath = "none"; return null; }
      var o = " at " + focus.x + "px " + focus.y + "px";
      world.style.filter = "blur(3px) brightness(1.1)";
      tweenDive(2.3, 900);
      peekImg.animate([{ transform: "scale(1.2)" }, { transform: "scale(1.04)" }], { duration: 1500, delay: 220, easing: "cubic-bezier(.2,.7,.2,1)" });
      return peek.animate([{ clipPath: "circle(0px" + o + ")" }, { clipPath: "circle(150%" + o + ")" }], { duration: 1050, delay: 220, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" }).finished;
    }).then(function () {
      peek.style.clipPath = "none"; peek.getAnimations().forEach(function (a) { a.cancel(); });
      peek.classList.add("is-settled"); world.style.filter = ""; dive = 1;
      $("[data-vw-back]").focus({ preventScroll: true }); busy = false;
    });
  }
  function exit() {
    if (!current || busy) return;
    busy = true;
    var o = " at " + focus.x + "px " + focus.y + "px";
    peek.classList.remove("is-settled");
    var after = function () {
      peek.classList.remove("is-open"); peek.setAttribute("aria-hidden", "true"); peek.style.clipPath = "";
      peek.getAnimations().forEach(function (a) { a.cancel(); }); world.style.filter = "";
      var back = returnFocus; current = null; busy = false; kick();
      if (back && back.offsetParent) back.focus({ preventScroll: true });
    };
    if (reduced) { after(); return; }
    dive = 2.3; world.style.filter = "blur(3px) brightness(1.1)";
    setTimeout(function () { world.style.filter = ""; }, 300);
    tweenDive(1, 1000);
    peek.animate([{ clipPath: "circle(150%" + o + ")" }, { clipPath: "circle(0px" + o + ")" }], { duration: 820, easing: "cubic-bezier(.6,0,.3,1)", fill: "forwards" }).finished.then(after);
  }

  /* ---------- Controls ---------- */
  root.addEventListener("click", function (e) {
    var en = e.target.closest("[data-vw-enter]");
    if (en) { enter(en.getAttribute("data-vw-enter"), en); return; }
    var j = e.target.closest("[data-vw-jump]");
    if (j) { if (current) exit(); scrollToProgress(HOLD[j.getAttribute("data-vw-jump")]); }
  });
  $("[data-vw-back]").addEventListener("click", exit);
  root.addEventListener("keydown", function (e) { if (e.key === "Escape" && current) { e.preventDefault(); exit(); } });
  window.addEventListener("scroll", function () {
    kick();
    if (current && !busy && Math.abs(window.scrollY - openY) > 160) exit();  // scrolling on closes the room
  }, { passive: true });
  window.addEventListener("resize", function () {
    var next = compactMQ.matches ? LAYOUTS.tall : LAYOUTS.wide;
    if (next !== L) { L = next; sizeWorld(); hiLoaded = false; if (loaded) { skyImg.src = base + L.sky; fgImg.src = base + L.fg[0]; loadHiRes(); } cam = null; }
    kick();
  }, { passive: true });

  sizeWorld();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) loadBase(); }, { rootMargin: "900px 0px" }).observe(root);
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { kick(); setTimeout(loadHiRes, 1200); } }, { threshold: 0 }).observe(track);
  } else { loadBase(); visible = true; }
  setLevel("arrival"); kick();
})();
