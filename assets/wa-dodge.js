/* v101 (19 Dec, Adewale): the floating WhatsApp bubble never sits on a button. While any button or link would be
   under it (a Reserve a Unit, See the building, Back/Next ...), it fades out and stops taking taps; it returns
   as soon as the way is clear. */
(function () {
  var fab = document.getElementById("waFab"); if (!fab) return;
  var raf = 0, hidden = false;
  function check() {
    raf = 0;
    /* v102 (19 Dec, Adewale): the bubble waits until the reader has left the opening (the journey) */
    var hero = document.getElementById("journey"), inHero = hero ? hero.getBoundingClientRect().bottom > innerHeight * .5 : scrollY < innerHeight;
    fab.classList.toggle("is-waiting", inHero);
    var r = fab.getBoundingClientRect(); if (!r.width) return;
    var pad = 8, hit = false, els = document.querySelectorAll("a, button, [role=button]");
    for (var i = 0; i < els.length && !hit; i++) {
      var e = els[i]; if (e === fab || fab.contains(e)) continue;
      var b = e.getBoundingClientRect(); if (!b.width || !b.height) continue;
      if (b.right < r.left - pad || b.left > r.right + pad || b.bottom < r.top - pad || b.top > r.bottom + pad) continue;
      var s = getComputedStyle(e); if (s.visibility === "hidden" || +s.opacity < .2 || s.pointerEvents === "none") continue;
      hit = true;
    }
    if (hit !== hidden) { hidden = hit; fab.classList.toggle("is-dodging", hit); }
  }
  function req() { if (!raf) raf = requestAnimationFrame(check); }
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", req);
  document.addEventListener("transitionend", req, true);
  setInterval(req, 700);
  req();
})();
