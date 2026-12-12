/* THE HEADER (v33): the blurred backing and gold hairline fade in over the first 160px of scroll,
   as on the designer's board. Also keeps the menu button's aria-expanded in step. */
(function () {
  "use strict";
  var nav = document.getElementById("nav"), burger = document.getElementById("burger");
  if (!nav) return;
  var last = -1, ticking = false;
  // the slim band once the page is moving; the scenes below always lay out under the slim height
  var compact = false;
  function slim() { return window.innerWidth <= 860 ? 64 : 72; }
  function publish() { var h = slim(); nav.setAttribute("data-navh", h); document.documentElement.style.setProperty("--nav-h", h + "px"); }
  publish(); window.addEventListener("resize", publish);
  function paint() {
    ticking = false; var y = window.scrollY, k = Math.min(1, Math.max(0, y / 160));
    if (k !== last) { last = k; nav.style.setProperty("--nx", k.toFixed(3)); }
    var c = y > 120; if (c !== compact) { compact = c; nav.classList.toggle("is-compact", c); setTimeout(flood, 600); }
    // v47 (GMD, through Adewale): the bar no longer steps aside as you scroll. It stays with you, and tucks
    // away only after a few seconds in which the reader does nothing; any touch, wheel, key or pointer brings it back.
    lastY = y;
    var menuOpen = burger && burger.classList.contains("open");
    if (y < 160 || menuOpen) away(false);
  }
  var IDLE = 4500, idleT = 0, lastWake = 0;
  function rest() {
    var menuOpen = burger && burger.classList.contains("open");
    if (window.scrollY < 160 || menuOpen || pinned || nav.matches(":hover") || nav.contains(document.activeElement)) { idleT = setTimeout(rest, IDLE); return; }
    away(true);
  }
  function wake() {
    var now = Date.now(); if (now - lastWake < 150 && !isAway) return; lastWake = now;
    away(false); clearTimeout(idleT); idleT = setTimeout(rest, IDLE);
  }
  ["wheel", "touchstart", "touchmove", "pointerdown", "pointermove", "keydown"].forEach(function (ev) { window.addEventListener(ev, wake, { passive: true }); });
  var lastY = window.scrollY, isAway = false, pinned = false;
  // v51 (12 Dec, Adewale): on desktop the bar always shows; only phones and small tablets let it tuck away
  function desktop() { return window.innerWidth > 860; }
  window.addEventListener("resize", function () { if (desktop()) away(false); });
  function away(v) { if (v && desktop()) v = false; if (v === isAway) return; isAway = v; nav.classList.toggle("is-away", v); document.documentElement.classList.toggle("nx-away", v); }
  // a small gold tab stays at the top edge while the bar is away: touch it to bring the bar back
  var tab = document.createElement("button"); tab.type = "button"; tab.className = "nx-tab"; tab.setAttribute("aria-label", "Show the menu bar");
  tab.innerHTML = "<i></i>"; document.body.appendChild(tab);
  tab.addEventListener("click", function () { away(false); });
  tab.addEventListener("pointerenter", function () { away(false); });
  nav.addEventListener("focusin", function () { away(false); });
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
  paint();
  idleT = setTimeout(rest, IDLE);   // a reader who never touches the page still gets the bar back on any input
  // the jewel button's flood size (as in assets/release.css)
  function flood() { var b = nav.querySelector(".rl-btn"), o = b && b.querySelector(".rl-btn-orb"); if (o && o.offsetWidth) b.style.setProperty("--flood", (2.3 * b.offsetWidth / o.offsetWidth).toFixed(2)); }
  flood(); window.addEventListener("load", flood); window.addEventListener("resize", flood);
  if (burger) burger.addEventListener("click", function () { setTimeout(function () { burger.setAttribute("aria-expanded", burger.classList.contains("open") ? "true" : "false"); }, 0); });
})();
