/* ==========================================================================
   v33.20 — ISABELLA TYPE, in motion. Runs on every page, after the page's own scripts.
   1. Gilded accents: each blackletter (MC) accent word is gilded in its own colour; light runs
      across it once as it comes into view, and on a hover or under a finger the light follows
      the pointer across the word.
   2. Inner pages only: headings set themselves word by word, and their spacing settles, as they
      arrive. (The home page's sections already choreograph their own headings.)
   ========================================================================== */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sub = document.body.classList.contains("sub");
  var io = "IntersectionObserver" in window;

  function lighten(rgb, k) {
    var m = rgb.match(/\d+(\.\d+)?/g); if (!m) return "#fff1cf";
    var c = m.slice(0, 3).map(function (v) { v = +v; return Math.round(v + (255 - v) * k); });
    return "rgb(" + c.join(",") + ")";
  }
  // which accents can take the gilding: blackletter, plain text only, not already foiled, not in SVG
  function candidates(root) {
    return Array.prototype.filter.call((root || document).querySelectorAll("em, .op-acc, .ix-acc"), function (e) {
      if (e.classList.contains("ix-gild") || e.closest("svg") || e.children.length) return false;
      if (e.closest("[data-hx-split], .hx-c, .cl-face, .lo-deck, [aria-hidden='true']")) return false;
      var cs = getComputedStyle(e);
      if (!/(^|,)\s*"?MC"?\s*(,|$)/.test(cs.fontFamily)) return false;
      if ((cs.webkitBackgroundClip || cs.backgroundClip) === "text") return false;
      if (cs.color === "rgba(0, 0, 0, 0)" || cs.color === "transparent") return false;
      return true;
    });
  }
  function gild(e) {
    var c = getComputedStyle(e).color;
    e.style.setProperty("--gx-c", c); e.style.setProperty("--gx-hi", lighten(c, .7));
    e.classList.add("ix-gild");
    // under a cursor or a finger the light follows it across the word
    function at(x) { var r = e.getBoundingClientRect(); var f = Math.max(0, Math.min(1, (x - r.left) / (r.width || 1))); e.style.setProperty("--gx-x", ((1.3 - f) / 1.6 * 100).toFixed(1) + "%"); }
    e.addEventListener("pointerenter", function (ev) { e.classList.add("is-touch"); at(ev.clientX); });
    e.addEventListener("pointermove", function (ev) { at(ev.clientX); });
    e.addEventListener("pointerleave", function () { e.classList.remove("is-touch"); e.style.removeProperty("--gx-x"); });
    e.addEventListener("touchstart", function (ev) { e.classList.add("is-touch"); at(ev.touches[0].clientX); }, { passive: true });
    e.addEventListener("touchmove", function (ev) { at(ev.touches[0].clientX); }, { passive: true });
    e.addEventListener("touchend", function () { setTimeout(function () { e.classList.remove("is-touch"); e.style.removeProperty("--gx-x"); }, 500); }, { passive: true });
    if (reduced || !io) { e.classList.add("is-lit"); return; }
    lightIO.observe(e);
  }
  // light runs across once on arrival, and again each time the word comes back
  var lightIO = io ? new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      var e = en.target;
      if (en.isIntersecting && en.intersectionRatio > .5) { if (!e.classList.contains("is-touch")) e.classList.add("is-lit"); }
      else if (!en.isIntersecting) e.classList.remove("is-lit");
    });
  }, { threshold: [0, .5, 1] }) : null;

  function scan() { candidates().forEach(gild); }

  // inner pages: headings set themselves word by word
  function settle() {
    if (!sub || reduced || !io) return;
    var hs = document.querySelectorAll("main h1, main h2, section h1, section h2, .sec-title");
    var seen = io && new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); seen.unobserve(en.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    Array.prototype.forEach.call(hs, function (h) {
      if (h.dataset.ixDone) return; h.dataset.ixDone = 1;
      var i = 0;
      (function walk(n) {
        Array.prototype.slice.call(n.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var parts = c.textContent.split(/(\s+)/); var frag = document.createDocumentFragment();
            parts.forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; } var s = document.createElement("span"); s.className = "ix-w"; s.style.setProperty("--i", i++); s.textContent = w; frag.appendChild(s); });
            n.replaceChild(frag, c);
          } else if (c.nodeType === 1 && c.tagName === "EM") { c.classList.add("ix-w"); c.style.setProperty("--i", i++); }
          else if (c.nodeType === 1 && c.tagName !== "BR") walk(c);
        });
      })(h);
      h.classList.add("ix-settle"); seen.observe(h);
    });
  }

  function start() {
    settle(); scan();
    // the home page builds some cards later (the clock, the collection, the plate): look again as they appear
    if ("MutationObserver" in window) {
      var t = 0;
      new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 250); }).observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else window.addEventListener("load", start);
})();
