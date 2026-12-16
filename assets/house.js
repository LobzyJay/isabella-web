/* SCENE 07 + 08 (v33) — the House cards draw in; the letter to the First Fifty.
   v48: the letter arrives already open (no folding scene); only its signature and seal settle as it comes in. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hs = document.querySelector("[data-hs]"), lt = document.querySelector("[data-lt]");
  /* ---------- the House ---------- */
  if (hs && !reduced && "IntersectionObserver" in window) {
    hs.classList.add("hs-ready");
    var cards = [].slice.call(hs.querySelectorAll("[data-hs-card]")), line = hs.querySelector(".hs-line");
    var grid = hs.querySelector(".hs-grid");
    // watch the (unclipped) grid, not the clipped cards: a fully clipped card never "intersects"
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (e.target === line) line.classList.add("is-in");
        else cards.forEach(function (c, k) { setTimeout(function () { c.classList.add("is-in"); }, k * 150); });
        io.unobserve(e.target);
      });
    }, { threshold: .12 });
    [grid, line].forEach(function (c) { if (c) io.observe(c); });
  } else if (hs) [].slice.call(hs.querySelectorAll("[data-hs-card]")).forEach(function (c) { c.classList.add("is-in"); });

  /* ---------- the letter (v48: TO THE FIRST FIFTY, ALREADY OPEN) ----------
     No folds, no breaking seal, no pinned scene: the letter arrives open and readable, the page scrolls
     straight through it. As it rises into view the paper settles, then the signature writes itself once
     and the House's seal is pressed at its foot. Reduced motion: it simply stands, signed and sealed. */
  if (!lt) return;
  if (reduced || !("IntersectionObserver" in window)) { lt.classList.add("lt-in", "lt-signed"); return; }
  lt.classList.add("lt-calm");
  var paper = lt.querySelector("[data-lt-paper]"), foot = lt.querySelector(".lt-foot");
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      if (e.target === paper) lt.classList.add("lt-in");
      if (e.target === foot) setTimeout(function () { lt.classList.add("lt-signed"); }, 250);
      seen.unobserve(e.target);
    });
  }, { threshold: .18, rootMargin: "0px 0px -8% 0px" });
  if (paper) seen.observe(paper); if (foot) seen.observe(foot); else lt.classList.add("lt-signed");
})();
/* v33.17 — what the early saw: the bars rise, the figures count, the multiple climbs */
(function () {
  "use strict";
  var cards = [].slice.call(document.querySelectorAll("[data-rt-card]"));
  if (!cards.length) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fmt(n, cur, final) {
    if (cur === "₦") { if (n >= 1000) { var b = n / 1000; return "₦" + (final ? (Math.round(b * 10) / 10).toString().replace(/\.0$/, "") : b.toFixed(2)) + " billion"; } return "₦" + Math.round(n) + " million"; }
    if (n >= 1e6 && final) return "US$" + (Math.round(n / 1e5) / 10).toString().replace(/\.0$/, "") + " million";
    return "US$" + Math.round(n).toLocaleString("en-US");
  }
  function count(el, to, ms, delay, f, done) {
    setTimeout(function () {
      var t0 = performance.now();
      (function step(t) { var p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); f(el, to * e, p >= 1); if (p < 1) requestAnimationFrame(step); else if (done) done(); })(t0);
    }, delay);
  }
  function play(c) {
    c.classList.add("is-in");
    if (reduced) return;
    c.querySelectorAll("[data-rt-count]").forEach(function (el, i) {
      var to = +el.getAttribute("data-rt-count"), cur = el.getAttribute("data-rt-cur"), fin = el.textContent;
      count(el, to, i ? 2200 : 1500, i ? 700 : 0, function (e, v, end) { e.textContent = end ? fin : fmt(v, cur, false); });
    });
    var m = c.querySelector("[data-rt-mult]"), mv = +m.getAttribute("data-rt-mult"), pc = c.querySelector("[data-rt-pct]"), pv = +pc.getAttribute("data-rt-pct");
    count(m, mv, 2200, 700, function (e, v, end) { e.textContent = (end ? mv : Math.max(1, v)).toFixed(1) + "×"; });
    count(pc, pv, 2200, 700, function (e, v) { e.textContent = "+" + Math.round(v) + "%"; });
  }
  // v40: the Reserve button's gold flood is measured to its width, as everywhere else on the site
  var cta = document.querySelector(".hs-cta");
  function flood() { var o = cta && cta.querySelector(".rl-btn-orb"); if (o && o.offsetWidth) cta.style.setProperty("--flood", (2.3 * cta.offsetWidth / o.offsetWidth).toFixed(2)); }
  flood(); window.addEventListener("resize", flood); window.addEventListener("load", flood);
  // v40: the cards answer the hand: they lean toward the pointer, a soft light follows it across the
  // glass and along the gold edge, and the photograph behind drifts the other way (mouse only)
  if (!reduced) cards.forEach(function (c) {
    var raf = 0, tx = .5, ty = .5, cx = .5, cy = .5, on = false;
    function frame() {
      cx += (tx - cx) * .14; cy += (ty - cy) * .14;
      c.style.setProperty("--mx", (cx * 100).toFixed(2) + "%"); c.style.setProperty("--my", (cy * 100).toFixed(2) + "%");
      c.style.setProperty("--px", ((cx - .5) * 2).toFixed(3)); c.style.setProperty("--py", ((cy - .5) * 2).toFixed(3));
      c.style.setProperty("--rx", ((.5 - cy) * 7).toFixed(2) + "deg"); c.style.setProperty("--ry", ((cx - .5) * 9).toFixed(2) + "deg");
      raf = (on || Math.abs(tx - cx) + Math.abs(ty - cy) > .002) ? requestAnimationFrame(frame) : 0;
    }
    c.addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; var r = c.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; on = true; c.classList.add("is-hover"); if (!raf) raf = requestAnimationFrame(frame); });
    c.addEventListener("pointerleave", function () { tx = ty = .5; on = false; c.classList.remove("is-hover"); if (!raf) raf = requestAnimationFrame(frame); });
  });
  if (!("IntersectionObserver" in window)) { cards.forEach(function (c) { c.classList.add("is-in"); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { play(e.target); io.unobserve(e.target); } }); }, { threshold: .3 });
  cards.forEach(function (c) { io.observe(c); });
})();
/* v84 (16 Dec, Adewale: "I enter the House, I see the houses, I see the numbers grow, and I go on"): the early-buyer figures
   live on the Lucrezia and Giuliano cards. When the House's line is laid (the cards turn .is-live) the figures count up once;
   the fine print under the deck shows with them. Reduced motion: the final figures simply stand. */
