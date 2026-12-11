/* ==========================================================================
   THE OPENING (v33): the designer's seal loader. The choreography is pure CSS
   (assets/opening.css); it holds on its first frame until the page is loaded and on
   screen (the head script adds .op-go), then plays its 3.3s. This script only
     · aims the seal's flight at the header wordmark (--op-x / --op-y)
     · hands over to the hero at 2.3s, as the ground begins to fade: the page
       unlocks, the header fades in under the arriving seal, and the hero's
       viewfinder opens and ISABELLA writes itself in (HX.open)
     · tidies up at 3.3s
   If this script arrives late (a slow line), it catches up on the same clock.
   ========================================================================== */
(function () {
  "use strict";
  var html = document.documentElement, op = document.querySelector("[data-op]"), HX = window.HX, lenis = window.lenis;
  var HAND = 3300, END = 4300;   // v33.25: a second longer, so the house line and Hotel · Residences · Apartments can be read

  function handOver() {
    html.classList.remove("op-on"); window.ISA_OP = false;
    if (lenis && lenis.start) lenis.start();
    if (HX) HX.open();
  }
  // a link straight to a section (#register, #amenities…) goes there without the opening; any other "#" (a host's own) does not count
  var target = null;
  try { target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; } catch (e) {}
  if (!op || !html.classList.contains("op-play") || target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    html.classList.remove("op-play", "op-go"); if (op) op.hidden = true; handOver(); return;
  }
  if (lenis && lenis.stop) lenis.stop();

  // aim the flight: from the centre of the screen to the centre of the wordmark
  var seal = op.querySelector(".op-seal"), logo = document.querySelector("#nav .brand img");
  function aim() {
    if (!logo || !logo.offsetWidth) return;
    var r = logo.getBoundingClientRect();
    seal.style.setProperty("--op-x", (r.left + r.width / 2 - window.innerWidth / 2).toFixed(1) + "px");
    seal.style.setProperty("--op-y", (r.top + r.height / 2 - window.innerHeight / 2).toFixed(1) + "px");
  }
  aim(); window.addEventListener("resize", aim, { passive: true });

  // the CSS choreography starts when the head script adds .op-go (page loaded and on screen); the timers run on that clock
  function begin() {
    var since = performance.now() - (window.ISA_OP_T0 || performance.now());
    setTimeout(handOver, Math.max(0, HAND - since));
    setTimeout(function () { html.classList.remove("op-play", "op-go"); op.hidden = true; window.removeEventListener("resize", aim); }, Math.max(0, END - since) + 60);
  }
  if (window.ISA_OP_T0) begin(); else window.addEventListener("op:go", begin, { once: true });
})();
