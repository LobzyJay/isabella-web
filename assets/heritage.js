/* ==========================================================================
   SCENE 04 (v33) — THE HOUSE OF NAMES. Ordinary scroll (no pin). Each part plays
   once as it arrives; the card and the relief move with the scroll.
     the card     rises from the wine and squares up (scrubbed)
     the relief   the niche opens from its centre line, the stone surfaces from a soft focus, the
                  gold frame draws round it; a raking light crosses it, a lamp follows the hand
     the years    1542 turns to 2030 on four reels, like the date of a watch, the slowest last;
                  the numerals retype (MDXLII → MMXXX) and the city with them (Firenze → Lagos)
     the words    typed, quickly, behind a gold caret; the page never reflows (every letter is
                  already in place, only unseen); "Lagos" gets its flourish when it is written
     the seals    pressed one by one in a diagonal wave; numbered; the open ones wait, breathing
   Reduced motion or no GSAP: the finished page, still.
   ========================================================================== */
(function () {
  "use strict";
  var sec = document.querySelector("[data-hg]");
  if (!sec) return;
  var $ = function (s) { return sec.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(sec.querySelectorAll(s)); };
  var card = $("[data-hg-card]"), mark = $("[data-hg-mark]"), relief = $("[data-hg-relief]"), niche = $("[data-hg-niche]"), tilt = $("[data-hg-tilt]"), stone = $("[data-hg-stone]"), lamp = $("[data-hg-lamp]");
  var frame = $("[data-hg-frame] rect"), acc = $("[data-hg-acc]"), flourish = $(".hg-flourish path");
  var span = $("[data-hg-span]"), fill = $("[data-hg-fill]"), gem = $("[data-hg-gem]"), now = $("[data-hg-now]"), gapEl = $("[data-hg-gap]"), endB = $("[data-hg-endb]"), dust = $("[data-hg-dust]");
  var more = $("[data-hg-more]"), read = $("[data-hg-read]"), readLabel = $("[data-hg-readlabel]"), rule = $("[data-hg-rule]");
  var seals = $("[data-hg-seals]"), sealEls = $$(".hg-seal");

  function flood() { $$(".rl-btn").forEach(function (b) { var o = b.querySelector(".rl-btn-orb"); if (o && o.offsetWidth) b.style.setProperty("--flood", (2.3 * b.offsetWidth / o.offsetWidth).toFixed(2)); }); }
  flood();

  /* her story: opens in place */
  var open = false;
  function setMore(v) {
    open = v; read.setAttribute("aria-expanded", v ? "true" : "false"); readLabel.textContent = v ? "Close the story" : "Read her story";
    var h = v ? more.firstElementChild.offsetHeight : 0;
    if (window.gsap) window.gsap.to(more, { height: h, duration: .9, ease: "power3.inOut", onComplete: function () { if (open) more.style.height = "auto"; if (window.ScrollTrigger) window.ScrollTrigger.refresh(); } });
    else more.style.height = v ? "auto" : "0px";
  }
  read.addEventListener("click", function () { if (open) more.style.height = more.offsetHeight + "px"; setMore(!open); });

  // the span: a gold arc from Florence to Lagos; a gem rides it, counting the years (scrubbed by the scroll)
  var Y0 = 1542, Y1 = 2030;
  function setSpan(p) {
    // v33.18: a straight gold line; the Isabella diamond travels it, counting the years
    p = Math.max(0, Math.min(1, p));
    var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    if (fill) fill.style.transform = "scaleX(" + e.toFixed(4) + ")";
    gem.style.left = (e * 100).toFixed(3) + "%";
    var y = Math.round(Y0 + (Y1 - Y0) * e);
    now.textContent = y; gapEl.textContent = y - Y0;
    span.classList.toggle("is-arrived", p >= .995);
    span.style.setProperty("--p", e.toFixed(3));
  }
  function finish() { setSpan(1); }

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !window.gsap || !window.ScrollTrigger) { sec.classList.add("is-static", "is-live"); relief.classList.add("is-in"); seals.classList.add("is-in"); finish(); return; }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  setSpan(0);
  var spanO = { p: 0 };
  gsap.to(spanO, { p: 1, ease: "none", onUpdate: function () { setSpan(spanO.p); },
    scrollTrigger: { trigger: span, start: "top 82%", end: "top 30%", scrub: .9, onRefresh: function () { setSpan(spanO.p); } } });
  window.addEventListener("resize", function () { setSpan(spanO.p); });
  // gold dust drifts across the sheet while it is on screen
  (function () {
    if (!dust || !dust.getContext) return;
    var ctx = dust.getContext("2d"), W = 0, H = 0, P = [], on = false, dpr = Math.min(2, window.devicePixelRatio || 1);
    function size() { W = dust.offsetWidth; H = dust.offsetHeight; dust.width = W * dpr; dust.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function seed() { P = []; var n = Math.round(W * H / 16000); for (var i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, r: .4 + Math.random() * 1.6, v: .08 + Math.random() * .3, a: Math.random() * 6.28, s: .4 + Math.random() * .6 }); }
    function frame(t) {
      if (!on) return; ctx.clearRect(0, 0, W, H);
      P.forEach(function (q) { q.y -= q.v; q.x += Math.sin(t / 1800 + q.a) * .25; if (q.y < -4) { q.y = H + 4; q.x = Math.random() * W; }
        var tw = .35 + .65 * Math.abs(Math.sin(t / (900 + q.s * 900) + q.a));
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fillStyle = "rgba(201,138,43," + (.55 * tw * q.s).toFixed(3) + ")"; ctx.fill(); });
      requestAnimationFrame(frame);
    }
    size(); seed(); window.addEventListener("resize", function () { size(); seed(); });
    ST.create({ trigger: sec, start: "top bottom", end: "bottom top", onToggle: function (st) { on = st.isActive; if (on) requestAnimationFrame(frame); } });
  })();

  /* ---------- typing: every letter is laid out already, unseen; the caret walks through them ---------- */
  function prepare(el) {
    var chars = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "hg-wd";
            for (var i = 0; i < part.length; i++) { var ch = document.createElement("span"); ch.className = "hg-ch"; ch.textContent = part[i]; w.appendChild(ch); chars.push(ch); }
            frag.appendChild(w);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName.toLowerCase() !== "svg") walk(c);
      });
    })(el);
    return chars;
  }
  var caret = document.createElement("span"); caret.className = "hg-caret"; caret.setAttribute("aria-hidden", "true");
  // reveal at a rate (letters per second); resolves when done
  // v33.19: phones type faster: a thumb scrolls quicker than a wheel, and a half-typed page reads as empty
  var FAST = window.matchMedia("(max-width: 860px), (max-aspect-ratio: 4/5)").matches ? 2.2 : 1;
  function type(chars, rate, keepCaret) {
    rate *= FAST;
    return new Promise(function (res) {
      var i = 0, t0 = 0;
      function step(now) {
        if (!t0) t0 = now;
        var n = Math.min(chars.length, Math.floor((now - t0) / 1000 * rate) + 1);
        for (; i < n; i++) chars[i].classList.add("on");
        if (chars[i - 1]) chars[i - 1].parentNode.insertBefore(caret, chars[i - 1].nextSibling);
        if (i < chars.length) requestAnimationFrame(step); else { if (!keepCaret) setTimeout(function () { if (caret.parentNode) caret.remove(); }, 450); res(); }
      }
      requestAnimationFrame(step);
    });
  }
  // retype a short label in place: back out, then type the new word
  function retype(el, word, delay) {
    var old = el.textContent, o = { p: 0 }, n = old.length + word.length;
    gsap.to(o, { p: 1, duration: n * .05, delay: delay || 0, ease: "none", onUpdate: function () {
      var k = Math.round(o.p * n);
      el.textContent = k <= old.length ? (old.slice(0, old.length - k) || "\u00a0") : word.slice(0, k - old.length);
    }, onComplete: function () { el.textContent = word; } });
  }
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---------- the sheet rises and squares up; the watermark drifts the other way ---------- */
  gsap.fromTo(card, { y: 120, scale: .94, rotationX: 8, transformPerspective: 1600, transformOrigin: "50% 0%" },
    { y: 0, scale: 1, rotationX: 0, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "top 25%", scrub: .8 } });
  gsap.fromTo(mark, { xPercent: 6 }, { xPercent: -10, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
  ST.create({ trigger: sec, start: "top bottom", end: "bottom top", onToggle: function (s) { sec.classList.toggle("is-live", s.isActive); } });

  /* ---------- the relief ---------- */
  gsap.set(niche, { clipPath: "inset(50% 0% 50% 0% round 16px)" });
  gsap.set(stone, { opacity: 0, scale: 1.12, y: 26, filter: "blur(10px) drop-shadow(0px 22px 26px rgba(70,40,20,.38))" });
  gsap.set(frame, { strokeDashoffset: 1 }); gsap.set(lamp, { opacity: 0 });
  var tlR = gsap.timeline({ paused: true });
  tlR.to(niche, { clipPath: "inset(0% 0% 0% 0% round 16px)", duration: 1.4, ease: "expo.inOut" }, 0)
     .to(stone, { opacity: 1, scale: 1, y: 0, filter: "blur(0px) drop-shadow(0px 22px 26px rgba(70,40,20,.38))", duration: 1.8, ease: "power3.out", clearProps: "filter" }, .55)
     .to(frame, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut" }, .6)
     .to(lamp, { opacity: .9, duration: 1.2 }, 1.6)
     .add(function () { relief.classList.add("is-in"); }, 1.4);
  ST.create({ trigger: relief, start: "top 78%", once: true, onEnter: function () { tlR.play(); } });
  gsap.fromTo(tilt, { y: -18 }, { y: 18, ease: "none", scrollTrigger: { trigger: relief, start: "top bottom", end: "bottom top", scrub: true } });
  // it leans to the pointer; the shadow answers and the lamp follows, as if a candle were carried past it
  var px = 0, py = 0, tx = 0, ty = 0, raf = 0;
  relief.addEventListener("pointermove", function (e) { var r = relief.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; if (!raf) raf = requestAnimationFrame(lean); });
  relief.addEventListener("pointerleave", function () { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(lean); });
  function lean() {
    if (!relief.classList.contains("is-in")) { raf = 0; return; }
    px += (tx - px) * .1; py += (ty - py) * .1;
    stone.style.transform = "rotateY(" + (px * 7).toFixed(2) + "deg) rotateX(" + (-py * 6).toFixed(2) + "deg)";
    stone.style.setProperty("--hg-sx", (-px * 14).toFixed(1) + "px"); stone.style.setProperty("--hg-sy", (22 - py * 10).toFixed(1) + "px");
    lamp.style.setProperty("--lx", (50 + px * 38).toFixed(1) + "%"); lamp.style.setProperty("--ly", (45 + py * 38).toFixed(1) + "%");
    raf = Math.abs(tx - px) + Math.abs(ty - py) > .002 ? requestAnimationFrame(lean) : 0;
  }

  /* ---------- the years and the words ---------- */
  var copyA = $(".hg-a .hg-copy"), kA = prepare($("[data-hg-ka]")), hA = prepare($(".hg-a .hg-h")), pA = prepare($(".hg-a .hg-p"));
  $$(".hg-a .hg-ln > span").forEach(function (x) { x.style.transform = "none"; });
  gsap.set(read, { opacity: 0, y: 12 }); gsap.set(flourish, { strokeDashoffset: 1 });
  function playA() {
    type(kA, 70)
      .then(function () { return wait(200); })
      .then(function () { return type(hA, 34); })
      .then(function () { gsap.to(flourish, { strokeDashoffset: 0, duration: .9, ease: "power2.out" }); return type(pA, 260); })
      .then(function () { gsap.to(read, { opacity: 1, y: 0, duration: .8, ease: "power3.out" }); });
  }
  ST.create({ trigger: copyA, start: "top 80%", once: true, onEnter: playA });

  /* ---------- the rule ---------- */
  gsap.fromTo(rule, { "--r": 0 }, { "--r": 1, duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: rule, start: "top 85%", once: true } });

  /* ---------- the Pioneer seals ---------- */
  var copyB = $(".hg-copy-b"), kB = prepare($("[data-hg-k]")), hB = prepare($(".hg-b .hg-h")), pB = prepare($(".hg-b .hg-p")), acts = $("[data-hg-acts]");
  $$(".hg-b .hg-ln > span").forEach(function (x) { x.style.transform = "none"; });
  gsap.set(acts, { opacity: 0, y: 16 });
  ST.create({ trigger: copyB, start: "top 80%", once: true, onEnter: function () {
    type(kB, 70).then(function () { return type(hB, 34); }).then(function () { return type(pB, 240); })
      .then(function () { gsap.to(acts, { opacity: 1, y: 0, duration: .9, ease: "power3.out", onStart: flood }); });
  } });
  sealEls.forEach(function (el) { var r = (Math.random() * 2 - 1); gsap.set(el, { opacity: 0, scale: 1.7, rotation: r * 28, rotationX: -30, y: -14 }); });
  var tlS = gsap.timeline({ paused: true, onComplete: function () { seals.classList.add("is-in"); } });
  sealEls.forEach(function (el) { tlS.to(el, { opacity: 1, scale: 1, rotation: 0, rotationX: 0, y: 0, duration: .7, ease: "back.out(2.2)" }, +el.style.getPropertyValue("--d") * .07); });
  ST.create({ trigger: seals, start: "top 82%", once: true, onEnter: function () { tlS.play(); } });

  window.addEventListener("load", function () { ST.refresh(); flood(); });
})();
