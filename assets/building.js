/* ==========================================================================
   SCENE 03 (v33) — THE BUILDING. One GSAP timeline scrubbed by the page scroll
   while the scene is pinned (units 0 → 110):
     0–16    the seal: the envelope's last frame, the wax seal held up to the eye. As you
             scroll it turns on its edge like a coin, faster and faster (it also leans
             toward the pointer); it rushes at the eye and the light flashes (14–16)
     16      under the flash the scene is simply there: a Lagos night in wine and gold,
             the tower live in 3D. The flash clears (16–19)
     16–23   the hero: the line rises word by word; "Tallest" writes itself in the ISABELLA
             letters; the lede; the two jewel buttons           (23–34: it rests)
     23.5–33.5 lift-off (v33.22: the seal flashes at 7.6 and cuts to the tower; times below shifted)
     (was 34–44)  lift-off: the tower rises to the middle of the screen
     44–86   the ride: a gold scan line travels down the tower and the camera turns with it.
             Below the line a gold blueprint, above it the finished building. Each floor's
             callout arrives on a gold leader, drawn from that floor as the line reaches it
     86–98   pull back: the tower settles beside "Fifty-five storeys. One Address."
     98–110  settled: the tower turns slowly on its own; the figures count up; the leaders
             carry light, the diamonds pulse
   Phones (v75, 20 Dec): after the headline the tower lifts into THE TOWER EXPLORER (buildX below): the whole
   tower, sharp, above a card; one swipe per amenity, its floors lit in gold as the tower turns; drag sideways
   to turn it, tap a floor or a numeral to go there. The ride, the pull back and the directory are wide screens' only.
   The tower is drawn by assets/tower3d.js (the designer's isabella_v3 model) from the box
   this script publishes every frame (window.BD3D); until WebGL is ready, or without it,
   the designer's cut-out plays the same part.
   ========================================================================== */
