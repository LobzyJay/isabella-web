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
  /* v75 (15 Dec): the amenities become a scroll-driven gallery (Option E). The rooms' copy below stays the single
     source: the cards and the opened view (assets/amen-viewer.js) are built from it. */
  (function () {
    var NUMS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"], FOCUS = { 1: "78% 50%", 2: "92% 50%" };
    var ps = Array.prototype.slice.call(sec.querySelectorAll("[data-am-img]")), ts = sec.querySelectorAll("[data-am-txt]"), ns = sec.querySelectorAll("[data-am-go] span:last-child");
    window.AMENITIES = ps.map(function (p, i) {
      var t = ts[i], src = (p.querySelector("img").getAttribute("src") || "").split("/").pop();
      var pic = p.cloneNode(true); pic.removeAttribute("class"); pic.removeAttribute("data-am-img"); var im = pic.querySelector("img"); im.setAttribute("loading", "lazy");   /* v131: a detached clone without "lazy" downloads at once */
      return { n: ns[i] ? ns[i].textContent : "", r: NUMS[i], k: t.querySelector(".am-k").textContent, t: t.querySelector(".am-t").textContent, p: t.querySelector(".am-p").textContent,
        i: src.replace(/-(1920|1200|m)\.webp$/, ""), f: FOCUS[i], pic: pic.outerHTML };
    });
    window.AMENITIES_BASE = "assets/amenities/";
  })();
  var $ = function (s) { return sec.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(sec.querySelectorAll(s)); };
  var imgs = $$("[data-am-img]"), txts = $$("[data-am-txt]"), ticks = $$("[data-am-go]");
  var N = imgs.length, NUM = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !window.gsap || !window.ScrollTrigger) {
    sec.classList.add("is-static");
    imgs.forEach(function (pic, i) { if (txts[i]) txts[i].insertBefore(pic, txts[i].firstChild); });   // each room with its own picture
    return;
  }
  /* v96 (19 Dec, Adewale): on narrow widths the eight amenities are one swipe row (scroll-snap, next card peeks), no pinned scroll,
     no hand-off. Tapping a card opens the amenities viewer; the desktop gallery below is untouched. */
  var NMQ = window.matchMedia("(max-width: 900px)");
  if (NMQ.matches) {
    var SHORT = ["Lobby", "Rooftop", "Wellness", "Dining", "Shopping", "Casino", "Golf", "Family"];
    // each picture framed on its subject in a 3:4 card (the full landscape frames are used, not the phone crops)
    var CARDPOS = ["41% 50%", "100% 50%", "100% 50%", "50% 50%", "50% 50%", "12% 50%", "50% 50%", "88% 50%"];
    sec.classList.add("am-e", "am-swipe");
    var AMG = window.AMENITIES || [];
    var gal = document.createElement("div"); gal.className = "am-gal";
    var tiles = AMG.map(function (a, i) {
      var tmp = document.createElement("div"); tmp.innerHTML = a.pic;
      var src = tmp.querySelector("source"); if (src) src.remove();
      var im = tmp.querySelector("img"); im.setAttribute("sizes", "80vw"); im.setAttribute("loading", "lazy");   /* v131: all lazy; the observer below turns them eager 1.5 screens ahead */ im.style.objectPosition = CARDPOS[i] || "50% 50%";
      im.removeAttribute("srcset"); im.setAttribute("src", a.i === "spa" ? "assets/amenities/spa-centre.webp" : "assets/amenities/" + a.i + "-1200.webp");   // v112 (19 Dec, Adewale): the spa card uses a crop with the massage in the middle
      if (a.i === "spa") im.style.objectPosition = "50% 50%";
      return '<button type="button" class="am-card" data-i="' + i + '" aria-label="' + a.r + ". " + (SHORT[i] || a.n) + '. ' + a.t + '. Open the amenities view"><span class="am-cim">' + tmp.innerHTML +
        '<span class="am-ccap"><small><b>' + a.r + '</b>' + (SHORT[i] || a.n) + '</small><strong class="am-chl">' + a.t + '</strong></span></span></button>';
    });
    var rb = sec.querySelector(".am-cta"), rh = rb ? rb.outerHTML.replace(/\bam-cta\b/, "am-res") : "";
    gal.innerHTML = '<div class="am-row" data-lenis-prevent-horizontal>' + tiles.join("") + '</div><div class="am-nav"><button type="button" class="am-arr am-arr-p" aria-label="Previous amenity"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg></button><div class="am-dots" role="tablist" aria-label="Amenities">' + tiles.map(function (_, i) { return '<button type="button" class="am-dot" data-i="' + i + '" aria-label="Show amenity ' + (i + 1) + '"></button>'; }).join("") + '</div><button type="button" class="am-arr am-arr-n" aria-label="Next amenity"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg></button></div>' + (rh ? '<div class="am-ex"><span class="rl am-resw">' + rh + '</span></div>' : "");
    $(".am-sticky").appendChild(gal);
    var grow = gal.querySelector(".am-row"), gcards = Array.prototype.slice.call(grow.children);
    var dots = Array.prototype.slice.call(gal.querySelectorAll(".am-dot")), cur = -1, raf = 0;
    /* v99 (19 Dec, Adewale): Back and Next beside the dots, for mouse users and anyone who does not think to swipe */
    var arP = gal.querySelector(".am-arr-p"), arN = gal.querySelector(".am-arr-n");
    function goTo(i) { var c = gcards[Math.max(0, Math.min(gcards.length - 1, i))]; grow.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - grow.clientWidth / 2, behavior: "smooth" }); }
    arP.addEventListener("click", function () { goTo(cur - 1); }); arN.addEventListener("click", function () { goTo(cur + 1); });
    function setCur(i) { if (i === cur) return; cur = i; arP.disabled = i === 0; arN.disabled = i === gcards.length - 1; gcards.forEach(function (c, k) { c.classList.toggle("is-on", k === i); }); dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); d.setAttribute("aria-selected", k === i ? "true" : "false"); }); }
    function nearest() { var mid = grow.scrollLeft + grow.clientWidth / 2, b = 0, bd = 1e9; gcards.forEach(function (c, k) { var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; b = k; } }); setCur(b); }
    grow.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; nearest(); }); }, { passive: true });
    window.addEventListener("resize", nearest);
    nearest();
    gal.querySelector(".am-dots").addEventListener("click", function (e) { var d = e.target.closest(".am-dot"); if (!d) return; var c = gcards[+d.dataset.i]; grow.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - grow.clientWidth / 2, behavior: "smooth" }); });
    var GV = window.AmenityViewer;
    function gscroll(y, now) { if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, now ? { immediate: true, force: true } : { duration: 1.1, force: true }); else window.scrollTo({ top: y, behavior: now ? "auto" : "smooth" }); }
    if (GV) {
      GV.init({
        sel: { card: "am-card", im: ".am-cim", cap: ".am-ccap", hl: ".am-chl" },
        cardFor: function (i) { return gcards[i]; },
        reveal: function (i) { var c = gcards[i]; grow.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - grow.clientWidth / 2, behavior: "auto" }); var r = grow.getBoundingClientRect(); gscroll(r.top + (window.lenis ? window.lenis.scroll : window.scrollY) - (window.innerHeight - r.height) / 2, true); },
        nextLabel: "Redefining Luxury Living",
        onNext: function () { var n = sec.nextElementSibling; while (n && n.tagName === "SCRIPT") n = n.nextElementSibling; if (n) gscroll(n.getBoundingClientRect().top + (window.lenis ? window.lenis.scroll : window.scrollY), true); },
        onReserve: function () { var r = document.getElementById("register"); if (r) gscroll(r.getBoundingClientRect().top + (window.lenis ? window.lenis.scroll : window.scrollY)); }
      });
      grow.addEventListener("pointerover", function (e) { var c = e.target.closest(".am-card"); if (c) GV.preload(+c.dataset.i); });
      grow.addEventListener("touchstart", function (e) { var c = e.target.closest(".am-card"); if (c) GV.preload(+c.dataset.i); }, { passive: true });
      grow.addEventListener("click", function (e) { var c = e.target.closest(".am-card"); if (c) GV.open(+c.dataset.i, { from: c }); });
    }
    // crossing the breakpoint rebuilds the scene (the desktop gallery is a different build)
    var grt = 0, onG = function () { if (!NMQ.matches) { clearTimeout(grt); grt = setTimeout(function () { if (!NMQ.matches) location.reload(); }, 350); } };
    if (NMQ.addEventListener) NMQ.addEventListener("change", onG); else if (NMQ.addListener) NMQ.addListener(onG);
    if (window.ScrollTrigger) { window.addEventListener("load", function () { window.ScrollTrigger.refresh(); }); }
    // v111 (19 Dec, Adewale): the swipe page is one screen, so it is one resting point for the steps (assets/steps.js)
    // v116 (20 Dec, Adewale): up and down always move the page; only side swipes, the arrows and the dots change the card.
    // The swipe page is one screen, so it is one resting point for the steps (assets/steps.js)
    if (window.IsaSteps) window.IsaSteps.add({ sec: sec, stops: function () { var t = 0, e = sec; while (e) { t += e.offsetTop; e = e.offsetParent; } return [t]; } });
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
  // v75 (15 Dec): the wine rises over the hero's held frame behind the gold waterline (no picture yet), then
  // "Amenities · Everything is Isabella." writes itself in, then the cards arrive (below)
  var bg = document.createElement("div"); bg.className = "am-bg"; bg.setAttribute("aria-hidden", "true");
  sticky.insertBefore(bg, sticky.firstChild);
  // v80 (15 Dec, Adewale: "the hero is going away, going up, dragging the brown with it ... no gold line"): the hero's frame
  // slides up like a page and the wine follows straight under it; a long feather on the wine's top edge fades the hero's
  // foot into the brown, so the two read as one surface. (The way out into the building is the same blend, see the end.)
  var stage = hero && hero.closest(".jr-stage, .hx-stage, [data-hx-stage]") || null;
  tl.set(bg, { autoAlpha: 1 }, W0);
  tl.fromTo(bg, { yPercent: 100 }, { yPercent: 0, duration: WD, ease: "power1.inOut", immediateRender: false }, W0);
  if (stage) tl.fromTo(stage, { y: 0 }, { y: function () { return -sticky.clientHeight; }, duration: WD, ease: "power1.inOut", immediateRender: false }, W0);
  // the seam's feather lives inside the hero, under its words, button and chapter bar (they stay crisp), and only at its foot
  if (stage) {
    var seam = document.createElement("div"); seam.className = "am-seam"; seam.setAttribute("aria-hidden", "true"); stage.appendChild(seam);
    tl.fromTo(seam, { opacity: 0 }, { opacity: 1, duration: .8, immediateRender: false }, W0);
  }
  tl.fromTo(head.querySelector(".am-k"), { opacity: 0, letterSpacing: ".6em" }, { opacity: 1, letterSpacing: ".3em", duration: 2.4, ease: "power2.out" }, W0 + WD * .7);
  tl.fromTo(headWords, { yPercent: 115 }, { yPercent: 0, duration: 2, stagger: .4, ease: "power3.out" }, W0 + WD * .8);
  

  /* ---------- v75: the gallery ----------
     After the hand-off the full-screen aquarium settles into the first card (its crop shrinks into the card's exactly),
     the other cards arrive, and scrolling on slides the row left through all eight. A card opens the full view.
     The curtain into the building (assets/building.js) still lifts the last frame. */
  sec.classList.add("am-e");
  var AMD = window.AMENITIES || [];
  var gal = document.createElement("div"); gal.className = "am-gal";
  var CUE = '<span class="am-cue" aria-hidden="true"><span class="am-cue-h">Click to explore</span><span class="am-cue-t">Tap to explore</span><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg></span>';
  var rowH = "";
  AMD.forEach(function (a, i) {
    rowH += '<button type="button" class="am-card" data-i="' + i + '" aria-label="' + a.r + ". " + a.n + '. Open the amenities view"><span class="am-cim">' + a.pic + CUE +
      '<span class="am-ccap"><small><b>' + a.r + '</b>' + a.n + '</small></span></span><strong class="am-chl">' + a.t + '</strong></button>';
  });
  var resBtn = sec.querySelector(".am-cta"), resH = resBtn ? resBtn.outerHTML.replace(/\bam-cta\b/, "am-res") : "";
  gal.innerHTML = '<div class="am-row">' + rowH + '</div><div class="am-pl"><div class="am-prog" aria-hidden="true"><i></i></div><span class="am-ctr"><button type="button" class="am-nb am-nb-p" aria-label="Previous amenity"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="am-nb am-nb-n" aria-label="Next amenity"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></span></div>' +
    '<div class="am-ex"><button type="button" class="am-all">Explore all</button>' + (resH ? '<span class="rl am-resw">' + resH + '</span>' : '') + '</div>';
  sticky.insertBefore(gal, wrap);
  var row = gal.querySelector(".am-row"), cards = Array.prototype.slice.call(row.children), prog = gal.querySelector(".am-prog i"), ctr = gal.querySelector(".am-ctr"), nbP = ctr.children[0], nbN = ctr.children[1];
  var cImgs = cards.map(function (c) { return c.querySelector("img"); });
  cImgs.forEach(function (im, i) { if (i > 0) im.setAttribute("loading", "lazy"); if (AMD[i] && AMD[i].f) im.style.objectPosition = AMD[i].f; });
  // the row slides sideways, so lazy pictures would wait until they were already on screen: fetch them all as the scene nears
  if (window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { cImgs.forEach(function (im) { im.setAttribute("loading", "eager"); }); io.disconnect(); } }, { rootMargin: "150% 0px" }); io.observe(sec); }
  var others = cards.slice(1), cap0 = cards[0].querySelector(".am-ccap"), hls = cards.map(function (c) { return c.querySelector(".am-chl"); });
  var ex = [gal.querySelector(".am-pl"), gal.querySelector(".am-ex")];

  /* geometry, read fresh on every refresh: where card I lies inside the stage, and the crop that matches it */
  var G = null;
  function geo() {
    if (G) return G;
    var sr = wrap.getBoundingClientRect(), x = gsap.getProperty(row, "x") || 0;
    var cim = cards[0].querySelector(".am-cim"), cr = cim.getBoundingClientRect(), img = pics[0];
    var nw = img.naturalWidth || 16, nh = img.naturalHeight || 9, W = sr.width, H = sr.height;
    var c = { l: cr.left - x - sr.left, t: cr.top - sr.top, w: cr.width, h: cr.height };
    var s0 = Math.max(W / nw, H / nh), F = { l: (W - nw * s0) / 2, t: (H - nh * s0) / 2, w: nw * s0 };
    var s1 = Math.max(c.w / nw, c.h / nh), S = { l: c.l + (c.w - nw * s1) / 2, t: c.t + (c.h - nh * s1) / 2, w: nw * s1 };
    var k = S.w / F.w, rad = parseFloat(getComputedStyle(cim).borderTopLeftRadius) || 0;
    var max = Math.max(0, row.scrollWidth - sticky.clientWidth);
    var offs = cards.map(function (cd) { return cd.offsetLeft + cd.offsetWidth / 2; });
    G = { W: W, H: H, k: k, tx: S.l - F.l * k, ty: S.t - F.t * k, clip: "inset(" + c.t + "px " + (W - c.l - c.w) + "px " + (H - c.t - c.h) + "px " + c.l + "px round " + rad + "px)", max: max, offs: offs };
    return G;
  }
  function g(k) { return function () { return geo()[k]; }; }

  var S0 = W0 + WD * .85, SD = 9, T0 = S0 + SD, TD = 26, END2 = T0 + TD, TOTAL2 = END2 + 4;
  var EZ = "power2.inOut";
  // nothing of the gallery exists until the wine has covered the hero (it is hidden in CSS too)
  var hlWords = hls.map(function (h) { return words(h); });
  var track = gal.querySelector(".am-prog");
  tl.set(gal, { autoAlpha: 0 }, 0);
  tl.set([cards, ex], { autoAlpha: 0 }, 0);
  tl.set(gal, { autoAlpha: 1 }, S0);
  // the cards rise in one after another, each title word by word; then the line draws and the buttons arrive
  tl.fromTo(cards, { autoAlpha: 0, y: 80, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: SD * .5, stagger: .6, ease: "power3.out", immediateRender: false }, S0);
  hlWords.forEach(function (w, i) {
    tl.fromTo(w, { yPercent: 115 }, { yPercent: 0, duration: 2.4, stagger: .14, ease: "power3.out", immediateRender: false }, S0 + SD * .2 + i * .6);
  });
  tl.fromTo(ex[0], { autoAlpha: 0 }, { autoAlpha: 1, duration: .6, immediateRender: false }, S0 + SD * .45);
  tl.fromTo(track, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, transformOrigin: "0% 50%", duration: SD * .45, ease: "power2.inOut", immediateRender: false }, S0 + SD * .45);
  tl.fromTo(ctr, { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 2, ease: "power2.out", immediateRender: false }, S0 + SD * .75);
  tl.fromTo(ex[1], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: SD * .4, ease: "power3.out", immediateRender: false }, S0 + SD * .55);
  // the walk through all eight
  tl.fromTo(row, { x: 0 }, { x: function () { return -geo().max; }, duration: TD, ease: "none", immediateRender: false }, T0);
  tl.to({}, { duration: TOTAL2 - END2 }, END2);

  /* the counter, the progress line and the card in focus follow the row */
  var foc = -1;
  function derived() {
    if (!G) return;
    var x = gsap.getProperty(row, "x") || 0, w = sticky.clientWidth, sw = row.scrollWidth || 1, vis = Math.min(1, w / sw);
    prog.style.width = (vis * 100) + "%"; prog.style.transform = "translateX(" + (G.max ? (-x / G.max) * (1 / vis - 1) * 100 : 0) + "%)";
    var mid = w / 2 - x, b = 0, bd = 1e9;
    G.offs.forEach(function (o, i) { var d = Math.abs(o - mid); if (d < bd) { bd = d; b = i; } });
    if (b !== foc) { if (foc >= 0) cards[foc].classList.remove("is-focus"); cards[b].classList.add("is-focus"); foc = b; nbP.disabled = b <= 0; nbN.disabled = b >= cards.length - 1; }
  }
  tl.eventCallback("onUpdate", derived);

  var on = !hero;
  if (!hero) sec.classList.add("am-on");
  function setOn(v) { if (!hero || v === on) return; on = v; sec.classList.toggle("am-on", v); }
  var st = ST.create({
    trigger: sec, start: "top top", end: "bottom bottom", scrub: .6, animation: tl, invalidateOnRefresh: true,
    onRefreshInit: function () { G = null; },
    onRefresh: function (self) { G = null; geo(); var q = tl.progress(); tl.progress(1).progress(q); derived(); setOn(self.scroll() > self.start + 1); },
    onUpdate: function (self) { setOn(self.scroll() > self.start + 1); }
  });
  // v79 (15 Dec, Adewale: "the brown blends with that background instead of half cut"): as the last screen lifts off the
  // building, the gallery fades away first and the wine's lower edge dissolves into the night (no hard line)
  if (document.documentElement.classList.contains("has-bdc") || (sec.nextElementSibling && sec.nextElementSibling.id === "building")) {
    sec.classList.add("am-blend");
    ST.create({ trigger: sec, start: "bottom bottom", end: function () { return "+=" + sticky.clientHeight * .5; }, scrub: .4, invalidateOnRefresh: true,
      animation: gsap.fromTo(gal, { opacity: 1 }, { opacity: 0, ease: "none", immediateRender: false, paused: true }) });
  }
  if (!pics[0].complete) pics[0].addEventListener("load", function () { ST.refresh(); }, { once: true });

  var lastH = document.documentElement.scrollHeight, rt = 0;
  function recheck() { clearTimeout(rt); rt = setTimeout(function () { var h = document.documentElement.scrollHeight; if (Math.abs(h - lastH) > 2) { lastH = h; ST.refresh(); } }, 300); }
  window.addEventListener("load", function () { lastH = document.documentElement.scrollHeight; ST.refresh(); });
  if (window.ResizeObserver) new ResizeObserver(recheck).observe(document.body);

  function yAt(time) { return st.start + (st.end - st.start) * (time / tl.duration()); }
  function timeFor(i) { var G2 = geo(); if (!G2.max) return T0; var x = Math.max(0, Math.min(G2.max, G2.offs[i] - sticky.clientWidth / 2)); return T0 + TD * (x / G2.max); }
  function go(y, now) { if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, now ? { immediate: true, force: true } : { duration: 1.1, force: true }); else window.scrollTo({ top: y, behavior: now ? "auto" : "smooth" }); }
  // v92 (19 Dec, Adewale): Back / Next circles replace the "VII / VIII" counter; they scroll the page to the neighbouring card
  function step(d) { var t = Math.max(0, Math.min(cards.length - 1, (foc < 0 ? 0 : foc) + d)); go(yAt(timeFor(t))); }
  nbP.addEventListener("click", function () { step(-1); }); nbN.addEventListener("click", function () { step(1); });
  window.IsaAmenFirst = function () { return yAt(T0); };
  closeBtn.addEventListener("click", function (e) { e.preventDefault(); go(st.end + sticky.clientHeight + 2); });
  if (window.IsaSteps) window.IsaSteps.add({ sec: sec, stops: function () {
    // v111 (19 Dec, Adewale: "amenities should also have its own viewport stop"): the narrow-screen swipe page is one
    // screen, so it is one resting point, its top: a swipe or wheel from the hero rests on it, and one back from it
    // rests here instead of flying on into the hero
    if (sec.classList.contains("am-swipe")) { var t = 0, e = sec; while (e) { t += e.offsetTop; e = e.offsetParent; } return [t]; }
    var a = [yAt(T0)]; for (var k = 1; k < N; k++) { var y = yAt(timeFor(k)); if (y - a[a.length - 1] > 24) a.push(y); } return a;
  } });

  /* sideways swipes on the row move one card (phones) */
  var sx = 0, sy = 0;
  row.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  row.addEventListener("touchend", function (e) {
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    row.dataset.swiped = "1"; setTimeout(function () { row.dataset.swiped = ""; }, 400);
    go(yAt(timeFor(Math.max(0, Math.min(N - 1, foc + (dx < 0 ? 1 : -1))))));
  }, { passive: true });

  /* the opened view */
  var V = window.AmenityViewer;
  function finishScrub() { var tw = st.getTween && st.getTween(); if (tw) tw.progress(1); tl.progress(Math.max(0, Math.min(1, (st.scroll() - st.start) / (st.end - st.start)))); derived(); }
  if (V) {
    V.init({
      sel: { card: "am-card", im: ".am-cim", cap: ".am-ccap", hl: ".am-chl" },
      cardFor: function (i) { return cards[i]; },
      reveal: function (i) { go(yAt(timeFor(i)), true); ST.update(); finishScrub(); },
      nextLabel: "Redefining Luxury Living",
      onNext: function () { go(st.end + sticky.clientHeight + 2, true); },
      onReserve: function () { var r = document.getElementById("register"); if (r) go(r.getBoundingClientRect().top + (window.lenis ? window.lenis.scroll : window.scrollY)); }
    });
    row.addEventListener("pointerover", function (e) { var c = e.target.closest(".am-card"); if (c) V.preload(+c.dataset.i); });
    row.addEventListener("touchstart", function (e) { var c = e.target.closest(".am-card"); if (c) V.preload(+c.dataset.i); }, { passive: true });
    row.addEventListener("click", function (e) { if (row.dataset.swiped) return; var c = e.target.closest(".am-card"); if (c) V.open(+c.dataset.i, { from: c }); });
    gal.querySelector(".am-all").addEventListener("click", function () { V.open(0, { from: cards[0], fade: true }); });
  }
})();
