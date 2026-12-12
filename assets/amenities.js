/* ==========================================================================
   SCENE 01A (v33) — AMENITIES: "Everything is Isabella."
   One GSAP timeline scrubbed by the page scroll while the scene is pinned.
   The designer's choreography is kept to the percent: with p = 0…100 across
   the eight rooms (their own keyframes: asi, ast, ask, asbar, asmore):
     room i ≥ 1   image wipes up from below  p = 12.5i − 6.88 → 12.5i + 1.88   (scale 1.18 → 1.06)
                  then pushes in             → 12.5i + 15                       (scale 1.06 → 1.12)
                  words rise in              p = 12.5i + .62 → 12.5i + 3.12, hold to 12.5i + 8.75,
                  leave upward by            12.5i + 11
     index        room i is gold from 12.5i − 1 to 12.5i + 11.5; the gold bar fills 0 → 100%
     finale       p = 95 → 99: "And also inside Isabella"
   Before p = 0 sits the hand-off (units 0–14): the scene picks up the hero's last
   frame (the crown) and the aquarium rises over it like water, behind a gold
   waterline, while "Amenities · Everything is Isabella." writes itself in.
   After p = 100 the scene settles into ink for Florence.
   Reduced motion or no GSAP: the rooms as a still gallery (.is-static).
   ========================================================================== */