(function () {
  "use strict";
  var sec = document.querySelector("[data-bd]");
  if (!sec) return;
  var $ = function (s) { return sec.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(sec.querySelectorAll(s)); };
  var sticky = $(".bd-sticky"), view = $("[data-bd-view]"), stage = $("[data-bd-stage]"), sky = $("[data-bd-sky]"), city = $("[data-bd-city]"), glow = $("[data-bd-glow]");
  var txtg = $("[data-bd-txtg]"), tw = $("[data-bd-tw]"), scan = $("[data-bd-scan]"), leadsSvg = $("[data-bd-leads]"), host3d = $("[data-bd-3d]");
  var hero = $("[data-bd-hero]"), info = $("[data-bd-info]"), calls = $$("[data-bd-call]"), leads = $$("[data-bd-lead]");
  var sealL = $("[data-bd-seal]"), coin = $("[data-bd-coin]"), coinIn = $("[data-bd-coin-in]"), glint = $("[data-bd-glint]"), hot = $("[data-bd-hot]"), rim = $("[data-bd-rim]"), faces = $("[data-bd-faces]"), hint = $("[data-bd-hint]"), halo = sealL.querySelector(".bd-halo");
  var flash = $("[data-bd-flash]"), see = $("[data-bd-see]");
  var phoneMQ = window.matchMedia("(max-width: 860px), (max-aspect-ratio: 4/5)");
  // v119 (20 Dec, Adewale: "we don't have two sections, we have one"): on narrow screens the building's words are not a block
  // beneath the scene; once the six floors have settled, the next scroll fades the floors and dims the tower, and the words rise
  // in on the same screen. The scene then lets go. Not with reduced motion (the words stay a block beneath, as before).
  var FXOK = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !!window.gsap && !!window.ScrollTrigger;
  var veil = null;
  // each leader carries a second line: the light that travels along it once the scene has settled
  Array.prototype.slice.call(sec.querySelectorAll("[data-bd-lead] polyline")).forEach(function (p) { var c = p.cloneNode(); c.setAttribute("class", "gl"); p.parentNode.insertBefore(c, p.nextSibling); });
  var Z = [0.91, 0.74, 0.56, 0.39, 0.22, 0.05];   // the six floors, as fractions of the tower's height from its base (designer)
  // v48: each floor's numeral, beside its marker on the tower (shown in the phone directory only: building.css .bd-dir)
  leads.forEach(function (g, k) { var t = document.createElementNS("http://www.w3.org/2000/svg", "text"), n = calls[k] && calls[k].querySelector(".bd-n"); t.textContent = n ? n.textContent : ""; g.appendChild(t); });
  var TA = 1007 / 2560;                            // the tower's aspect (the designer's cut-out)
  var nums = $$("[data-bd-num]").map(function (dt) { return { el: dt, to: +dt.getAttribute("data-bd-num"), from: +(dt.getAttribute("data-bd-from") || 0) }; });

  /* ---------- v75 (20 Dec): THE TOWER EXPLORER (phones) ----------
     The ride and the directory gave a phone a huge, soft tower sliding past and its floors in small type. In their place:
     the whole tower, sharp (assets/tower3d.js draws phones at their own pixel density now), standing above a card. Each
     swipe lights the next amenity's floors on the tower in gold and turns the tower a sixth of the way round; the card
     gives the amenity's name and line (the approved copy, read from the floors' own markup, data-bd-call). A finger drawn
     sideways turns the tower freely (it carries on and slows, as a real thing would); a tap on the tower, or on a numeral
     of the rail beside it, goes to that floor; left alone, the tower keeps turning, slowly. Wide screens: untouched. */
  var XB = [[.865, .985], [.705, .775], [.515, .605], [.35, .43], [.185, .255], [0, .085]];   // each amenity's floors, as fractions of the height from the base (about Z)
  var XSTEP = 60, XDIR = -1, XDEG = .55;   // the turn from one amenity to the next; its sense; degrees per pixel of a sideways drag
  var X = { built: false, idx: -1, user: 0, vel: 0, v1: 0, drift: 0, drag: null, idleAt: 0, on: false, turned: false, box: null, turn: 0, go: null, still: false, sig: "" };
  window.__isaX = X;   // for checking on a device (as window.__isa3d)
  var FL = calls.map(function (c) {
    var q = function (s) { var e = c.querySelector(s); return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; };
    return { n: q(".bd-n"), k: q(".am-k"), name: q("strong"), line: q("em") };
  });
  function esc(v) { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function clx(x) { return Math.max(0, Math.min(1, x)); }
  function sfx(x) { return x * x * (3 - 2 * x); }
  function buildX() {
    if (X.built) return; X.built = true;
    var root = document.createElement("div"); root.className = "bdx"; root.setAttribute("role", "group"); root.setAttribute("aria-label", "The floors of Isabella");
    root.innerHTML = '<div class="bdx-shade"></div><div class="bdx-band" aria-hidden="true"></div><div class="bdx-hit" aria-hidden="true"></div>' +
      '<svg class="bdx-lead" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="0"/><circle r="2.8" cx="0" cy="0"/></svg>' +
      '<ol class="bdx-rail">' + FL.map(function (f, k) { return '<li><button type="button" class="bdx-r" data-k="' + k + '" aria-label="' + esc(f.k + ": " + f.name) + '"><i></i><b>' + esc(f.n) + '</b></button></li>'; }).join("") + '</ol>' +
      '<div class="bdx-card"><div class="bdx-slides" aria-live="polite">' +
      FL.map(function (f, k) { return '<div class="bdx-s" data-k="' + k + '"><p class="bdx-k"><b>' + esc(f.n) + '</b><span>' + esc(f.k) + '</span></p><h3 class="bdx-n">' + esc(f.name) + '</h3><p class="bdx-l">' + esc(f.line) + '</p></div>'; }).join("") +
      '</div><div class="bdx-foot"><span class="bdx-pg"><b>01</b><i><s></s></i><span>' + (FL.length < 10 ? "0" : "") + FL.length + '</span></span>' +
      '<span class="bdx-hint"><svg viewBox="0 0 30 12" aria-hidden="true"><path d="M4 7.6C9 4.4 21 4.4 26 7.6M22.6 5.4 26 7.6l-3.1 2.6M7.4 5.4 4 7.6l3.1 2.6"/></svg>Drag to turn</span></div></div>';
    view.appendChild(root);
    X.root = root; X.hit = root.querySelector(".bdx-hit"); X.band = root.querySelector(".bdx-band"); X.lead = root.querySelector(".bdx-lead");
    X.line = X.lead.querySelector("line"); X.dot = X.lead.querySelector("circle");
    X.rail = Array.prototype.slice.call(root.querySelectorAll(".bdx-r")); X.slides = Array.prototype.slice.call(root.querySelectorAll(".bdx-s"));
    X.pg = root.querySelector(".bdx-pg b");
    X.rail.forEach(function (bt) { bt.addEventListener("click", function () { if (X.go) X.go(+bt.getAttribute("data-k")); }); });
    // the finger: drawn sideways it turns the tower (an up or down swipe stays the page's: assets/steps.js); a tap goes to the floor under it
    var hit = X.hit;
    hit.addEventListener("pointerdown", function (e) {
      if (!X.on || (e.pointerType === "mouse" && e.button !== 0)) return;
      var now = performance.now();
      X.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: now, lx: e.clientX, lt: now, mode: 0 }; X.vel = 0; X.v1 = 0; X.idleAt = now;
    });
    hit.addEventListener("pointermove", function (e) {
      var d = X.drag; if (!d || e.pointerId !== d.id) return;
      var dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.mode) {
        if (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) { d.mode = 1; try { hit.setPointerCapture(e.pointerId); } catch (_) {} sec.classList.add("bdx-turning"); }
        else if (Math.abs(dy) > 9) d.mode = 2;
      }
      if (d.mode !== 1) return;
      var now = performance.now(), deg = (e.clientX - d.lx) * XDEG, dt = Math.max(8, now - d.lt);
      X.user += deg; X.v1 = X.v1 * .4 + (deg / dt * 1000) * .6; d.lx = e.clientX; d.lt = now; X.idleAt = now;
      if (X.still && X.paint) X.paint();
    });
    function up(e) {
      var d = X.drag; if (!d || e.pointerId !== d.id) return;
      X.drag = null; sec.classList.remove("bdx-turning");
      var now = performance.now(); X.idleAt = now;
      if (d.mode === 1) {
        // the turn carries on at the finger's last speed, less the longer the finger rested before it lifted
        if (!X.still) X.vel = Math.max(-540, Math.min(540, X.v1 * Math.exp(-Math.max(0, now - d.lt - 40) / 110)));
        if (!X.turned) { X.turned = true; sec.classList.add("bdx-turned"); }
      } else if (!d.mode && e.type === "pointerup" && now - d.t < 450) tapX(e.clientY);
    }
    hit.addEventListener("pointerup", up); hit.addEventListener("pointercancel", up);
  }
  // a tap on the tower: the amenity whose floors are nearest the finger
  function tapX(cy) {
    var b = X.box; if (!b || !X.go) return;
    var f = (1 - (cy - view.getBoundingClientRect().top - b.y) / b.h) / fitX();
    if (f < -.04 || f > 1.04) return;
    var best = 0, bd = 1e9;
    XB.forEach(function (z, k) { var d = (f < z[0] ? z[0] - f : f > z[1] ? f - z[1] : 0) * 4 + Math.abs(f - (z[0] + z[1]) / 2); if (d < bd) { bd = d; best = k; } });
    X.go(best);
  }
  // the explorer's state: b the tower's box; pc where the reading is (0 the roof ... 5 the ground, between them a glide);
  // vis how far it has arrived (0 → 1)
  function paintX(b, pc, vis) {
    X.box = b;
    var k0 = Math.min(4, Math.floor(pc)), f = pc - k0, e = sfx(clx((f - .22) / .56));
    var lo = XB[k0][0] + (XB[k0 + 1][0] - XB[k0][0]) * e, hi = XB[k0][1] + (XB[k0 + 1][1] - XB[k0][1]) * e, idx = Math.min(FL.length - 1, Math.round(pc));
    X.turn = XDIR * XSTEP * (k0 + e);
    S3.hiOn = vis; S3.hi0 = lo; S3.hi1 = hi; S3.scanY = NaN; S3.scanO = 0; S3.bp = 0; S3.lockWorld = 1;
    X.root.style.setProperty("--xv", vis.toFixed(3));
    var fit = fitX();
    X.yc = b.y + b.h * (1 - fit * (lo + hi) / 2); X.ground = idx === FL.length - 1; leadX();
    // without WebGL: the same floors lit over the cut-out (its tower stands in .18 → .82 of the box, its crown at .93 of the height)
    if (fit < 1) {
      X.band.style.transform = "translate(" + (b.x + b.w * .18).toFixed(1) + "px," + (b.y + b.h * (1 - fit * hi)).toFixed(1) + "px)";
      X.band.style.width = (b.w * .64).toFixed(1) + "px"; X.band.style.height = (b.h * fit * (hi - lo)).toFixed(1) + "px";
    }
    var sig = Math.round(b.y) + "," + Math.round(b.h) + "," + fit;
    if (sig !== X.sig) { X.sig = sig; X.rail.forEach(function (bt, k) { bt.parentNode.style.top = (b.y + b.h * (1 - fit * (XB[k][0] + XB[k][1]) / 2)).toFixed(1) + "px"; }); }
    if (idx !== X.idx) setX(idx);
    var on = vis > .6; if (on !== X.on) { X.on = on; sec.classList.toggle("bdx-on", on); if (!on) X.drag = null; }
  }
  // the leader: from the tower's own right side at the lit floors (the 3D measures it as the tower turns: BD3D.edgeX) to the rail
  function leadX() {
    var b = X.box; if (!b) return;
    var x1 = isFinite(S3.edgeX) && loaded3D() ? S3.edgeX + 4 : b.x + b.w * (X.ground ? .9 : .78), x2 = G.vw - 60, yc = X.yc;
    X.ex = S3.edgeX;
    X.line.setAttribute("x1", (x1 + 6).toFixed(1)); X.line.setAttribute("x2", Math.max(x1 + 8, x2).toFixed(1)); X.line.setAttribute("y1", yc.toFixed(1)); X.line.setAttribute("y2", yc.toFixed(1));
    X.dot.setAttribute("cx", x1.toFixed(1)); X.dot.setAttribute("cy", yc.toFixed(1));
  }
  function loaded3D() { return sec.classList.contains("bd-3d"); }
  function fitX() { return loaded3D() ? 1 : .93; }   // the 3D tower fills its box; the cut-out's crown stands at .93 of it
  function setX(idx) {
    X.idx = idx; X.idleAt = performance.now();
    X.slides.forEach(function (sl, k) { sl.classList.toggle("is-on", k === idx); sl.classList.toggle("is-up", k < idx); sl.setAttribute("aria-hidden", k === idx ? "false" : "true"); });
    X.rail.forEach(function (bt, k) { bt.classList.toggle("is-on", k === idx); if (k === idx) bt.setAttribute("aria-current", "true"); else bt.removeAttribute("aria-current"); });
    X.pg.textContent = (idx < 9 ? "0" : "") + (idx + 1);
    X.root.style.setProperty("--xp", ((idx + 1) / FL.length).toFixed(4));
  }

  function flood() { $$(".rl-btn").forEach(function (b) { var o = b.querySelector(".rl-btn-orb"); if (o && o.offsetWidth) b.style.setProperty("--flood", (2.3 * b.offsetWidth / o.offsetWidth).toFixed(2)); }); }

  /* ---------- words ---------- */
  function split(el) {   // words rise through a mask; the accent word's letters converge (as ISABELLA does in the hero)
    var words = [], letters = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (c) {
      if (c.nodeType === 3) {
        var frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          var w = document.createElement("span"); w.className = "bd-w"; var s = document.createElement("span"); s.textContent = part; w.appendChild(s); frag.appendChild(w); words.push(s);
        });
        el.replaceChild(frag, c);
      } else if (c.hasAttribute && c.hasAttribute("data-bd-acc")) {
        var txt = c.textContent; c.textContent = "";
        for (var i = 0; i < txt.length; i++) { var ch = document.createElement("span"); ch.className = "bd-c"; ch.textContent = txt[i]; c.appendChild(ch); letters.push(ch); }
      }
    });
    el.setAttribute("aria-label", el.textContent);
    return { words: words, letters: letters };
  }
  var h1 = split($(".bd-h1")), h2 = split($(".bd-h2"));

  /* ---------- layout and geometry ---------- */
  var pin = null, G;
  function navH() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 104; }
  function layout() {
    var phone = phoneMQ.matches;
    if (phone && !pin) { pin = document.createElement("div"); pin.className = "bd-pin"; sec.insertBefore(pin, sticky); pin.appendChild(sticky); if (FXOK) { stage.appendChild(info); sec.classList.add("bd-fx"); } else sec.appendChild(info); }   // v119: see FX below
    else if (!phone && pin) { sec.insertBefore(sticky, pin); pin.remove(); pin = null; stage.appendChild(info); }
    var vw = sticky.clientWidth, vh = sticky.clientHeight, nh = navH(), g = { phone: phone, vw: vw, vh: vh };
    // the seal, as the envelope leaves it (assets/handover.js: the same measure)
    g.S = Math.round(Math.min(window.innerWidth, window.innerHeight) * (phone ? .62 : .46));
    if (!phone) {
      var k = Math.min(vw / 1440, (vh - nh) / (900 - 104)), L = (vw - 1440 * k) / 2, T = nh - 104 * k;
      stage.style.transform = "translate(" + L.toFixed(1) + "px," + T.toFixed(1) + "px) scale(" + k.toFixed(4) + ")";
      g.k = k; g.W = 1440; g.H = 900;
      var hh = 793;
      g.heroB = { x: 1046 - hh * TA / 2, y: 112, w: hh * TA, h: hh };     // the tower on the right of the hero, as the designer placed it
      g.ride = { cx: 700, h: 1000, y0: 132, y1: 884 - 1000 };
      g.scanY = [132, 450, 884];
      g.fin = { x: 562, y: 120, h: 760 }; g.fin.w = g.fin.h * TA;
      // v53 (12 Dec, Adewale): the callouts are placed from the real viewport, not from the 1440 canvas alone: the column
      // (and the leaders' ends, 42 before it) is pulled in until it clears the screen's right edge by a safe margin
      // (28px on screen), whatever the scale k and the side bars L are. g.L/g.T/g.k let setLead() know where the stage sits.
      g.L = L; g.T = T; g.callW = 384; g.callX = 968; g.leadX = .8;
      var xr = (vw - L) / k - 28 / k; if (g.callX + g.callW > xr) g.callX = Math.max(700, xr - g.callW);
      g.x2 = g.callX - 42;
      g.slotTop = function (i) { return 92 + 138 * i; }; g.slotH = 88;
      g.rideCall = null;
    } else {
      stage.style.transform = "none";
      g.k = 1; g.W = vw; g.H = vh;
      var th = vh * .8 - nh;
      g.heroB = { x: vw / 2 - th * TA / 2, y: nh + 6, w: th * TA, h: th };
      var rh = vh * 1.18;
      g.ride = { cx: vw / 2, h: rh, y0: nh + 16, y1: vh - 70 - rh };
      g.scanY = [nh + 16, nh + (vh - nh) * .45, vh - 70];
      // v48 (the user: "scattered and muffled"): the settled view on a phone is a composed page, not a diagram. The whole
      // tower stands centred in the upper half, each floor marked on it with its numeral; beneath it the six floors are
      // set as a directory, two columns of three, roof to ground, read left to right. No leader lines cross the page.
      var shortV = vh < 700, fh = (vh - nh) * (shortV ? .44 : .5);
      g.fin = { x: vw / 2 - fh * TA / 2, y: nh + (shortV ? 8 : 14), h: fh }; g.fin.w = fh * TA;
      var gx = 18, gap = 26,   /* v53 (12 Dec, Adewale): 14 -> 26: the two columns of floors no longer touch */  colW = (vw - gx * 2 - gap) / 2, dTop = g.fin.y + fh + (shortV ? 12 : 22), dBot = vh - (shortV ? 14 : 26), rowH = (dBot - dTop) / 3;   // v49: no bar at the foot
      g.dir = true; g.callX = 0; g.callW = vw; g.slotW = colW; g.x2 = 0; g.leadX = .84;
      g.slotLeft = function (i) { return gx + (i % 2) * (colW + gap); };
      g.slotTop = function (i) { return dTop + Math.floor(i / 2) * rowH; }; g.slotH = rowH - 8;
      g.rideCall = { x: vw * .06, y: vh - 108, w: vw * .88 };   // during the ride, the floor being read sits at the foot of the screen (v49: no bar beneath it)
      // v75 (20 Dec): the explorer: the whole tower centred under the header, its card beneath it
      var xh = Math.round(Math.min((vh - nh) * (shortV ? .6 : .69), vh - nh - (shortV ? 196 : 228)));   // the card keeps room for a two-line name
      g.ex = { x: vw / 2 - xh * TA / 2, y: nh + (shortV ? 4 : 10), w: xh * TA, h: xh };
      g.exCard = g.ex.y + xh + (shortV ? 14 : 24);
    }
    leadsSvg.setAttribute("width", g.W); leadsSvg.setAttribute("height", g.H); leadsSvg.setAttribute("viewBox", "0 0 " + g.W + " " + g.H);
    calls.forEach(function (c, i) { c.style.top = g.slotTop(i) + "px"; c.style.height = g.slotH + "px"; c.style.left = g.slotLeft ? g.slotLeft(i) + "px" : ""; });
    sec.classList.toggle("bd-dir", !!g.dir);
    sec.classList.toggle("bd-x", !!g.ex);
    if (g.ex) { buildX(); X.root.style.setProperty("--bdx-top", g.exCard.toFixed(0) + "px"); X.sig = ""; }
    $(".bd-calls").style.left = g.callX + "px"; $(".bd-calls").style.width = g.callW + "px";
    sealL.style.setProperty("--sw", g.S + "px");
    $$(".bd-stats > div").forEach(function (d) { d.style.setProperty("--rw", d.offsetWidth + "px"); });
    return g;
  }
  G = layout();
  flood();

  /* ---------- the tower's state, read by assets/tower3d.js ---------- */
  var S3 = window.BD3D = { live: 0, W: G.W, H: G.H, scale: G.k, x: 0, y: 0, w: 0, h: 0, az: 0, spin: 0, scanY: NaN, scanO: 0, bp: 0, op: 1, band: G.phone ? 40 : 70, feather: G.phone ? 50 : 90 };
  var loaded = false;
  function load3D() {
    if (loaded) return; loaded = true;
    var c = document.createElement("canvas"), ok = false;
    try { ok = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) {}
    if (!ok) return;
    import("./tower3d.js?v=18").then(function (m) { return m.mount(host3d); }).then(function () { sec.classList.add("bd-3d"); })
      .catch(function (e) { if (window.console) console.warn("[isabella] 3D tower unavailable, the cut-out stays", e); });
  }
  // fetched early (once the page has loaded and gone quiet), so the tower is live long before anyone reaches it;
  // and at the latest as the scene comes within three screens
  function soon() { (window.requestIdleCallback || function (f) { setTimeout(f, 1200); })(load3D, { timeout: 2500 }); }
  if (document.readyState === "complete") soon(); else window.addEventListener("load", soon);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) { if (en.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load3D(); } }, { rootMargin: "300% 0px 300% 0px" });
    io.observe(sec);
  }

  /* ---------- the hand-off from the envelope (wide screens, when it comes straight after it) ---------- */
  var prev = sec.previousElementSibling; while (prev && prev.tagName === "SCRIPT") prev = prev.previousElementSibling;
  // v34: the envelope is an ordinary page now; this scene no longer lies over its last frame
  var afterEnvelope = false;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !window.gsap || !window.ScrollTrigger) {
    sec.classList.add("is-static");
    var f = G.ex || (G.phone ? G.heroB : G.fin);
    tw.style.cssText = "left:" + f.x + "px;top:" + f.y + "px;width:" + f.w + "px;height:" + f.h + "px";
    Object.assign(S3, { live: 1, x: f.x, y: f.y, w: f.w, h: f.h });
    if (!G.phone) { hero.style.display = "none"; } else { sec.appendChild(info); }
    // v75: phones: the explorer, still. A tap on a numeral or on the tower chooses the floor; a drag turns the tower
    if (G.ex) {
      hero.style.display = "none"; X.still = true; X.sel = 0;
      X.paint = function () { paintX(G.ex, X.sel, 1); S3.spin = X.turn + X.user; S3.az = 0; };
      X.go = function (k) { X.sel = k; X.paint(); };
      X.paint();
      setInterval(function () { if (S3.edgeX !== X.ex && !(isNaN(S3.edgeX) && isNaN(X.ex))) leadX(); }, 400);   // the leader finds the tower's edge once it is drawn
    }
    info.style.cssText = G.phone ? "position:relative;left:auto;top:auto;width:auto;padding:48px 6vw 72px" : "";
    return;
  }
  if (afterEnvelope && !G.phone) document.documentElement.classList.add("has-bd");
  /* v38: the seam in. Straight after the amenities this scene lies under their last screen (html.has-bdc): as that lifts
     away like a curtain the night is already here and the tower rises into its place (the arrival, now driven by the
     lift); the line follows once the curtain is up, so the whole scene still plays. (assets/building.css)
     The way out is a plain scroll: From Florence to Lagos simply follows (9 Dec: the sheet sliding over is gone). */
  // v106 (19 Dec, Adewale): no curtain when the amenities are the narrow-screen swipe page (<= 900px), so the building starts at once
  // v118 (20 Dec, Adewale): otherwise the phone scene is the test site's again: the tower fills the screen, the gold scan climbs it
  // and a caption calls out each floor as it passes
  var CURTAIN = !!(prev && prev.id === "amenities") && !window.matchMedia("(max-width: 900px)").matches, SHEET = false;
  if (CURTAIN) document.documentElement.classList.add("has-bdc");
  function lift() { return CURTAIN ? sticky.clientHeight : 0; }
  var PH = .55;   // phones: share of the curtain lift before the scene starts playing
  function sheetOn() { return SHEET && !phoneMQ.matches; }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  nums.forEach(function (n) { n.el.textContent = n.from; });

  /* ---------- the timeline: the choreography; the tower, the seal's turn, the scan and the leaders follow it in derived() ---------- */
  var P = { roll: 0, rush: 0, box: 0, ride: 0, back: 0, scan: 0, mask: 0, bpOut: 0 };   // phase drivers, 0 → 1
  var tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
  // v34 (GMD, 2 Dec): the building's seal is gone; the handover already ends on its seal. The scene opens on a
  // breath of gold light that clears onto the tower. The playhead starts at T0, so the old seal span is never played.
  var T0 = 4.0;
  // v74: phones skip the letters' blur (a filter per letter made the entrance stutter)
  var BLUR0 = phoneMQ.matches ? "none" : "blur(12px)", BLUR1 = phoneMQ.matches ? "none" : "blur(0px)";
  if (afterEnvelope && !G.phone) tl.fromTo(flash, { opacity: .92 }, { opacity: 0, duration: .6, ease: "power2.out" }, T0);
  else gsap.set(flash, { opacity: 0 });
  // the hero, under the light
  if (document.querySelector(".bd-kick")) tl.fromTo(".bd-kick", { opacity: 0, letterSpacing: ".5em" }, { opacity: 1, letterSpacing: ".2em", duration: 2.4, ease: "power2.out" }, 4.3);
  tl.fromTo(h1.words, { yPercent: 112, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 2.4, stagger: .22, ease: "power3.out" }, 4.6);
  h1.letters.forEach(function (c, i, a) {
    var off = (i - (a.length - 1) / 2) * .32;
    tl.fromTo(c, { x: off + "em", scale: 1.15, filter: BLUR0, opacity: 0 }, { x: 0, scale: 1, filter: BLUR1, opacity: 1, duration: 4, ease: "power3.out" }, 5.6 + i * .1);
  });
  if (document.querySelector(".bd-lede")) tl.fromTo(".bd-lede", { opacity: 0, y: 18, letterSpacing: ".04em" }, { opacity: 1, y: 0, letterSpacing: "0em", duration: 3, ease: "power2.out" }, 7);
  tl.fromTo(".bd-ctas .rl-btn", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 2.6, stagger: .7, ease: "power3.out" }, 7.8);
  tl.fromTo(sky, { scale: 1.06 }, { scale: 1, duration: 10, ease: "power2.out" }, 4.6);
  // v34: the words leave before the tower moves, so the tower never crosses the headline
  tl.to(hero, { opacity: 0, y: -46, filter: "blur(6px)", duration: 3, ease: "power2.inOut" }, 17.4);
  tl.to(txtg, { opacity: 0, duration: 6 }, 21.2);
  // lift-off
  tl.fromTo(P, { box: 0 }, { box: 1, duration: 10, ease: "power2.inOut" }, 20.2);
  // the ride
  tl.fromTo(P, { mask: 0 }, { mask: 1, duration: 3 }, 30.2);
  tl.fromTo(P, { ride: 0 }, { ride: 1, duration: 42, ease: "sine.inOut" }, 30.2);
  tl.fromTo(P, { scan: 0 }, { scan: 1, duration: 42 }, 30.2);
  tl.fromTo(P, { bpOut: 0 }, { bpOut: 1, duration: 4 }, 72.2);
  // pull back
  tl.fromTo(P, { back: 0 }, { back: 1, duration: 12, ease: "power2.inOut" }, 72.2);
  tl.to(txtg, { opacity: 1, duration: 6 }, 74.2);
  // the building's words
  var FX = G.phone && FXOK, IO = FX ? 12.4 : 0;   // v119: on narrow screens the words come after the floors, on the same screen
  if (FX) {
    veil = document.createElement("i"); veil.className = "bd-veil"; veil.setAttribute("aria-hidden", "true"); stage.insertBefore(veil, info);
    tl.fromTo(veil, { opacity: 0 }, { opacity: 1, duration: 3, ease: "power2.inOut" }, 86.8);
    tl.to([$(".bd-calls"), leadsSvg], { opacity: 0, y: -18, duration: 2.4, ease: "power2.in" }, 86.6);
  } else if (FXOK) {   // v122: built wide, narrowed later: the veil still comes behind the words (unstyled, so invisible, on desktop)
    veil = document.createElement("i"); veil.className = "bd-veil"; veil.setAttribute("aria-hidden", "true"); stage.insertBefore(veil, info);
    tl.fromTo(veil, { opacity: 0 }, { opacity: 1, duration: 2.4, ease: "power2.inOut" }, 73.6);
  }
  tl.fromTo(info.querySelector(".am-k"), { opacity: 0, letterSpacing: ".5em" }, { opacity: 1, letterSpacing: ".14em", duration: 4, ease: "power2.out" }, 76.2 + IO);
  tl.fromTo(h2.words, { yPercent: 112, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 3, stagger: .35, ease: "power3.out" }, 76.8 + IO);
  h2.letters.forEach(function (c, i, a) {
    var off = (i - (a.length - 1) / 2) * .32;
    tl.fromTo(c, { x: off + "em", scale: 1.15, filter: BLUR0, opacity: 0 }, { x: 0, scale: 1, filter: BLUR1, opacity: 1, duration: 4, ease: "power3.out" }, 78.4 + IO + i * .1);
  });
  tl.fromTo(".bd-p", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 3, ease: "power2.out" }, 79.6 + IO);
  $$(".bd-stats > div").forEach(function (d, i) { tl.fromTo(d, { "--rule": 0, opacity: 0 }, { "--rule": 1, opacity: 1, duration: 3, ease: "power2.out" }, 80.6 + IO + i * .6); });
  if (FX || FXOK) tl.fromTo(info.querySelector(".bd-res-w"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 2.4, ease: "power2.out" }, FX ? 95.6 : 83.2);   // v123: built wide then narrowed: the Reserve button fades in with the words, not under the explorer
  tl.to({}, { duration: 1 }, FX ? 99.2 : 95.2);

  /* ---------- everything that follows the playhead ---------- */
  var cl = function (x) { return Math.max(0, Math.min(1, x)); }, lp = function (a, b, x) { return a + (b - a) * x; };
  var soft = function (x) { return x * x * (3 - 2 * x); };
  function rideBox(f) { var h = G.ride.h, w = h * TA; return { x: G.ride.cx - w / 2, y: lp(G.ride.y0, G.ride.y1, f), w: w, h: h }; }
  function finBox() { return { x: G.fin.x, y: G.fin.y, w: G.fin.w, h: G.fin.h }; }
  function mixBox(a, b, f) { return { x: lp(a.x, b.x, f), y: lp(a.y, b.y, f), w: lp(a.w, b.w, f), h: lp(a.h, b.h, f) }; }
  var ENTER = 0;   // 0 while this page is below the screen, 1 once it has arrived (v34)
  var lastHot = -1, settled = false, D = { spin: 0, az: 0, angle: 0, rush: 0, ry: 0 };
  function derived() {
    var t = tl.time(), b;
    if (t < 30.2) {
      b = mixBox(G.heroB, G.ex || rideBox(0), P.box);   // v75: phones lift off into the explorer's place
      // v34: the arrival. As this page scrolls up into view the tower comes up out of the ground into its place
      if (ENTER < 1) { var e = 1 - ENTER; e = e * e * (3 - 2 * e); b = { x: b.x, y: b.y + G.H * .62 * e, w: b.w, h: b.h }; }
    }
    else if (G.ex) b = G.ex;
    else if (t < 72.2) b = rideBox(P.ride);
    else b = mixBox(rideBox(1), finBox(), P.back);
    // v75: phones, the explorer: the reading runs over what was the ride (30.2 → 72.2), one sixth of it per amenity
    // v122: the explorer always gives way before the words: at 86.6 with the phone ending (FX), at 73.4 when the timeline was built wide and the window was narrowed afterwards
    if (G.ex) paintX(b, Math.max(0, Math.min(FL.length - 1, cl((t - 30.2) / 42) * FL.length - .5)), soft(cl((t - 25.6) / 4.2)) * (1 - soft(cl((t - (FX ? 86.6 : 73.4)) / 2.4))));
    else if (S3.hiOn || S3.lockWorld) { S3.hiOn = 0; S3.lockWorld = 0; }   // turned to the wide layout: no highlight, the world still
    // the camera: a little turn as the tower lifts off, a turn around it as the line rides down
    var arc = Math.sin(Math.PI * P.box), tiltX = t < 30.2 ? 4 * arc : G.ex ? 0 : t < 72.2 ? lp(-2.5, 5, P.ride) : lp(5, 0, P.back);
    D.ry = -4 * arc; D.az = 5 * arc; D.spin = G.ex ? X.turn : -14 * soft(P.ride);   // 16 Dec: calmer, the turn was too much
    tw.style.left = b.x.toFixed(1) + "px"; tw.style.top = b.y.toFixed(1) + "px"; tw.style.width = b.w.toFixed(1) + "px"; tw.style.height = b.h.toFixed(1) + "px";
    tw.style.transform = "perspective(1800px) rotateY(" + D.ry.toFixed(2) + "deg) rotateX(" + tiltX.toFixed(2) + "deg)";
    glow.style.transform = "translate(" + (b.x + b.w / 2).toFixed(1) + "px," + (b.y + b.h * .55).toFixed(1) + "px)";
    // the night moves with the camera: the city drops away as the tower lifts, and comes back as the line reaches the base
    city.style.transform = "translateY(" + (G.H * .3 * P.box * (1 - soft(P.ride))).toFixed(1) + "px)";
    sky.style.translate = "0 " + (24 * P.box * (1 - P.back)).toFixed(1) + "px";
    // the scan line: from the crown to mid-screen, held while the tower rises past it, then down to the base
    var s = P.scan, Y = G.scanY, LY = s < .3 ? lp(Y[0], Y[1], soft(s / .3)) : s < .7 ? Y[1] : lp(Y[1], Y[2], soft((s - .7) / .3));
    var riding = t >= 30.2 && t < 72.2, rel = riding ? cl((LY - b.y) / b.h) : (t >= 72.2 ? 1 : 0);
    var sO = riding ? cl((t - 30.2) / 1.2) * cl((72.2 - t) / 1.2) : 0;
    scan.style.left = (b.x + b.w * .14).toFixed(1) + "px"; scan.style.width = (b.w * .72).toFixed(1) + "px"; scan.style.top = LY.toFixed(1) + "px";
    scan.style.opacity = sO.toFixed(3);
    // what has been read is the building; what has not, a gold blueprint
    tw.style.setProperty("--cut", (t < 30.2 ? 100 : rel * 100).toFixed(2) + "%");
    tw.style.setProperty("--a", (t < 30.2 ? 1 : 1 - P.mask).toFixed(3));
    tw.style.setProperty("--bp", (t < 30.2 ? 0 : P.mask * (1 - P.bpOut)).toFixed(3));
    S3.x = b.x; S3.y = b.y; S3.w = b.w; S3.h = b.h;
    S3.scanY = t >= 30.2 && t < 76.2 ? (t < 72.2 ? LY : b.y + b.h + 2) : NaN; S3.scanO = sO; S3.bp = t < 30.2 ? 0 : P.mask * (1 - P.bpOut);
    // v75: phones, the explorer: no scan line, no blueprint; the finished building throughout (its floors lit by paintX)
    if (G.ex) { S3.scanY = NaN; S3.scanO = 0; S3.bp = 0; scan.style.opacity = "0"; tw.style.setProperty("--cut", "100%"); tw.style.setProperty("--a", "1"); tw.style.setProperty("--bp", "0"); }
    // the seal: how far it has turned, and how close it has come; the flash's exposure, gone once the scene has settled
    D.angle = P.roll * 360; D.rush = P.rush;
    // the six floors: each arrives as the scan line reaches it, its leader drawn out from the floor; then they hold
    var hot = -1;
    if (!G.ex) calls.forEach(function (c, k) {   // v75: phones have the explorer in their place
      // v53 (12 Dec, Adewale): the trigger is the floor itself (1 - Z[k], the same fraction of the tower's height the scan
      // line is measured in: rel = (LY - b.y) / b.h, the 3D scan uses the same), no longer 2% (20px) early. The leader
      // draws from the floor over .05 of the tower's height once the line is on it, then the words come in after it.
      var f0 = 1 - Z[k], f1 = k < 5 ? 1 - Z[k + 1] : 2;
      var rv = t >= 72.2 ? 1 : riding ? soft(cl((rel - f0) / .05)) : 0, cv = riding ? soft(cl((rel - f0 - .035) / .05)) : rv;
      if (riding && rel >= f0 && rel < f1) hot = k;
      var fy = b.y + b.h * (1 - Z[k]), x1 = b.x + b.w * G.leadX, slotC = G.slotTop(k) + G.slotH / 2;
      if (G.rideCall && t < 84.2) {
        // phones: the floor being read sits at the foot of the screen; at the pull back all six go to their places
        var onRide = riding ? (k === hot ? cv : 0) : 0, toSlot = t >= 72.2 ? soft(cl((t - 74.2 - (5 - k) * .5) / 5)) : 0;
        var ry = G.rideCall.y - G.slotTop(k);
        if (toSlot > 0) {
          // v47 (Adewale): at the pull back each floor rises into its own place; they no longer travel up from the
          // foot of the screen together, where they piled on top of one another
          c.style.transform = "translateY(" + (12 * (1 - toSlot)).toFixed(1) + "px)";
          c.style.width = (G.slotW || G.callW) + "px";
          c.style.opacity = toSlot.toFixed(3);
        } else {
          c.style.transform = "translate(" + (G.rideCall.x - G.callX - (G.slotLeft ? G.slotLeft(k) : 0)).toFixed(1) + "px," + ry.toFixed(1) + "px)";
          c.style.width = G.rideCall.w + "px";
          c.style.opacity = onRide.toFixed(3);
        }
        setLead(k, x1, fy, slotC, toSlot, toSlot);
      } else {
        // v48 (the user): all six floors come out as the ride begins, soft and blurred, and each comes into focus
        // as the scan line reads it; when the ride is complete every floor stands sharp
        // v53 (12 Dec, Adewale): no soft pre-view of the floors still to come: each one shows only when the line reaches it
        var em = t >= 72.2 ? 1 : 0, fo = cv, bl = 8 * (1 - fo) * em;
        c.style.transform = "translateX(" + (10 * (1 - Math.max(fo, em * .6))).toFixed(1) + "px)";
        // v53 (12 Dec, Adewale): phones, settled: each floor keeps its own column's width (it fell back to the full 100%, so the
        // right-hand column ran 195px past the screen and the left one ran under it)
        c.style.width = G.slotW ? G.slotW + "px" : "";
        c.style.opacity = Math.max(fo, em * .5).toFixed(3);
        c.style.filter = bl > .05 ? "blur(" + bl.toFixed(2) + "px)" : "";
        setLead(k, x1, fy, slotC, rv, rv);
      }
    });
    if (hot !== lastHot) { calls.forEach(function (c, k) { c.classList.toggle("is-hot", k === hot); leads[k].classList.toggle("is-hot", k === hot); }); lastHot = hot; }
    // the hero's buttons only while the hero is there; the building's words only once they are
    hero.style.pointerEvents = t > 10.2 && t < 19.7 ? "auto" : "none";
    var ON = FX ? 90.6 : 78.2; info.classList.toggle("is-on", t > ON);
    var s2 = t >= (FX ? 96.6 : 84.2); if (s2 !== settled) { settled = s2; sec.classList.toggle("is-settled", s2); count(s2); }
    if (t < ON && counted) uncount();
  }
  function setLead(k, x1, y1, slotC, o, d) {
    var g = leads[k], pl = g.querySelector("polyline"), gl = g.querySelector("polyline.gl"), x2 = G.x2, xm = Math.max(x1 + 12, x2 - 70), xe = Math.max(xm + 4, x2 - 28);
    var pts = x1.toFixed(1) + "," + y1.toFixed(1) + " " + xm.toFixed(1) + "," + y1.toFixed(1) + " " + xe.toFixed(1) + "," + slotC.toFixed(1) + " " + x2.toFixed(1) + "," + slotC.toFixed(1);
    pl.setAttribute("points", pts); gl.setAttribute("points", pts);
    pl.style.strokeDashoffset = (1 - d).toFixed(3);
    // v53 (12 Dec, Adewale): a leader whose floor has gone up under the header is not drawn (it would start off screen)
    var vis = G.phone ? 1 : cl((G.T + y1 * G.k - (navH() - 16)) / 36);
    g.style.opacity = o > .01 ? vis.toFixed(3) : "0";
    var cc = g.querySelector("circle"); cc.setAttribute("cx", x1.toFixed(1)); cc.setAttribute("cy", y1.toFixed(1));
    // v53 (12 Dec, Adewale): wide screens: the numeral sits just above the leader's first run, never on it (phones: beside the marker, no line there)
    var tx = g.querySelector("text"); if (tx) { tx.setAttribute("x", (x1 + (G.phone ? 9 : 10)).toFixed(1)); tx.setAttribute("y", (y1 + (G.phone ? 3.5 : -8)).toFixed(1)); }
    g.querySelector(".bd-dm").setAttribute("transform", "translate(" + x2 + " " + slotC.toFixed(1) + ") rotate(45)");
    g.querySelector(".bd-dm").style.opacity = cl(d * 2 - 1).toFixed(3);
  }
  // the figures count up once the tower has settled (and again, if you come back to it)
  var counted = false, ctw = [];
  function count(on) {
    if (!on || counted) return;
    counted = true; sec.classList.remove("is-counting"); void sec.offsetWidth; sec.classList.add("is-counting");
    nums.forEach(function (n, i) { var o = { v: n.from }; ctw.push(gsap.to(o, { v: n.to, duration: 2.2, delay: .15 * i, ease: "power2.out", onUpdate: function () { n.el.textContent = Math.round(o.v); } })); });
  }
  function uncount() { counted = false; ctw.forEach(function (x) { x.kill(); }); ctw = []; sec.classList.remove("is-counting"); nums.forEach(function (n) { n.el.textContent = n.from; }); }
  tl.eventCallback("onUpdate", derived);
  tl.progress(1).progress(0); tl.time(T0); derived();
  var play = tl.tweenFromTo(T0, tl.duration(), { paused: true, ease: "none" });

  /* ---------- the live layer: the pointer, the seal's turn, the slow orbit, the tower's state for the 3D ---------- */
  var ptr = { x: 0, y: 0, tx: 0, ty: 0 }, isBack = false, orbit = 0, live = false, lastT = 0, raf = 0;
  window.addEventListener("pointermove", function (e) { if (!live) return; ptr.tx = e.clientX / window.innerWidth * 2 - 1; ptr.ty = e.clientY / window.innerHeight * 2 - 1; }, { passive: true });
  function frame(now) {
    raf = live ? requestAnimationFrame(frame) : 0;
    var dt = lastT ? Math.min(.1, (now - lastT) / 1000) : 0; lastT = now;
    ptr.x += (ptr.tx - ptr.x) * .08; ptr.y += (ptr.ty - ptr.y) * .08;
    var wob = G.phone ? Math.sin(now / 1400) * .35 : 0;   // phones: no pointer, the seal sways a little on its own
    // the seal leans toward the pointer and turns with the scroll; a glint crosses it every half turn
    var a = D.angle, sc = 1 + .08 * cl(P.roll) + 4 * D.rush;
    coin.style.transform = "scale(" + sc.toFixed(4) + ")";
    var tx = -(ptr.y + wob * .6) * 12, ty = (ptr.x + wob) * 16;
    coinIn.style.transform = "perspective(" + (G.S * 3.2).toFixed(0) + "px) rotateX(" + tx.toFixed(2) + "deg) rotateY(" + ty.toFixed(2) + "deg) rotateZ(" + (Math.sin(a * Math.PI / 360) * 5).toFixed(2) + "deg)";
    var r = a * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), fw = Math.max(.015, Math.abs(c)), thick = G.S * .075 * Math.abs(sn);
    var side = (sn * c >= 0 ? -1 : 1), shift = side * thick / 2;
    faces.style.transform = "translateX(" + (-shift).toFixed(1) + "px) scaleX(" + fw.toFixed(4) + ")";
    rim.style.width = Math.max(1, thick).toFixed(1) + "px"; rim.style.marginLeft = (-Math.max(1, thick) / 2).toFixed(1) + "px";
    rim.style.transform = "translateX(" + (side * (G.S * .478 * fw + thick / 2 - 3) - shift).toFixed(1) + "px)";   // against the face's edge
    rim.style.opacity = cl(Math.abs(sn) * 6).toFixed(3);
    var back = c < 0; if (back !== isBack) { isBack = back; coin.classList.toggle("is-back", back); }
    var ph = ((a % 180) + 180) % 180 / 180;
    glint.style.setProperty("--gp", (140 - ph * 180).toFixed(1) + "%");
    // the slow orbit once settled; coming back up, it finds the nearest whole turn
    // v48 (the user): on phones the settled tower stands still (no slow turn): the page simply moves on
    orbit += (Math.round(orbit / 360) * 360 - orbit) * .06;   // 16 Dec: no slow spin once settled; the tower holds still
    // v75: phones, the explorer: a sideways drag's turn carries on and slows; left alone the tower keeps turning, slowly
    var xs = 0;
    if (G.ex) {
      if (!X.drag && X.vel) { X.user += X.vel * dt; X.vel *= Math.exp(-dt * 2.4); if (Math.abs(X.vel) < 3) X.vel = 0; }
      // (it rests after half a minute untouched, to spare the battery; a swipe, a drag or a tap wakes it)
      if (X.on && !X.drag && !X.vel && now - X.idleAt > 2400 && now - X.idleAt < 32000) X.drift += XDIR * dt * 4.5;
      xs = X.user + X.drift;
      if (X.box && S3.edgeX !== X.ex && !(isNaN(S3.edgeX) && isNaN(X.ex))) leadX();   // the tower turned: the leader follows its edge
    }
    S3.spin = D.spin + orbit + xs;
    S3.az = D.az + (G.ex ? 0 : ptr.x * 5);
    if (!loaded || !sec.classList.contains("bd-3d")) tw.style.transform = tw.style.transform.replace(/rotateY\([^)]*\)/, "rotateY(" + (D.ry + ptr.x * 3).toFixed(2) + "deg)");
  }
  function setLive(v) {
    if (v === live) return; live = v; S3.live = v ? 1 : 0;
    if (v && !raf) { lastT = 0; raf = requestAnimationFrame(frame); }
  }

  /* ---------- pinning, and the switch that shows the scene the instant it pins (over the envelope's held frame) ---------- */
  var on = !document.documentElement.classList.contains("has-bd");
  if (on) sec.classList.add("bd-on");
  function setOn(v) { if (!document.documentElement.classList.contains("has-bd") || v === on) return; on = v; sec.classList.toggle("bd-on", v); }
  var st = ST.create({
    trigger: pin || sec, scrub: .6, animation: play, invalidateOnRefresh: true,
    // v74 (12 Dec, Adewale: "the text doesn't appear on time"): on phones the scene plays from the start of the curtain's lift, so the
    // headline arrives as the amenities' last room lifts away (it waited a whole screen of dark before)
    // v79 (15 Dec, Adewale: "the text animates before I can see it"): on phones it starts once the curtain is over halfway up, so the
    // headline plays as the building comes into view, not underneath the lifting screen
    start: function () { return "top+=" + (phoneMQ.matches ? lift() * PH : lift()) + " top"; },
    end: function () { return sheetOn() ? "bottom-=" + sticky.clientHeight + " bottom" : "bottom bottom"; },
    // v53 (12 Dec, Adewale): on every resize/refresh the scan band and feather follow the layout too (they were set once)
    onRefreshInit: function () { G = layout(); S3.W = G.W; S3.H = G.H; S3.scale = G.k; S3.band = G.phone ? 40 : 70; S3.feather = G.phone ? 50 : 90; },
    onRefresh: function (self) { var p = play.progress(); tl.progress(1); tl.time(T0 + p * (tl.duration() - T0)); play.progress(p); derived(); flood(); setOn(self.scroll() > self.start + 1); },
    onUpdate: function (self) { setOn(self.scroll() > self.start + 1); }
  });
  ST.create({ trigger: sec, start: "top bottom", end: "bottom top", onToggle: function (self) { setLive(self.isActive); } });
  // the page's scroll position for a moment of the timeline
  function yOfT(t) { return st.start + (st.end - st.start) * ((t - T0) / (tl.duration() - T0)); }
  // v75: phones, the explorer: a numeral or a tap on the tower glides the page to that amenity's moment (as a swipe would)
  function xT(k) { return 30.2 + 42 * (k + .5) / FL.length; }
  X.go = function (k) {
    var y = yOfT(xT(k)), d = Math.min(2, .9 + .16 * Math.abs(k - X.idx));
    if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { duration: d, force: true }); else window.scrollTo({ top: y, behavior: "smooth" });
  };
  // v34: the arrival, driven by the approach: the tower rises as the page comes up, and is in place as it lands
  ST.create({ trigger: pin || sec, start: CURTAIN ? "top top" : "top bottom", end: CURTAIN ? function () { return "+=" + lift(); } : "top 8%", invalidateOnRefresh: true,
    onUpdate: function (self) { ENTER = self.progress; derived(); },
    onRefresh: function (self) { ENTER = self.progress; derived(); } });

  if (CURTAIN) {
    var landY = function () { return st.start + (phoneMQ.matches ? lift() * (1 - PH) : 0); };
    var land = function (now) { var y = landY(); if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { duration: now ? 0 : 1.6, immediate: !!now, force: true }); else window.scrollTo({ top: y, behavior: now ? "auto" : "smooth" }); };
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href="#building"]'); if (!a || a.hasAttribute("data-bd-see")) return;
      e.preventDefault(); e.stopPropagation();
      var mm = document.getElementById("mmenu"), bg = document.getElementById("burger"); if (mm) mm.classList.remove("open"); if (bg) bg.classList.remove("open");
      land(false);
    }, true);
    if (location.hash === "#building") window.addEventListener("load", function () { setTimeout(function () { land(true); }, 400); });
  }

  // "See the building": to the settled composition
  if (see) see.addEventListener("click", function (e) {
    e.preventDefault();
    var y = yOfT(G.ex ? xT(0) : 86.2);   // v75: phones, the explorer's first floor
    if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { duration: 2.4 }); else window.scrollTo({ top: y, behavior: "smooth" });
  });

  // v48: on phones each swipe is one beat of the building (assets/steps.js): the headline; each floor as the
  // scan line reads it (worked out from the same geometry the ride uses); the pull back; the settled facts
  if (window.IsaSteps) {
    var hotAt = function (t) {
      var u = cl((t - 30.2) / 42), ride = -(Math.cos(Math.PI * u) - 1) / 2, b = rideBox(ride), Y = G.scanY, s = u;
      var LY = s < .3 ? lp(Y[0], Y[1], soft(s / .3)) : s < .7 ? Y[1] : lp(Y[1], Y[2], soft((s - .7) / .3)), rel = cl((LY - b.y) / b.h), hot = -1;
      for (var k = 0; k < calls.length; k++) { var f0 = 1 - Z[k], f1 = k < 5 ? 1 - Z[k + 1] : 2; if (rel >= f0 && rel < f1) hot = k; }
      return hot;
    };
    window.IsaSteps.add({ sec: sec, stops: function () {
      var out = [yOfT(13.5)];
      // v75: phones, the explorer: one swipe per amenity, then the facts (no pull back: the explorer is the settled view)
      if (G && G.ex) { for (var k = 0; k < FL.length; k++) out.push(yOfT(xT(k))); }
      else if (G && G.rideCall && G.scanY) {
        var cur = -2, t0 = 0;
        for (var t = 30.6; t <= 72.2; t += .1) {
          var h = t < 72.15 ? hotAt(t) : -3;
          if (h !== cur) { if (cur >= 0 && t - t0 > .6) out.push(yOfT((t0 + t) / 2 + .4)); cur = h; t0 = t; }
        }
      }
      // the pull back, then the facts beneath the pinned tower (where the section's last screen shows them whole)
      var y0 = 0, n = sec; while (n) { y0 += n.offsetTop; n = n.offsetParent; }
      if (!(G && G.ex)) out.push(yOfT(86.2));
      out.push(Math.max(yOfT(tl.duration()), y0 + sec.offsetHeight - window.innerHeight));
      // and one more swipe brings the next page up whole (the heritage), so the building hands over cleanly
      out.push(y0 + sec.offsetHeight);
      return out;
    } });
  }
})();
