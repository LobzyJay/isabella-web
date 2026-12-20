/* =========================================================
   THE RELEASE — intro · I The Rise · II The Collection · III Your Path
   No dependencies. All figures come from [data-rl-data].
   ========================================================= */
(function () {
  "use strict";
  var root = document.querySelector("[data-rl]");
  if (!root) return;
  var $ = function (s, el) { return (el || root).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };
  var D = JSON.parse($("[data-rl-data]").textContent);
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var band = function (p, a, b) { var t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var usd = function (n) { return "US$" + Math.round(n).toLocaleString("en-US"); };
  var r1k = function (n) { return Math.round(n / 1000) * 1000; };
  var pct = function (f) { return Math.round(f * 100) + "%"; };
  var rise = D.riseAtGroundbreaking, studio = D.units[0];

  /* ---------- layout measures: site nav + chapter bar ---------- */
  var nav = document.getElementById("nav"), bar = $("[data-rl-actbar]");
  var lastHead = -1;
  function measure() {
    var h = nav ? Math.round(nav.getBoundingClientRect().height) : 0;
    if (h !== lastHead) { root.style.setProperty("--rl-head", h + "px"); lastHead = h; }
  }
  function topOffset() { return (nav ? nav.getBoundingClientRect().height : 0) + bar.getBoundingClientRect().height; }
  function scrollToY(y) { window.scrollTo({ top: Math.max(0, Math.round(y)), behavior: reduced ? "auto" : "smooth" }); }

  /* ---------- I · Your Floor: the Pioneer floors glow; scrolling flies through the façade into the suite ---------- */
  var FLOORS = 55, REL = [15, 20];
  var flyEl = $("[data-rl-rise]"), sticky = $(".rl-fly-sticky"), towerIn = $("[data-rl-towerin]"), towerImg = $("img", towerIn), floorBand = $("[data-rl-band]");
  var shot = {}; $$(".rl-shot").forEach(function (el) { shot[el.getAttribute("data-shot")] = el; });
  var flare = $(".rl-flare"), intro = $("[data-rl-flyintro]"), tag = $("[data-rl-tag]"), inside = $("[data-rl-inside]"), countEl = $(".rl-fly-count");
  var frTrack = $("[data-rl-frtrack]"), ticks = [];
  for (var f = 1; f <= FLOORS; f++) { var t = document.createElement("i"); if (f >= REL[0] && f <= REL[1]) t.className = "is-rel"; frTrack.appendChild(t); ticks.push(t); }
  // where floors 15–20 sit in each render (fractions of the image); positions are indicative
  var BAND = { d: { x0: 0.570, x1: 0.734, y0: 0.473, y1: 0.531, w: 2400, h: 1350 }, m: { x0: 0.38, x1: 0.737, y0: 0.49, y1: 0.545, w: 1080, h: 1920 } };
  function geom() {
    var mob = /-m\.webp/.test(towerImg.currentSrc || "") || window.matchMedia("(max-aspect-ratio: 4/5)").matches;
    var B = mob ? BAND.m : BAND.d, W = sticky.clientWidth, H = sticky.clientHeight;
    var k = Math.max(W / B.w, H / B.h), w = B.w * k, h = B.h * k;
    return { B: B, W: W, H: H, w: w, h: h, left: (W - w) / 2, top: (H - h) / 2, mob: mob, lift: mob ? Math.min(H * 0.12, 110) : 0 };
  }
  var G = null;
  function layoutTower() {
    G = geom();
    towerIn.style.width = G.w + "px"; towerIn.style.height = G.h + "px";
    floorBand.style.left = (G.B.x0 * 100) + "%"; floorBand.style.top = (G.B.y0 * 100) + "%";
    floorBand.style.width = ((G.B.x1 - G.B.x0) * 100) + "%"; floorBand.style.height = ((G.B.y1 - G.B.y0) * 100) + "%";
  }
  var floorOut = $("[data-rl-floor]"), figLabel = $("[data-rl-figlabel]"), figValue = $("[data-rl-figvalue]"), figTag = $("[data-rl-figtag]");
  var card = $("[data-rl-stagecard]"), scWhen = $("[data-rl-scwhen]"), scWhat = $("[data-rl-scwhat]"), scSay = $("[data-rl-scsay]");
  var rail = $("[data-rl-rail]"), railItems = $$("li", rail), moral = $("[data-rl-moral]");

  // the timeline of the pinned scroll: choose (0–.16) · fly (.16–.58) · inside the suite (.6–1)
  var T = { fly: [0.16, 0.42], flare: [0.47, 0.53, 0.59], inside: 0.6, launch: 0.7, ground: 0.76, deliver: 0.88 };
  var STAGE_AT = [0.65, 0.73, 0.82, 0.95];          // where the rail buttons land
  function stageOf(p) { return p < T.launch ? 0 : p < T.ground ? 1 : p < T.deliver ? 2 : 3; }

  var shown = { stage: -1, floors: "", fig: "", value: "" };
  function setStage(s) {
    if (s === shown.stage) return;
    var first = shown.stage < 0; shown.stage = s;
    railItems.forEach(function (li, n) { li.classList.toggle("is-on", n === s); li.classList.toggle("is-past", n < s); });
    rail.style.setProperty("--rail", (s / 4).toFixed(3));
    var st = D.stages[s];
    scWhen.textContent = st.when; scWhat.textContent = st.what; scSay.textContent = st.say;
    if (!first && !reduced) replay(card);
  }
  // restart a short entrance animation; content is always current, never half-faded
  function replay(el) { el.classList.remove("is-new"); void el.offsetWidth; el.classList.add("is-new"); }
  function setFig(label, value, tag) {
    if (label + value + tag === shown.fig) return;
    figLabel.textContent = label;
    if (value !== shown.value) {                     // odometer roll: each character rises into place
      figValue.innerHTML = "";
      value.split("").forEach(function (ch, i) {
        var d = document.createElement("span"); d.className = reduced ? "" : "rl-d"; d.textContent = ch === " " ? "\u00a0" : ch;
        if (!reduced) d.style.animationDelay = (i * 0.035).toFixed(3) + "s";
        figValue.appendChild(d);
      });
      figValue.setAttribute("aria-label", value);
      figValue.classList.toggle("is-long", value.length >= 10);
      shown.value = value;
    }
    if (tag) figTag.textContent = tag;
    figTag.classList.toggle("is-off", !tag);
    shown.fig = label + value + tag;
  }
  function setShot(name, opacity, scale) {
    var el = shot[name]; el.style.opacity = opacity.toFixed(3);
    if (scale != null) el.style.setProperty("--s", scale.toFixed(4));
  }
  function renderRise(p) {
    if (!G) layoutTower();
    // A · the tower, drifting toward floors 15–20
    var z = band(p, T.fly[0], T.fly[1]), s = 1 + 1.9 * z + 1.6 * band(p, T.fly[1], T.flare[1]);
    var bx = (G.B.x0 + G.B.x1) / 2 * G.w, by = (G.B.y0 + G.B.y1) / 2 * G.h;
    var sx = G.left + bx + (G.W * 0.5 - G.left - bx) * z, sy = G.top + by - G.lift + (G.H * 0.5 - G.top - by + G.lift) * z;
    var X = sx - s * bx, Y = sy - s * by;
    towerIn.style.transform = "translate3d(" + X.toFixed(1) + "px," + Y.toFixed(1) + "px,0) scale(" + s.toFixed(4) + ")";
    intro.style.opacity = (1 - band(p, 0.12, 0.2)).toFixed(3);
    intro.style.visibility = p < 0.2 ? "visible" : "hidden";
    var tagA = 1 - band(p, 0.14, 0.22);
    tag.style.opacity = tagA.toFixed(3);
    var above = G.mob || (X + s * G.B.x1 * G.w + 46 + tag.offsetWidth > G.W - 64);
    if (above) tag.style.transform = "translate3d(" + (X + s * (G.B.x0 + G.B.x1) / 2 * G.w - tag.offsetWidth / 2).toFixed(1) + "px," + (Y + s * G.B.y0 * G.h - tag.offsetHeight - 26).toFixed(1) + "px,0)";
    else tag.style.transform = "translate3d(" + (X + s * G.B.x1 * G.w + 46).toFixed(1) + "px," + (Y + s * (G.B.y0 + G.B.y1) / 2 * G.h - 26).toFixed(1) + "px,0)";
    tag.classList.toggle("is-above", above);
    floorBand.style.pointerEvents = p < 0.14 ? "auto" : "none";
    floorBand.style.setProperty("--spot", (1 - band(p, 0.13, 0.3)).toFixed(3));
    // B · cut to the façade close-up, a flare through the glass, then the suite
    // the camera keeps pushing into floors 15–20 and dissolves through the light into the suite
    var tf = band(p, T.flare[0] - 0.02, T.flare[1]);
    shot.tower.style.opacity = (1 - tf).toFixed(3);
    var bl = band(p, T.fly[1], T.flare[1]) * 6 + tf * 6;
    towerImg.style.filter = bl > 0.05 ? "blur(" + bl.toFixed(1) + "px)" : "";
    flare.style.setProperty("--flare", (band(p, T.flare[0], T.flare[1]) * (1 - band(p, T.flare[1], T.flare[2]))).toFixed(3));
    var inL = p >= T.flare[1] ? 1 : 0;
    setShot("living", inL * (1 - band(p, T.deliver - 0.02, T.deliver + 0.03)), 1.32 - 0.32 * band(p, T.flare[1], 0.68) + 0.05 * band(p, 0.68, T.deliver));
    setShot("bath", band(p, T.deliver - 0.02, T.deliver + 0.03), 1.08 - 0.08 * band(p, T.deliver, 1));
    // the floor counter climbs during the flight, then settles on the release floors
    var climb = band(p, T.fly[0], T.flare[0]), n = Math.round(climb * REL[0]);
    countEl.style.opacity = (band(p, 0.17, 0.22) * (1 - band(p, T.flare[0], T.flare[1]))).toFixed(3);
    var label = climb >= 1 ? REL[0] + "–" + REL[1] : (n < 10 ? "0" : "") + n;
    if (label !== shown.floors) { floorOut.textContent = label; shown.floors = label; }
    ticks.forEach(function (t, i) { t.classList.toggle("is-pass", i < n); });
    // C · inside the suite: the value story
    var ia = band(p, T.inside, T.inside + 0.05);
    inside.style.opacity = ia.toFixed(3); inside.style.transform = "translateY(" + ((1 - ia) * 24).toFixed(1) + "px)";
    inside.classList.toggle("is-on", ia > 0.5);
    setStage(stageOf(p));
    moral.classList.toggle("is-on", p >= T.deliver + 0.04);
    if (p < T.ground) setFig(studio.name + " · today", usd(studio.price), usd(D.deposit) + " down payment secures it");
    else if (p < T.deliver) setFig(studio.name + " · at groundbreaking", usd(r1k(studio.price * (1 + rise))), "+" + pct(rise) + " expected at groundbreaking");
    else setFig("ROI on equity upon completion · Q2 2030", D.roiTarget, "Annual rental yield target up to " + pct(D.yieldTarget));
  }

  /* ---------- II · The Collection: a gallery of arched portals, and III · the path: one shared selection ---------- */
  var show = $("[data-rl-collection]"), deck = $("[data-rl-deck]"), amb = $("[data-rl-amb]"), viewsBox = $("[data-rl-views]");
  var index = $("[data-rl-index]"), showCard = $(".rl-gal-card"), galCap = $("[data-rl-galcap]");
  var prevBtn = $("[data-rl-prev]"), nextBtn = $("[data-rl-next]"), galSticky = $(".rl-gal-sticky");
  var chipsBox = $("[data-rl-chips]");
  var arches = [], archIn = [], archImgs = [], ambImgs = [], tabs = [], chips = [], current = -1, view = 0, lockUntil = 0, zc = 5;
  var two = function (x) { return (x < 10 ? "0" : "") + x; };
  var N = D.units.length, maxSqm = Math.max.apply(null, D.units.map(function (u) { return u.sqm; }));
  D.units.forEach(function (u, n) {
    var arch = document.createElement("div"); arch.className = "rl-arch";
    var inner = document.createElement("div"); inner.className = "rl-arch-in";
    var imgs = u.views.map(function (v, k) {
      var im = document.createElement("img"); im.loading = "lazy"; im.src = v.src; im.alt = ""; im.decoding = "async";   /* v131: lazy set BEFORE src (after it, the fetch had already started); the gallery sits far below the hero */
      if (v.pos) im.style.objectPosition = v.pos;
      if (k === 0) im.className = "is-on is-first";
      inner.appendChild(im); return im;
    });
    var frame = document.createElement("span"); frame.className = "rl-arch-frame";
    var hit = document.createElement("button"); hit.type = "button"; hit.className = "rl-arch-hit"; hit.tabIndex = -1; hit.setAttribute("aria-hidden", "true");
    hit.addEventListener("click", function (e) { if (moved) { e.preventDefault(); return; } if (n !== current) goResidence(n); });
    arch.appendChild(inner); arch.appendChild(frame); arch.appendChild(hit); deck.appendChild(arch);
    arches.push(arch); archIn.push(inner); archImgs.push(imgs);
    var ai = document.createElement("img"); ai.loading = "lazy"; ai.src = u.views[0].src; ai.alt = ""; ai.decoding = "async"; amb.appendChild(ai); ambImgs.push(ai);
    var li = document.createElement("li"), t = document.createElement("button");
    t.type = "button"; t.setAttribute("role", "tab"); t.setAttribute("aria-selected", "false");
    t.innerHTML = '<span class="n">' + two(n + 1) + '</span><span class="t">' + (u.short || u.name) + '</span><span class="s">' + u.sqm + ' sqm</span><span class="sz"><i style="--sz:' + (u.sqm / maxSqm * 100).toFixed(1) + '%"></i></span><span class="bar"></span>';
    t.addEventListener("click", function () { goResidence(n); });
    li.appendChild(t); index.appendChild(li); tabs.push(t);
    var c = document.createElement("button");
    c.type = "button"; c.className = "rl-chip"; c.setAttribute("role", "radio"); c.setAttribute("aria-checked", "false"); c.textContent = u.name;
    c.addEventListener("click", function () { select(n, false); });
    chipsBox.appendChild(c); chips.push(c);
  });
  index.addEventListener("keydown", function (e) {
    var k = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!k) return; e.preventDefault();
    var n = clamp(current + k, 0, N - 1); goResidence(n); tabs[n].focus();
  });
  var pick = $("[data-rl-pick]");
  D.units.forEach(function (u, n) { var op = document.createElement("option"); op.value = n; op.textContent = u.name + " · " + usd(u.price); pick.appendChild(op); });
  pick.addEventListener("change", function () { select(+pick.value, false); });
  prevBtn.addEventListener("click", function () { goResidence(Math.max(0, current - 1)); });
  nextBtn.addEventListener("click", function () { goResidence(Math.min(N - 1, current + 1)); });

  // rooms inside the front portal: the new room opens from the threshold like light through a doorway
  function setView(v) {
    var imgs = archImgs[current]; if (v === view || !imgs[v]) return;
    var old = imgs[view]; view = v;
    imgs[v].classList.remove("is-first"); imgs[v].style.zIndex = ++zc; imgs[v].classList.add("is-on");
    setTimeout(function () { if (imgs.indexOf(old) !== view) { old.classList.remove("is-on"); } }, 1200);
    labelViews();
  }
  function buildViews() {
    viewsBox.innerHTML = "";
    D.units[current].views.forEach(function (v, k) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = v.label;
      b.addEventListener("click", function () { setView(k); });
      viewsBox.appendChild(b);
    });
    labelViews();
  }
  function labelViews() {
    $$("button", viewsBox).forEach(function (b, k) { b.setAttribute("aria-pressed", k === view ? "true" : "false"); });
    galCap.textContent = D.units[current].views[view].label;
  }

  // the portals: front one in place, those still to come wait behind in a soft stack,
  // those already seen swing open to the left like doors
  var qBase = 0, dragOff = 0, moved = false;
  function aw() { return deck.clientWidth || 1; }
  function renderGal(q) {
    var W = aw(), mob = W < 300, step = W * (mob ? 0.1 : 0.15);
    arches.forEach(function (el, i) {
      var d = i - q, t, o = 1, dk = 0, fr = 0, z;
      if (d >= 0) {
        var dd = Math.min(d, 3.2);
        t = "translate3d(" + (dd * step).toFixed(1) + "px,0," + (-dd * 170).toFixed(1) + "px) rotateY(" + (-4 * Math.min(dd, 2)).toFixed(2) + "deg)";
        dk = Math.min(0.82, dd * 0.36); o = d > 3.1 ? 0 : 1; z = 100 - Math.round(d * 10);
      } else {
        var a = Math.min(1, -d);
        t = "translate3d(" + (-a * W * 0.12).toFixed(1) + "px,0," + (a * 60).toFixed(1) + "px) rotateY(" + (-a * 82).toFixed(2) + "deg)";
        o = 1 - band(a, 0.8, 0.98); dk = a * 0.6; z = 200;   // a solid door, darkening as it turns away from the light   // a solid door, darkening as it turns away from the light
      }
      fr = clamp(1 - Math.abs(d) * 2.2, 0, 1);
      el.style.transform = t; el.style.opacity = o.toFixed(3); el.style.zIndex = z;
      el.style.visibility = o < 0.01 ? "hidden" : "visible";
      el.style.setProperty("--fr", fr.toFixed(3));
      archIn[i].style.setProperty("--dk", dk.toFixed(3));
      el.classList.toggle("is-front", Math.abs(d) < 0.5);
    });
    viewsBox.style.opacity = clamp(1 - Math.abs(q - Math.round(q)) * 4, 0, 1).toFixed(3);
    tabs.forEach(function (tb, k) { tb.querySelector(".bar").style.setProperty("--f", clamp(1 - Math.abs(q - k), 0, 1).toFixed(3)); });
  }
  // scroll position inside the gallery → a staircase: each residence holds the screen, then the door swings
  function showSpan() { return show.offsetHeight - (window.innerHeight - topOffset()); }
  function showTopY() { return show.getBoundingClientRect().top + window.scrollY - topOffset(); }
  function goResidence(n) {
    var x = n >= N - 1 ? N - 1 : n + 0.1;
    scrollToY(showTopY() + (0.03 + 0.94 * x / (N - 1)) * showSpan());
  }
  function renderShow(p) {
    var x = clamp((p - 0.03) / 0.94, 0, 1) * (N - 1), f = Math.floor(x);
    qBase = f + band(x - f, 0.25, 0.85);
    renderGal(clamp(qBase - dragOff, -0.4, N - 0.6));
    var now = clamp(Math.round(qBase), 0, N - 1);
    if (now !== current && Date.now() > lockUntil) select(now, true);
  }
  // drag or swipe the portals sideways; vertical scrolling stays with the page
  var sx = 0, sy = 0, down = false;
  deck.addEventListener("pointerdown", function (e) { if (e.button) return; down = true; moved = false; sx = e.clientX; sy = e.clientY; });
  window.addEventListener("pointermove", function (e) {
    if (!down) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { moved = true; deck.classList.add("is-drag"); }
    if (moved) { dragOff = clamp(dx / (aw() * 1.2), -1, 1); renderGal(clamp(qBase - dragOff, -0.4, N - 0.6)); }
  });
  function endDrag() {
    if (!down) return; down = false; deck.classList.remove("is-drag");
    if (moved) {
      var dir = dragOff < -0.12 ? 1 : dragOff > 0.12 ? -1 : 0; dragOff = 0;
      if (dir) goResidence(clamp(current + dir, 0, N - 1)); else renderGal(qBase);
      setTimeout(function () { moved = false; }, 50);
    }
  }
  window.addEventListener("pointerup", endDrag); window.addEventListener("pointercancel", endDrag);
  // the front portal leans toward the cursor and catches the light
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    deck.addEventListener("pointermove", function (e) {
      if (down) return;
      var r = deck.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height, el = archIn[current];
      el.style.setProperty("--ty", ((mx - 0.5) * 7).toFixed(2) + "deg"); el.style.setProperty("--tx", ((0.5 - my) * 5).toFixed(2) + "deg");
      el.style.setProperty("--sx", (mx * 100).toFixed(1) + "%"); el.style.setProperty("--sy", (my * 100).toFixed(1) + "%"); el.style.setProperty("--sh", "1");
    });
    deck.addEventListener("pointerleave", function () { archIn.forEach(function (el) { el.style.setProperty("--tx", "0deg"); el.style.setProperty("--ty", "0deg"); el.style.setProperty("--sh", "0"); }); });
  }
  function fill() {
    var u = D.units[current], gb = r1k(u.price * (1 + rise)), dep = u.price * D.depositPct;
    $("[data-rl-dnum]").textContent = two(current + 1) + " / " + two(N);
    $("[data-rl-dkind]").textContent = u.kind;
    $("[data-rl-dname]").textContent = u.name;
    $("[data-rl-dsize]").textContent = u.sqm + " sqm";
    $("[data-rl-dprice]").textContent = usd(u.price);
    $("[data-rl-ddep]").innerHTML = usd(D.deposit) + (dep > D.deposit ? "<small> or " + pct(D.depositPct) + "</small>" : "");
    $("[data-rl-dgb]").textContent = "c. " + usd(gb);
    $("[data-rl-summary]").innerHTML = "Your residence <b>" + u.name + " · " + u.sqm + " sqm · " + usd(u.price) + "</b><br>Down payment <b>" + usd(D.deposit) + (dep > D.deposit ? " or " + pct(D.depositPct) : "") + "</b>";
  }
  function select(n, fromShow) {
    if (n === current) return;
    var first = current < 0;
    if (!first) {   // leave the previous residence on its first room for next time
      var old = archImgs[current], keep = old[0];
      old.forEach(function (im) { if (im !== keep) im.classList.remove("is-on"); });
      keep.classList.add("is-on", "is-first");
    }
    current = n; view = 0;
    tabs.forEach(function (t, j) { t.setAttribute("aria-selected", j === n ? "true" : "false"); t.tabIndex = j === n ? 0 : -1; });
    chips.forEach(function (c, j) { c.setAttribute("aria-checked", j === n ? "true" : "false"); });
    if (pick) pick.value = n;
    ambImgs.forEach(function (im, j) { im.classList.toggle("is-on", j === n); });
    prevBtn.disabled = n === 0; nextBtn.disabled = n === N - 1;
    fill(); buildViews();
    if (!first && !reduced && fromShow) replay(showCard);
    if (chipsBox.scrollWidth > chipsBox.clientWidth) chipsBox.scrollTo({ left: chips[n].offsetLeft - 8, behavior: first || reduced ? "auto" : "smooth" });
  }
  select(0, false);
  renderGal(0);
  // Reserve this residence: carry the choice into the register form
  $("[data-rl-greserve]").addEventListener("click", function () {
    var sel = document.getElementById("rfInterest");
    if (sel) { sel.value = D.units[current].id; sel.dispatchEvent(new Event("change", { bubbles: true })); }
  });

  // jewel buttons: the gold flood is sized to each button, and buttons lean gently toward the cursor
  var jewels = $$(".rl-btn", root);
  function sizeJewels() { jewels.forEach(function (bt) { var o = $(".rl-btn-orb", bt); if (o && o.offsetWidth) bt.style.setProperty("--flood", (2.3 * bt.offsetWidth / o.offsetWidth).toFixed(2)); }); }
  sizeJewels();
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    jewels.forEach(function (bt) {
      bt.addEventListener("pointermove", function (e) {
        var r = bt.getBoundingClientRect();
        bt.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + "px");
        bt.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px");
      });
      bt.addEventListener("pointerleave", function () { bt.style.setProperty("--mx", "0px"); bt.style.setProperty("--my", "0px"); });
    });
  }

  /* ---------- III · Why invest now: the Measure ----------
     A brass dial. Scrolling (or dragging the needle, or tapping a mark) carries the needle through
     the brochure's six reasons; at the seventh mark it completes its turn and points to "Now". */
  var why = $("[data-rl-why]"), whySticky = $(".rl-why-sticky"), dial = $("[data-rl-dial]"), dsvg = $("[data-rl-dialsvg]"), marksBox = $("[data-rl-marks]");
  var wSteps = $$(".rl-why-step", why), WN = wSteps.length, wNum = $("[data-rl-wnum]"), wOf = $("[data-rl-wof]");
  var wCur = -1, wQ = 0, wDragAng = null, marks = [];
  var NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); (parent || dsvg).appendChild(e); return e; }
  function pol(r, deg) { var a = (deg - 90) * Math.PI / 180; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; }
  function angOf(i) { return (i + 1) * 360 / WN; }
  // ---- the watch: case, fluted bezel, guilloché sunburst dial, applied indices, dauphine hand, small seconds
  var ROMAN = ["01", "02", "03", "04", "05", "06"];   // station numbers on the dial (plain figures, no Latin numerals)
  var defs = svgEl("defs", {});
  function grad(id, type, at, stops) { var g = svgEl(type, Object.assign({ id: id }, at), defs); stops.forEach(function (st) { svgEl("stop", { offset: st[0], "stop-color": st[1], "stop-opacity": st[2] == null ? 1 : st[2] }, g); }); return g; }
  grad("wGold", "linearGradient", { x1: "0", y1: "0", x2: "1", y2: "1" }, [["0", "#fbeac2"], [".28", "#d9b574"], [".5", "#8f6a32"], [".72", "#e8c98c"], ["1", "#a07a3d"]]);
  grad("wGoldL", "linearGradient", { x1: "0", y1: "0", x2: "1", y2: "0" }, [["0", "#fff4d6"], ["1", "#d8b46f"]]);
  grad("wGoldD", "linearGradient", { x1: "0", y1: "0", x2: "1", y2: "0" }, [["0", "#a98142"], ["1", "#6f4f22"]]);
  grad("wDial", "radialGradient", { cx: ".5", cy: ".46", r: ".6" }, [["0", "#33261b"], [".55", "#1b140f"], ["1", "#0b0806"]]);
  grad("wSun", "linearGradient", { x1: "0", y1: "0", x2: "1", y2: "1" }, [["0", "#fff0cc", 0], [".42", "#fff0cc", 0], [".5", "#fff0cc", .16], [".58", "#fff0cc", 0], ["1", "#fff0cc", 0]]);
  grad("wSub", "radialGradient", { cx: ".5", cy: ".5", r: ".5" }, [["0", "#0d0907"], ["1", "#241a12"]]);
  // case and fluted bezel
  svgEl("circle", { cx: 200, cy: 200, r: 199, fill: "url(#wGold)", "class": "w-case" });
  var flute = svgEl("g", { "class": "w-flute" });
  for (var fi = 0; fi < 144; fi++) { var f1 = pol(189, fi * 2.5), f2 = pol(198, fi * 2.5); svgEl("line", { x1: f1[0].toFixed(2), y1: f1[1].toFixed(2), x2: f2[0].toFixed(2), y2: f2[1].toFixed(2) }, flute); }
  svgEl("circle", { cx: 200, cy: 200, r: 188.5, "class": "w-bezel-in" });
  // rehaut with the minute track
  svgEl("circle", { cx: 200, cy: 200, r: 182, "class": "w-rehaut" });
  var tg = svgEl("g", { "class": "d-ticks" });
  for (var ti = 0; ti < 120; ti++) {
    var lg = ti % 5 === 0, p1 = pol(lg ? 177 : 180, ti * 3), p2 = pol(186, ti * 3);
    svgEl("line", { x1: p1[0].toFixed(2), y1: p1[1].toFixed(2), x2: p2[0].toFixed(2), y2: p2[1].toFixed(2), "class": lg ? "t l" : "t", style: "--d:" + (ti * 0.006).toFixed(3) + "s" }, tg);
  }
  // dial: radial body, sunburst guilloché, a band of light
  svgEl("circle", { cx: 200, cy: 200, r: 176, fill: "url(#wDial)" });
  var sun = svgEl("g", { "class": "w-sun" });
  for (var ui = 0; ui < 180; ui++) { var u1 = pol(16, ui * 2), u2 = pol(175, ui * 2); svgEl("line", { x1: u1[0].toFixed(2), y1: u1[1].toFixed(2), x2: u2[0].toFixed(2), y2: u2[1].toFixed(2) }, sun); }
  svgEl("circle", { cx: 200, cy: 200, r: 176, fill: "url(#wSun)", "class": "w-sheen" });
  // the gilded track the hand leaves behind
  svgEl("circle", { cx: 200, cy: 200, r: 168, "class": "d-track" });
  var dArc = svgEl("circle", { cx: 200, cy: 200, r: 168, "class": "d-arc", pathLength: 360, transform: "rotate(-90 200 200)" });
  // printed signature and place
  var crest = svgEl("image", { href: "assets/opt/isabella-logo-white.webp", x: 182, y: 86, width: 36, height: 36, "class": "w-crest" });
  var sig = svgEl("text", { x: 200, y: 134, "class": "w-sig" }); sig.textContent = "ISABELLA";
  var plc = svgEl("text", { x: 200, y: 330, "class": "w-place" }); plc.textContent = "EKO ATLANTIC · LAGOS";
  // applied indices: faceted gold batons; a double baton at twelve for "Now"
  for (var si = 0; si < WN; si++) {
    var ang = angOf(si), g = svgEl("g", { transform: "rotate(" + ang + " 200 200)", "class": "w-index" + (si === WN - 1 ? " is-now" : "") });
    var xs = si === WN - 1 ? [-6, 6] : [0];
    xs.forEach(function (dx) {
      svgEl("polygon", { points: (200 + dx - 3.4) + ",30 " + (200 + dx) + ",30 " + (200 + dx) + ",58 " + (200 + dx - 3.4) + ",58", fill: "url(#wGoldL)" }, g);
      svgEl("polygon", { points: (200 + dx) + ",30 " + (200 + dx + 3.4) + ",30 " + (200 + dx + 3.4) + ",58 " + (200 + dx) + ",58", fill: "url(#wGoldD)" }, g);
    });
  }
  // small seconds at six: it never stops, so the dial is always alive
  svgEl("circle", { cx: 200, cy: 276, r: 30, fill: "url(#wSub)", "class": "w-sub" });
  var stg = svgEl("g", { "class": "w-subticks" });
  for (var ki = 0; ki < 60; ki++) { var kk = ki % 5 === 0, a1 = (ki * 6 - 90) * Math.PI / 180, r1 = kk ? 22 : 25; svgEl("line", { x1: (200 + r1 * Math.cos(a1)).toFixed(2), y1: (276 + r1 * Math.sin(a1)).toFixed(2), x2: (200 + 28 * Math.cos(a1)).toFixed(2), y2: (276 + 28 * Math.sin(a1)).toFixed(2), "class": kk ? "l" : "" }, stg); }
  var sec = svgEl("g", { "class": "w-sec" });
  svgEl("line", { x1: 200, y1: 284, x2: 200, y2: 250, "class": "w-sec-hand" }, sec);
  svgEl("circle", { cx: 200, cy: 276, r: 2.4, "class": "w-sec-hub" });
  // the dauphine hand: two facets, light and shade, with a counterweight
  var needle = svgEl("g", { "class": "d-needle" });
  svgEl("polygon", { points: "200,40 193.5,184 200,226", fill: "url(#wGoldL)", "class": "n-l" }, needle);
  svgEl("polygon", { points: "200,40 206.5,184 200,226", fill: "url(#wGoldD)", "class": "n-r" }, needle);
  svgEl("circle", { cx: 200, cy: 238, r: 7.5, "class": "n-tail" }, needle);
  svgEl("circle", { cx: 200, cy: 200, r: 11, fill: "url(#wGold)", "class": "n-hub" });
  svgEl("circle", { cx: 200, cy: 200, r: 3.4, "class": "n-pin" });
  wSteps.forEach(function (st, i) {
    var b = document.createElement("button"), a = angOf(i) * Math.PI / 180, R = i === WN - 1 ? 44.5 : 29.5;
    b.type = "button"; b.setAttribute("role", "tab"); b.className = "rl-why-mark" + (i === WN - 1 ? " is-now" : "");
    b.style.left = (50 + R * Math.sin(a)).toFixed(2) + "%"; b.style.top = (50 - R * Math.cos(a)).toFixed(2) + "%";
    b.innerHTML = i === WN - 1 ? "<span>Now</span>" : "<span>" + ROMAN[i] + "</span>";
    b.setAttribute("aria-label", i === WN - 1 ? "Now" : (i + 1) + ": " + $("h4", st).textContent);
    b.addEventListener("click", function () { goStation(i); });
    marksBox.appendChild(b); marks.push(b);
  });
  marksBox.addEventListener("keydown", function (e) {
    var k = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!k) return; e.preventDefault(); var n = clamp(wCur + k, 0, WN - 1); goStation(n); marks[n].focus();
  });
  function whySpan() { return why.offsetHeight - (window.innerHeight - topOffset()); }
  function whyTopY() { return why.getBoundingClientRect().top + window.scrollY - topOffset(); }
  var WEND = 0.80;   // the needle reaches "Now" at 80% of the chapter; the last 20% holds the hour, so the residence and its price can be read at rest
  function goStation(n) { var x = n >= WN - 1 ? WN - 1 : n + 0.1; scrollToY(whyTopY() + (0.03 + (WEND - 0.03) * x / (WN - 1)) * whySpan()); }
  function setNeedle(deg) {
    needle.setAttribute("transform", "rotate(" + deg.toFixed(2) + " 200 200)");
    whySticky.style.setProperty("--ga", deg.toFixed(1) + "deg");
    dArc.style.strokeDasharray = Math.max(0, deg).toFixed(2) + " 360";
  }
  function setStation(n) {
    if (n === wCur) return; wCur = n;
    wSteps.forEach(function (st, i) { st.classList.toggle("is-on", i === n); st.setAttribute("aria-hidden", i === n ? "false" : "true"); });
    marks.forEach(function (m, i) { m.setAttribute("aria-selected", i === n ? "true" : "false"); m.tabIndex = i === n ? 0 : -1; m.classList.toggle("is-past", i < n); });
    var now = n === WN - 1;
    wNum.textContent = now ? "Now" : ROMAN[n]; replay(wNum.parentNode);
    why.style.setProperty("--wn", n);
    dial.classList.toggle("is-now", now); why.classList.toggle("is-now", now);
  }
  function renderWhy(p) {
    var x = clamp((p - 0.03) / (WEND - 0.03), 0, 1) * (WN - 1), f = Math.floor(x);
    wQ = f + band(x - f, 0.3, 0.8);
    if (wDragAng == null) setNeedle((wQ + 1) * 360 / WN);
    setStation(clamp(Math.round(wQ), 0, WN - 1));
  }
  // drag the needle: it follows the finger, then settles on the nearest mark
  function dialAngle(e) { var r = dial.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); var a = Math.atan2(dx, -dy) * 180 / Math.PI; return a < 0 ? a + 360 : a; }
  var wDown = false, wPend = null;
  // mouse: grab and turn at once. Touch: the page keeps every vertical swipe; the dial only
  // engages when the finger clearly moves sideways (a turning gesture), so it never traps a scroll.
  function wStart(e) { wDown = true; wDragAng = dialAngle(e); setNeedle(wDragAng); dial.classList.add("is-drag"); try { dial.setPointerCapture(e.pointerId); } catch (x) {} }
  dial.addEventListener("pointerdown", function (e) {
    if (e.button || e.target.closest(".rl-why-mark, .rl-why-crown")) return;
    if (e.pointerType === "mouse") wStart(e); else wPend = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  dial.addEventListener("pointermove", function (e) {
    if (wPend && !wDown) {
      var dx = e.clientX - wPend.x, dy = e.clientY - wPend.y;
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.2) { wPend = null; wStart(e); }
      else if (Math.abs(dy) > 12) wPend = null;
      return;
    }
    if (!wDown) return; wDragAng = dialAngle(e); if (wDragAng < 8) wDragAng = 360; setNeedle(wDragAng);
  });
  function wUp() {
    wPend = null;
    if (!wDown) return; wDown = false; dial.classList.remove("is-drag");
    var n = clamp(Math.round(wDragAng / (360 / WN)) - 1, 0, WN - 1); wDragAng = null; goStation(n);
  }
  function wCancel() {   // the browser took the gesture for scrolling: put the needle back, move nothing
    wPend = null;
    if (!wDown) return; wDown = false; dial.classList.remove("is-drag"); wDragAng = null; setNeedle((wQ + 1) * 360 / WN);
  }
  dial.addEventListener("pointerup", wUp); dial.addEventListener("pointercancel", wCancel);
  $("[data-rl-crown]").addEventListener("click", function () { var c = this; c.classList.remove("is-wind"); void c.offsetWidth; c.classList.add("is-wind"); goStation(wCur >= WN - 1 ? 0 : wCur + 1); });
  var wcase = $("[data-rl-case]");
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    dial.addEventListener("pointermove", function (e) {
      if (wDown) return; var r = dial.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width - 0.5, my = (e.clientY - r.top) / r.height - 0.5;
      wcase.style.setProperty("--rx", (-my * 8).toFixed(2) + "deg"); wcase.style.setProperty("--ry", (mx * 8).toFixed(2) + "deg");
      wcase.style.setProperty("--lx", (50 + mx * 60).toFixed(1) + "%"); wcase.style.setProperty("--ly", (30 + my * 60).toFixed(1) + "%");
    });
    dial.addEventListener("pointerleave", function () { wcase.style.setProperty("--rx", "0deg"); wcase.style.setProperty("--ry", "0deg"); wcase.style.setProperty("--lx", "34%"); wcase.style.setProperty("--ly", "24%"); });
  }
  $("[data-rl-wyield]").textContent = "Up to " + pct(D.yieldTarget);
  $("[data-rl-wrise]").textContent = "+" + pct(D.riseAtGroundbreaking);
  setStation(0); setNeedle(360 / WN);

  /* ---------- reveals: start just before an element enters, so nothing is ever blank on screen ---------- */
  var reveals = $$(".rl-rv");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px 8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add("is-in"); });

  /* ---------- navigation ---------- */
  var riseEl = $("[data-rl-rise]"), acts = [riseEl, $("[data-rl-collection]"), $("[data-rl-why]")];
  var actBtns = $$("[data-act]", bar), fill2 = $("[data-rl-actfill]");
  function riseSpan() { return riseEl.offsetHeight - (window.innerHeight - topOffset()); }
  function riseTopY() { return riseEl.getBoundingClientRect().top + window.scrollY - topOffset(); }
  function goRise(p) { scrollToY(riseTopY() + p * riseSpan()); }
  function goAct(n) {
    if (n === 0) return goRise(0.1);
    if (n === 1) return goResidence(0);
    goStation(0);
  }
  actBtns.forEach(function (b) { b.addEventListener("click", function () { goAct(+b.getAttribute("data-act")); }); });
  $("[data-rl-enter]").addEventListener("click", function () { goRise(STAGE_AT[0]); });
  floorBand.addEventListener("click", function () { goRise(STAGE_AT[0]); });
  $$("button", rail).forEach(function (b) { b.addEventListener("click", function () { goRise(STAGE_AT[+b.getAttribute("data-stage")]); }); });
  // keep the chosen residence while the page travels down to Your Path
  $("[data-rl-toplan]").addEventListener("click", function () { lockUntil = Date.now() + 3000; goAct(2); });
  // Reserve a Unit carries the chosen residence into the register form
  $("[data-rl-reserve]").addEventListener("click", function () {
    var sel = document.getElementById("rfInterest");
    if (sel) { sel.value = D.units[current].id; sel.dispatchEvent(new Event("change", { bubbles: true })); }
  });

  /* ---------- cinematic intro: framed window opens to full screen, then the title rises ---------- */
  var cine = $("[data-rl-cine]"), cineMedia = $("[data-rl-cinemedia]"), cineSticky = $(".rl-cine-sticky");
  function renderCine() {
    var r = cine.getBoundingClientRect(), span = r.height - window.innerHeight;
    var p = span > 0 ? clamp(-r.top / span, 0, 1) : 1;
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    var open = reduced ? 1 : band(p, 0, 0.55);
    cineMedia.style.setProperty("--ci", (1 - open).toFixed(4));
    cineSticky.style.setProperty("--cs", band(p, 0.22, 0.58).toFixed(4));
    // reveal the words once the window is nearly open; take them away again if the visitor scrolls back
    if (reduced || p > 0.42) cine.classList.add("is-in");
    else if (p < 0.34) cine.classList.remove("is-in");
  }

  /* ---------- chapter transitions ----------
     t runs 0 → 1 over the stretch of scroll where one chapter hands over to the next:
     from the moment the outgoing chapter starts to leave until the incoming one is pinned. */
  var blink = $("[data-rl-blink]"), veil = $("[data-rl-veil]"), vShape = $(".rl-veil-shape", veil), vA = $(".rl-veil-a", veil), vB = $(".rl-veil-b", veil);
  var vNum = $("[data-rl-vnum]"), vName = $("[data-rl-vname]"), vMode = "";
  function handover(outBottom, inTop, H, top) { var e = H - outBottom, r = inTop - top; return e <= 0 ? 0 : r <= 0 ? 1 : e / (e + r); }
  function setSrc(img, src, pos) { if (src && img.getAttribute("src") !== src) img.setAttribute("src", src); img.style.objectPosition = pos || ""; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function shapeTo(x, y, w, h, k) {
    var rx = k * w / 2, ry = k * 0.46 * h, rb = k * 4;
    vShape.style.left = x.toFixed(1) + "px"; vShape.style.top = y.toFixed(1) + "px";
    vShape.style.width = w.toFixed(1) + "px"; vShape.style.height = h.toFixed(1) + "px";
    vShape.style.borderRadius = rx.toFixed(1) + "px " + rx.toFixed(1) + "px " + rb.toFixed(1) + "px " + rb.toFixed(1) + "px / " + ry.toFixed(1) + "px " + ry.toFixed(1) + "px " + rb.toFixed(1) + "px " + rb.toFixed(1) + "px";
  }
  function shapeR(x, y, w, h, tx, ty, bx, by) {
    vShape.style.left = x.toFixed(1) + "px"; vShape.style.top = y.toFixed(1) + "px"; vShape.style.width = w.toFixed(1) + "px"; vShape.style.height = h.toFixed(1) + "px";
    vShape.style.borderRadius = tx.toFixed(1) + "px " + tx.toFixed(1) + "px " + bx.toFixed(1) + "px " + bx.toFixed(1) + "px / " + ty.toFixed(1) + "px " + ty.toFixed(1) + "px " + by.toFixed(1) + "px " + by.toFixed(1) + "px";
  }
  function archRect(top) {   // where the front arch sits once the Collection is pinned
    var d = deck.getBoundingClientRect(), st = galSticky.getBoundingClientRect();
    return { x: d.left, y: d.top - st.top, w: d.width, h: d.height };
  }
  var seal = $("[data-rl-seal]"), sealWatch = $("[data-rl-sealwatch]"), house = document.getElementById("house"), sealOn = false;
  if (seal) document.body.appendChild(seal);   // out of the release section, whose clipping would cut a fixed layer short
  var sDisc = $(".rl-seal-disc", seal), sTitle = $(".rl-seal-title", seal), sIris = $(".rl-seal-iris", seal), sMask = $(".rl-seal-masked", seal);
  function renderSeal(H, W) {
    // v33: the Collection and "Why invest now?" now live in their own scene (#collection); with these retired
    // (display:none, zero height) the hand-off from the watch to the House has nothing to start from
    if (!house || !why.offsetHeight) { if (sealOn) { seal.classList.remove("is-on"); sealOn = false; } root.classList.remove("is-sealing"); return; }
    var navH = nav ? nav.getBoundingClientRect().height : 0, wb = why.getBoundingClientRect().bottom;
    var t = handover(wb, house.getBoundingClientRect().top, H, navH);
    root.classList.toggle("is-sealing", t > 0.3 && t < 1);
    if (!(t > 0 && t < 1)) { if (sealOn) { seal.classList.remove("is-on"); sealOn = false; } return; }
    seal.style.setProperty("--rl-head", navH + "px");
    if (!sealOn) {   // take a fresh impression of the watch exactly as it stands
      sealOn = true; seal.classList.add("is-on"); sealWatch.innerHTML = "";
      var c = $("[data-rl-case]").cloneNode(true); c.removeAttribute("data-rl-case"); $$("[data-rl-wnum]", c).forEach(function (e) { e.removeAttribute("data-rl-wnum"); });
      sealWatch.appendChild(c);
    }
    var Hv = H - navH, dr = dial.getBoundingClientRect(), slide = H - wb;
    var x0 = dr.left, y0 = dr.top + slide - navH, s0 = dr.width, S = Math.min(210, W * 0.42), cx = W / 2, cy = Hv * 0.44;
    var m = band(t, 0.04, 0.42), sz = lerp(s0, S, m);
    sealWatch.style.left = lerp(x0, cx - S / 2, m).toFixed(1) + "px"; sealWatch.style.top = lerp(y0, cy - S / 2, m).toFixed(1) + "px";
    sealWatch.style.width = sealWatch.style.height = sz.toFixed(1) + "px"; sealWatch.style.setProperty("--dial", sz.toFixed(1) + "px");
    sealWatch.style.transform = "rotate(" + (-28 * m).toFixed(2) + "deg)";
    sealWatch.style.opacity = (1 - band(t, 0.34, 0.47)).toFixed(3);
    seal.style.opacity = band(t, 0, 0.06).toFixed(3);
    seal.style.setProperty("--b2", band(t, 0.22, 0.6).toFixed(3));
    var ds = 0.82 + 0.18 * band(t, 0.34, 0.5) + 0.9 * band(t, 0.66, 0.95);
    sDisc.style.width = sDisc.style.height = S.toFixed(1) + "px"; sDisc.style.left = (cx - S / 2).toFixed(1) + "px"; sDisc.style.top = (cy - S / 2).toFixed(1) + "px";
    sDisc.style.opacity = (band(t, 0.34, 0.47) * (1 - band(t, 0.76, 0.92))).toFixed(3); sDisc.style.transform = "scale(" + ds.toFixed(3) + ")";
    sTitle.style.top = (cy + S / 2 + 26).toFixed(1) + "px";
    sTitle.style.opacity = (band(t, 0.44, 0.56) * (1 - band(t, 0.66, 0.76))).toFixed(3);
    // the iris: the seal opens from its centre and the Developer is already waiting inside
    var Rend = Math.sqrt(Math.max(cx, W - cx) * Math.max(cx, W - cx) + Math.max(cy, Hv - cy) * Math.max(cy, Hv - cy)) + 40;
    var ir = Math.pow(band(t, 0.6, 1), 1.3) * Rend;
    seal.style.setProperty("--ir", ir.toFixed(1) + "px"); seal.style.setProperty("--cx", cx.toFixed(1) + "px"); seal.style.setProperty("--cy", cy.toFixed(1) + "px");
    sIris.style.opacity = (band(t, 0.6, 0.66) * (1 - band(t, 0.92, 1))).toFixed(3);
  }
  function renderTransitions() {
    if (reduced) { show.classList.add("is-arrived"); why.classList.add("is-arrived"); return; }
    var H = window.innerHeight, top = topOffset(), W = document.documentElement.clientWidth, Hv = H - top;
    renderSeal(H, W);
    // 1 · the blink, from the opening into Your Floor: the lids close while the page travels,
    //     stay shut while the chapter is named, and open only once the tower is pinned in place
    var rr = riseEl.getBoundingClientRect(), rspan = rr.height - (H - top);
    var t1 = handover(cine.getBoundingClientRect().bottom, rr.top, H, top), rp = t1 < 1 ? 0 : clamp((top - rr.top) / rspan, 0, 1);
    var opn = band(rp, 0.0, 0.085);            // the lids part slowly over the first stretch of the pinned tower
    if (t1 > 0 && opn < 1) {
      blink.classList.add("is-on");
      blink.style.setProperty("--lid", (band(t1, 0.15, 0.72) * (1 - opn)).toFixed(4));
      blink.style.setProperty("--ln", (band(t1, 0.4, 0.72) * (1 - band(rp, 0.03, 0.085))).toFixed(3));
      blink.style.setProperty("--lo", (band(t1, 0.38, 0.5) * (1 - band(rp, 0.02, 0.07))).toFixed(3));
      blink.style.setProperty("--to", (band(t1, 0.6, 0.82) * (1 - band(rp, 0.0, 0.03))).toFixed(3));
    } else blink.classList.remove("is-on");
    // 2 · the portal, from Your Floor into the Collection (v33: not while the Collection is retired here)
    if (!show.offsetHeight || !why.offsetHeight) { veil.classList.remove("is-on"); vMode = ""; return; }
    var gr = show.getBoundingClientRect();
    var t2 = handover(rr.bottom, gr.top, H, top), gp = t2 < 1 ? 0 : clamp((top - gr.top) / (gr.height - (H - top)), 0, 1);
    // 3 · and back out, from the Collection into Your Path
    var jr = why.getBoundingClientRect(), t3 = handover(gr.bottom, jr.top, H, top), jp = t3 < 1 ? 0 : clamp((top - jr.top) / (jr.height - (H - top)), 0, 1);
    show.classList.toggle("is-arrived", t2 >= 1 || (t2 > 0.9 && show.classList.contains("is-arrived")));
    why.classList.toggle("is-arrived", t3 >= 1 || (t3 > 0.9 && why.classList.contains("is-arrived")));
    var A = archRect(top), m, k, op;
    var fade2 = band(gp, 0.002, 0.014), fade3 = band(jp, 0.002, 0.02);
    if (t2 > 0 && fade2 < 1) {
      if (vMode !== "in") {
        vMode = "in"; veil.classList.remove("is-why");
        var bath = $("img", shot.bath), v0 = D.units[0].views[0];
        setSrc(vA, bath.currentSrc || bath.src); setSrc(vB, archImgs[0][0].src, v0.pos);
        vNum.textContent = "Chapter 02"; vName.innerHTML = "The <em>Collection</em>";
      }
      m = band(t2, 0.1, 0.9); k = m; op = band(t2, 0, 0.06) * (1 - fade2);
      shapeTo(lerp(0, A.x, m), lerp(0, A.y, m), lerp(W, A.w, m), lerp(Hv, A.h, m), k);
      veil.style.opacity = op.toFixed(3);
      veil.style.setProperty("--xb", band(t2, 0.4, 0.78).toFixed(3)); veil.style.setProperty("--xa", "1");
      veil.style.setProperty("--fr", band(t2, 0.7, 0.95).toFixed(3));
      veil.style.setProperty("--to", (band(t2, 0.22, 0.42) * (1 - band(t2, 0.8, 0.94))).toFixed(3));
      veil.classList.add("is-on");
    } else if (t3 > 0.015 && fade3 < 1) {
      // the arch flies to the dial and rounds into its rim
      if (vMode !== "out") {
        vMode = "out"; veil.classList.add("is-why");
        var n = clamp(Math.round(qBase), 0, N - 1), u = D.units[n], vi = n === current ? view : 0;
        setSrc(vA, archImgs[n][vi].src, u.views[vi].pos);
        vNum.textContent = "Chapter 03"; vName.innerHTML = "Why invest <em>now?</em>";
      }
      var dr = dial.getBoundingClientRect(), wst = whySticky.getBoundingClientRect(), Dx = dr.left, Dy = dr.top - wst.top, Dw = dr.width;
      m = band(t3, 0.08, 0.9); op = band(t3, 0, 0.06) * (1 - fade3);
      var w3 = lerp(A.w, Dw, m), h3 = lerp(A.h, Dw, m);
      shapeR(lerp(A.x, Dx, m), lerp(A.y, Dy, m), w3, h3, w3 / 2, lerp(0.46 * h3, h3 / 2, m), lerp(4, w3 / 2, m), lerp(4, h3 / 2, m));
      veil.style.opacity = op.toFixed(3);
      veil.style.setProperty("--xa", (1 - band(t3, 0.35, 0.8)).toFixed(3));
      veil.style.setProperty("--fr", band(t3, 0.4, 0.85).toFixed(3));
      veil.style.setProperty("--to", (band(t3, 0.25, 0.45) * (1 - band(t3, 0.8, 0.94))).toFixed(3));
      veil.classList.add("is-on");
    } else { veil.classList.remove("is-on"); vMode = ""; }
  }

  /* ---------- scroll loop ---------- */
  var ticking = false, lastAct = -1;
  function frame() {
    ticking = false; measure();
    var top = topOffset(), r = riseEl.getBoundingClientRect(), span = r.height - (window.innerHeight - top);
    renderRise(span > 0 ? clamp((top - r.top) / span, 0, 1) : 0);
    renderCine();
    var sr = show.getBoundingClientRect(), ss = sr.height - (window.innerHeight - top);
    if (sr.bottom > 0 && sr.top < window.innerHeight) renderShow(ss > 0 ? clamp((top - sr.top) / ss, 0, 1) : 0);
    var wr = why.getBoundingClientRect(), ws = wr.height - (window.innerHeight - top);
    if (wr.bottom > 0 && wr.top < window.innerHeight) renderWhy(ws > 0 ? clamp((top - wr.top) / ws, 0, 1) : 0);
    // which chapter is in view (the one crossing 40% of the screen)
    var mark = window.innerHeight * 0.4, act = 0;
    acts.forEach(function (el, n) { if (el.getBoundingClientRect().top - mark <= 0) act = n; });
    if (act !== lastAct) { actBtns.forEach(function (b, n) { b.classList.toggle("is-on", n === act); b.setAttribute("aria-current", n === act ? "step" : "false"); }); lastAct = act; }
    renderTransitions();
    var s = root.getBoundingClientRect(), total = s.height - window.innerHeight;
    fill2.style.transform = "scaleX(" + clamp(-s.top / Math.max(1, total), 0, 1).toFixed(4) + ")";
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { measure(); layoutTower(); sizeJewels(); onScroll(); });
  towerImg.addEventListener("load", function () { layoutTower(); onScroll(); });
  measure(); frame();
  setTimeout(function () { measure(); frame(); }, 600);   // after webfonts and the nav settle
})();