(function () {
  "use strict";
  var grows = [].slice.call(document.querySelectorAll("[data-grow]"));
  if (!grows.length) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches, fine = document.querySelector("[data-lo-fine]");
  function money(n, cur, final) {
    if (cur === "₦") { if (n >= 1000) { var b = n / 1000; return "₦" + (final ? (Math.round(b * 10) / 10).toString().replace(/\.0$/, "") : b.toFixed(2)) + " billion"; } return "₦" + Math.round(n) + " million"; }
    if (n >= 1e6 && final) return "US$" + (Math.round(n / 1e5) / 10).toString().replace(/\.0$/, "") + " million";
    return "US$" + Math.round(n).toLocaleString("en-US");
  }
  function run(g) {
    if (g.__done) return; g.__done = true; g.classList.add("is-on");
    var cur = g.getAttribute("data-cur"), from = +g.getAttribute("data-from"), to = +g.getAttribute("data-to"), mult = +g.getAttribute("data-mult"), pct = +g.getAttribute("data-pct");
    var eT = g.querySelector("[data-g-to]"), eM = g.querySelector("[data-g-mult]"), eP = g.querySelector("[data-g-pct]");
    if (reduced) return;
    var t0 = performance.now() + 350, ms = 1700;
    (function step(t) {
      var p = Math.max(0, Math.min(1, (t - t0) / ms)), e = 1 - Math.pow(1 - p, 3), end = p >= 1;
      eT.textContent = money(from + (to - from) * e, cur, end);
      eM.textContent = (end ? mult : Math.max(1, 1 + (mult - 1) * e).toFixed(1)) + "×";
      eP.textContent = "+" + Math.round(pct * e) + "%";
      if (!end) requestAnimationFrame(step);
    })(performance.now());
  }
  grows.forEach(function (g) {
    var card = g.closest(".lo-card5"); if (!card) return;
    if (!reduced) { var eT = g.querySelector("[data-g-to]"), eM = g.querySelector("[data-g-mult]"), eP = g.querySelector("[data-g-pct]");
      eT.textContent = money(+g.getAttribute("data-from"), g.getAttribute("data-cur"), true); eM.textContent = "1.0×"; eP.textContent = "+0%"; }
    var check = function () { var live = card.classList.contains("is-live"); if (fine) fine.classList.toggle("is-on", live); if (live) run(g); };
    new MutationObserver(check).observe(card, { attributes: true, attributeFilter: ["class"] }); check();
  });
})();
