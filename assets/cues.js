/* v76 (15 Dec, review fixes): the scroll cue (assets/cues.css).
   data-sc-cue="top"    the hero: shown at the top of the page, gone as soon as the reader scrolls (back when they return)
   data-sc-cue="scene"  a pinned scene: shown while its host section is pinned and still at its first 4%, then gone
   The amenities cue (.am-scroll) is driven by that scene's own timeline instead. */
(function () {
  "use strict";
  var cues = [].slice.call(document.querySelectorAll("[data-sc-cue]"));
  if (!cues.length) return;
  var html = document.documentElement, ticking = false;
  function y() { return window.lenis && typeof window.lenis.scroll === "number" ? window.lenis.scroll : (window.scrollY || window.pageYOffset || 0); }
  function update() {
    ticking = false;
    var sy = y(), vh = window.innerHeight, waiting = html.classList.contains("op-on");
    cues.forEach(function (c) {
      var mode = c.getAttribute("data-sc-cue"), on = false;
      if (mode === "top") on = !waiting && sy < 40;
      else {
        var host = c.closest("section"); if (!host) return;
        var r = host.getBoundingClientRect(), run = Math.max(1, r.height - vh);
        on = r.top <= 2 && r.bottom >= vh - 2 && (-r.top) / run < .04;
      }
      c.classList.toggle("is-on", on);
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", req, { passive: true });
  window.addEventListener("op:go", function () { setTimeout(req, 2000); }, { once: true });
  var iv = setInterval(update, 400); setTimeout(function () { clearInterval(iv); }, 6000);   // the opening has no scroll event of its own
  update();
})();