(function () {
  "use strict";
  var sec = document.querySelector("[data-am]");
  if (!sec) return;
  var $ = function (s) { return sec.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(sec.querySelectorAll(s)); };
  var imgs = $$("[data-am-img]"), txts = $$("[data-am-txt]"), ticks = $$("[data-am-go]");
  var N = imgs.length, NUM = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !window.gsap || !window.ScrollTrigger) {
    sec.classList.add("is-static");
    imgs.forEach(function (pic, i) { if (txts[i]) txts[i].insertBefore(pic, txts[i].firstChild); });   // each room with its own picture
    return;
  }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);

  // the hand-off happens only when this scene directly follows the hero
  var prev = sec.previousElementSibling; while (prev && prev.tagName === "SCRIPT") prev = prev.previousElementSibling;
  // the hand-off is live: the hero holds its last frame (the crown, its line and buttons) for one screen while this scene
  // lies over it, transparent, and the aquarium rises over the real thing. No copy of the frame is needed.
  var hero = prev && prev.id === "hero" ? document.querySelector("[data-hx-canvas]") : null;
  // v37.7: the journey film hands over the same way: it holds its frame for one screen and the aquarium rises over it
  if (!hero && prev && prev.id === "journey") hero = prev.querySelector(".jr-3d");
  if (hero) document.documentElement.classList.add("has-am", "has-handoff");
  var LIVE = !!hero;

  var sticky = $(".am-sticky"), cover = $("[data-am-cover]"), wrap = $("[data-am-imgs]"), edge = $("[data-am-edge]");
  var shade = $(".am-shade"), veil = $("[data-am-veil]"), ink = $("[data-am-ink]"), head = $("[data-am-head]"), closeBtn = $("[data-am-close]");
  var index = $("[data-am-index]"), bar = $("[data-am-bar]"), count = $("[data-am-count]"), more = $("[data-am-more]"), scrollCue = $("[data-am-scroll]");
  var chips = $$(".am-chip");
  chips.forEach(function (c) { var g = document.createElement("i"); g.className = "am-glint"; g.setAttribute("aria-hidden", "true"); c.insertBefore(g, c.firstChild); });

  /* ---------- words: titles and the heading rise word by word ---------- */
  function words(el) {
    var out = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "am-w"; var s = document.createElement("span"); s.textContent = part; w.appendChild(s); frag.appendChild(w); out.push(s);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) {
          var w = document.createElement("span"); w.className = "am-w"; node.replaceChild(w, c); var s = document.createElement("span"); s.appendChild(c); w.appendChild(s); out.push(s);
        }
      });
    })(el);
    return out;
  }
  var headWords = words($(".am-h"));
  var titleWords = txts.map(function (t) { return words(t.querySelector(".am-t")); });

  /* ---------- the copy of the hero's last frame (canvas + its shade), for the hand-off ---------- */
  var portraitMQ = window.matchMedia("(max-aspect-ratio: 17/20)"), crownImg = null;
  function crown() {
    if (!window.HX || !HX.crown) return null;
    var url = HX.crown();
    if (!crownImg || crownImg._u !== url) { crownImg = new Image(); crownImg._u = url; crownImg.src = url; }
    return crownImg.complete && crownImg.naturalWidth ? crownImg : null;
  }
  function heroShade(c, w, h) {   // .hx-shade (assets/hero.css), redrawn
    var g = c.createLinearGradient(0, 0, 0, h);
    if (portraitMQ.matches) {
      g.addColorStop(0, "rgba(13,11,9,.6)"); g.addColorStop(.2, "rgba(13,11,9,0)"); g.addColorStop(.4, "rgba(13,11,9,0)"); g.addColorStop(.64, "rgba(13,11,9,.75)"); g.addColorStop(1, "rgba(13,11,9,.92)");
      c.fillStyle = g; c.fillRect(0, 0, w, h); return;
    }
    g.addColorStop(0, "rgba(13,11,9,.62)"); g.addColorStop(.22, "rgba(13,11,9,0)"); g.addColorStop(.52, "rgba(13,11,9,0)"); g.addColorStop(1, "rgba(13,11,9,.82)");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    var rx = 1.2 * w, ry = 0.9 * h;
    c.save(); c.translate(w / 2, h / 2); c.scale(1, ry / rx);
    g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(.55, "rgba(13,11,9,0)"); g.addColorStop(1, "rgba(13,11,9,.5)");
    c.fillStyle = g; c.fillRect(-w, -h * rx / ry, 2 * w, 2 * h * rx / ry); c.restore();
  }
  function snap() {
    if (!hero || LIVE) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(sticky.clientWidth * dpr), H = Math.round(sticky.clientHeight * dpr);
    if (cover.width !== W || cover.height !== H) { cover.width = W; cover.height = H; }
    var c = cover.getContext("2d");
    c.fillStyle = "#0d0b09"; c.fillRect(0, 0, W, H);
    try {
      if (hero.width && window.HX && HX.settled && HX.settled()) c.drawImage(hero, 0, 0, W, H);   // the frame on screen, whole
      else {
        var im = crown();   // the camera is not resting on the crown (a jump): use the crown frame itself
        if (im) { var k = Math.max(W / im.naturalWidth, H / im.naturalHeight) * 1.04, iw = im.naturalWidth * k, ih = im.naturalHeight * k; c.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih); }
        else if (hero.width) c.drawImage(hero, 0, 0, W, H);
      }
    } catch (e) { /* a tainted canvas: the night shows instead */ }
    heroShade(c, W, H);
  }
  if (hero && !LIVE) crown(); else cover.style.display = "none";

  /* ---------- the timeline ---------- */
  var H0 = hero ? 14 : 4;                       // the hand-off before p = 0
  function D(p) { return H0 + p; }              // a designer percent → timeline time
  var END = D(100), TOTAL = END + 5;
  var tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
  var pics = imgs.map(function (p) { return p.querySelector("img"); });

  // the opening: the aquarium rises over the hero's crown like water
  // (it must be fully risen before the hero's held screen is scrolled away: done by H0 − 4)
  // a beat first: the crown, its line and its buttons rest on screen; then the water comes
  var W0 = hero ? 3 : 0, WD = hero ? H0 - 7 : H0 - 2;
  tl.fromTo(imgs[0], { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: WD, ease: "power1.inOut" }, W0);
  tl.fromTo(pics[0], { scale: 1.18 }, { scale: 1.04, duration: WD, ease: "power1.out" }, W0);
  tl.fromTo(edge, { top: "100%", opacity: 0 }, { top: "0%", duration: WD, ease: "power1.inOut" }, W0);
  tl.to(edge, { opacity: 1, duration: 1 }, W0);
  tl.to(edge, { opacity: 0, duration: 1.2 }, W0 + WD - 1.2);
  tl.fromTo(shade, { opacity: 0 }, { opacity: 1, duration: 3 }, W0 + WD * .5);
  tl.fromTo(closeBtn, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 1.4, ease: "power2.out" }, H0 * .55);
  // v43: Reserve a Unit answers Close from the other corner, arriving with it
  var amCta = $(".am-cta"); if (amCta) tl.fromTo(amCta, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 1.4, ease: "power2.out" }, H0 * .55);
  tl.fromTo(head.querySelector(".am-k"), { opacity: 0, letterSpacing: ".5em" }, { opacity: 1, letterSpacing: ".14em", duration: 2, ease: "power2.out" }, H0 * .55);
  tl.fromTo(headWords, { yPercent: 110 }, { yPercent: 0, duration: 1.6, stagger: .35, ease: "power3.out" }, H0 * .62);
  tl.fromTo(index, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 2, ease: "power2.out" }, H0 * .7);
  tl.fromTo(ticks, { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 1, stagger: .18, ease: "power2.out" }, H0 * .72);
  tl.fromTo([count, scrollCue], { opacity: 0 }, { opacity: 1, duration: 1.5 }, H0 * .75);
  // room I's words arrive with the water
  tl.fromTo(txts[0], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 2.2, ease: "power2.out" }, H0 * .72);
  tl.fromTo(titleWords[0], { yPercent: 110 }, { yPercent: 0, duration: 1.6, stagger: .25, ease: "power3.out" }, H0 * .74);
  tl.to(scrollCue, { opacity: 0, duration: 2 }, D(4));

  // room I, as designed: the push-in, then the words leave upward
  tl.fromTo(pics[0], { scale: 1.04 }, { scale: 1.14, duration: 12.5 }, D(0));
  tl.to(txts[0], { opacity: 0, y: -30, duration: 2.25 }, D(8.75));

  // rooms II–VIII
  for (var i = 1; i < N; i++) {
    var a = 12.5 * i - 6.88, b = 12.5 * i + 1.88, c = Math.min(100, 12.5 * i + 15);
    tl.fromTo(imgs[i], { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: b - a }, D(a));
    tl.fromTo(pics[i], { scale: 1.18 }, { scale: 1.06, duration: b - a }, D(a));
    tl.to(pics[i], { scale: 1.12, duration: c - b }, D(b));
    // the waterline rides the wipe
    tl.fromTo(edge, { top: "100%", opacity: 0 }, { top: "0%", duration: b - a }, D(a));
    tl.to(edge, { opacity: 1, duration: .8 }, D(a));
    tl.to(edge, { opacity: 0, duration: 1.2 }, D(b - 1.2));
    var tin = i === N - 1 ? [88.94, 91.4, 94, 96.5] : [12.5 * i + .62, 12.5 * i + 3.12, 12.5 * i + 8.75, 12.5 * i + 11];
    tl.fromTo(txts[i], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: tin[1] - tin[0] }, D(tin[0]));
    tl.fromTo(titleWords[i], { yPercent: 110 }, { yPercent: 0, duration: 1.8, stagger: .3, ease: "power3.out" }, D(tin[0]));
    // v54 (12 Dec, Adewale): the last room's words stay (nothing follows them now that the finale block is gone), so the scene ends on a full frame
    if (i < N - 1 || more) tl.to(txts[i], { opacity: 0, y: -30, duration: tin[3] - tin[2] }, D(tin[2]));
  }

  // the gold bar, and the finale
  tl.fromTo(bar, { height: "0%" }, { height: "100%", duration: 100 }, D(0));
  // v37.10: the "And also inside Isabella" finale is gone (it repeated "Everything is Isabella"); kept safe if it returns
  if (more) {
    tl.fromTo([more, veil], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 4 }, D(95));
    var mh = more.querySelector(".am-more-h");
    tl.fromTo(mh.querySelector("i"), { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: "power2.out" }, D(95.2));
    tl.fromTo(mh.querySelector("p"), { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 1.6, ease: "power2.out" }, D(95.6));
  }
  // the tiles arrive one by one: the frame, the seal's icon drawn in gold, then a sheen across the gilt
  if (chips.length) tl.fromTo(chips, { opacity: 0, y: 22, scale: .97 }, { opacity: 1, y: 0, scale: 1, duration: 1.4, stagger: .2, ease: "power3.out" }, D(95.4));
  if (chips.length) tl.fromTo(chips.map(function (c) { return c.querySelector(".am-ic svg"); }), { "--draw": 80 }, { "--draw": 0, duration: 1.6, stagger: .2, ease: "power1.inOut" }, D(95.7));
  if (chips.length) tl.fromTo(chips.map(function (c) { return c.querySelector(".am-sheen"); }), { left: "-60%" }, { left: "130%", duration: 1.5, stagger: .2, ease: "power2.inOut" }, D(96.2));
  // v54 (12 Dec, Adewale): only when there is a finale to hand the stage to; otherwise the index (and the Reserve button under it) stay to the last frame
  if (more) tl.to([index, count], { opacity: 0, duration: 2.5 }, D(94.5));   // the finale has the stage to itself
  // settle into ink for Florence
  // v33.19: phones skip the fade to black (it read as an empty screen); the finale scrolls away and the next scene rises
  // v38: not when the building follows: the last room itself lifts away like a curtain over it (assets/building.js)
  var nx = sec.nextElementSibling; while (nx && nx.tagName === "SCRIPT") nx = nx.nextElementSibling;
  var curtain = !!(nx && nx.id === "building");
  if (!curtain && !window.matchMedia("(max-width: 860px), (max-aspect-ratio: 4/5), (pointer: coarse)").matches) tl.to(ink, { opacity: 1, duration: 4, ease: "power1.in" }, END + .6);
  tl.to({}, { duration: .4 }, TOTAL - .4);

  // the index and the counter run with the playhead (right however you arrive)
  var lastOn = -1;
  function derived() {
    var p = (tl.time() - H0), on = Math.max(0, Math.min(N - 1, Math.floor((p + 1) / 12.5)));
    if (on !== lastOn) {
      lastOn = on;
      ticks.forEach(function (t, k) { t.classList.toggle("is-on", k === on); if (k === on) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current"); });
      if (count) count.querySelector("b").textContent = NUM[on];
    }
    if (count) count.style.setProperty("--am-p", Math.max(0, Math.min(1, p / 100)).toFixed(3));
    if (more) more.style.pointerEvents = p > 96 ? "auto" : "none";
  }
  tl.eventCallback("onUpdate", derived);
  tl.progress(1).progress(0); derived();

  /* ---------- the switch: show the scene the instant it pins (raw scroll, never the smoothed playhead) ---------- */
  var on = !hero;
  if (!hero) sec.classList.add("am-on");
  function setOn(v) { if (!hero || v === on) return; on = v; if (v) snap(); sec.classList.toggle("am-on", v); }
  var st = ST.create({
    trigger: sec, start: "top top", end: "bottom bottom", scrub: .6, animation: tl, invalidateOnRefresh: true,
    onRefresh: function (self) { var q = tl.progress(); tl.progress(1).progress(q); derived(); if (on) snap(); setOn(self.scroll() > self.start + 1); },
    onUpdate: function (self) { setOn(self.scroll() > self.start + 1); }
  });

  // v54 (12 Dec, Adewale): the pin's start/end follow the page: refresh once everything has loaded and whenever the document height changes
  // (sections above/below resizing), so the scene never ends against stale heights
  var lastH = document.documentElement.scrollHeight, rt = 0;
  function recheck() { clearTimeout(rt); rt = setTimeout(function () { var h = document.documentElement.scrollHeight; if (Math.abs(h - lastH) > 2) { lastH = h; ST.refresh(); } }, 300); }
  window.addEventListener("load", function () { lastH = document.documentElement.scrollHeight; ST.refresh(); });
  if (window.ResizeObserver) new ResizeObserver(recheck).observe(document.body);

  /* ---------- the index: click a room to go there ---------- */
  function scrollTo(y) { if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo({ top: y, behavior: "smooth" }); }
  function yAt(time) { return st.start + (st.end - st.start) * (time / tl.duration()); }
  ticks.forEach(function (t, k) {
    t.addEventListener("click", function () { scrollTo(yAt(D(k === 0 ? 4 : 12.5 * k + 5.5))); });
  });
  // v74 (12 Dec, Adewale): every "Amenities" link (nav, menu, footer) lands on room I, fully shown, not on the
  // section's first edge where the hero's last shot still covers it. Phones use room I's own swipe stop.
  window.IsaAmenFirst = function () { return yAt(D(window.matchMedia("(max-width: 860px)").matches ? 6 : 4)); };
  closeBtn.addEventListener("click", function (e) { e.preventDefault(); scrollTo(st.end + sticky.clientHeight + 2); });   // to the first frame of the next scene
  // v48: on phones each swipe is one room (assets/steps.js): it rests where the room's words have settled
  if (window.IsaSteps) window.IsaSteps.add({ sec: sec, stops: function () {
    var a = []; for (var k = 0; k < N; k++) a.push(yAt(D(k === N - 1 ? 92.6 : 12.5 * k + 6))); return a;
  } });

  /* ---------- a breath of parallax under the pointer ---------- */
  if (window.matchMedia("(pointer: fine)").matches) {
    var qx = gsap.quickTo(wrap, "x", { duration: 1.2, ease: "power3.out" }), qy = gsap.quickTo(wrap, "y", { duration: 1.2, ease: "power3.out" });
    sec.addEventListener("pointermove", function (e) { qx((e.clientX / window.innerWidth - .5) * -14); qy((e.clientY / window.innerHeight - .5) * -10); });
    sec.addEventListener("pointerleave", function () { qx(0); qy(0); });
  }
})();
