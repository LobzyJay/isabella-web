/* ==========================================================================
   v43 (10 Dec) — EVERY "RESERVE A UNIT" ARRIVES THE SAME WAY
   Any link to the reservation (#register or #plate), wherever it sits — the nav, a residence, the watch,
   the map, the letter, the film — is taken here. From close by, the page simply glides down to it. From
   far away it does not race through every scene between: a veil of the same dusk falls with the crest
   and the words "Reserve a Unit", the page is set at the form behind it, and the veil lifts like a
   curtain as the reservation card rises into place. A unit chosen on the way (a residence's own button)
   is already filled in, because those buttons set the form before the page moves.
   landing.js hands its own anchor clicks to window.IsaReserveGo; links made later by the scenes are
   caught here by one listener on the document.
   ========================================================================== */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var busy = false, veil = null;

  function target() { return document.getElementById("plate") || document.getElementById("register"); }
  // the section's place in the page itself, not where an entrance transform has it drawn for now
  function yOf(el) { var y = 0, e = el; while (e) { y += e.offsetTop; e = e.offsetParent; } return Math.max(0, Math.round(y)); }
  function jump(y) {
    var l = window.lenis;
    if (l && l.scrollTo) l.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
    if (window.ScrollTrigger) window.ScrollTrigger.update();
  }
  function build() {
    if (veil) return veil;
    veil = document.createElement("div");
    veil.className = "rg-veil"; veil.setAttribute("aria-hidden", "true");
    veil.innerHTML = '<div class="rg-in"><img class="rg-crest" src="assets/house/sujimoto-crest.webp" alt="" width="72" height="71">' +
      '<span class="rg-k">Isabella de’ Medici</span><span class="rg-h">Reserve a <em>Unit</em></span><i class="rg-rule"></i></div>';
    document.body.appendChild(veil);
    return veil;
  }
  function arrive(el) {
    var sec = target();
    if (sec) { sec.classList.remove("rg-arrive"); void sec.offsetWidth; sec.classList.add("rg-arrive"); setTimeout(function () { sec.classList.remove("rg-arrive"); }, 1800); }
    // a pointer and a keyboard can start typing at once; a phone keeps its keyboard down until asked
    if (fine) setTimeout(function () { var f = document.getElementById("rfName"); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} }, 700);
  }

  function go(link) {
    var el = target(); if (!el || busy) return;
    var y = yOf(el), l = window.lenis, now = l ? l.scroll : window.scrollY, far = Math.abs(y - now) > window.innerHeight * 1.6;
    if (reduced || !l) { jump(y); arrive(); return; }
    if (!far) { busy = true; l.scrollTo(y, { duration: 1.3, easing: function (t) { return 1 - Math.pow(1 - t, 3); }, onComplete: function () { busy = false; var y2 = yOf(el); if (Math.abs(l.scroll - y2) > 3) l.scrollTo(y2, { duration: .5 }); arrive(); } }); setTimeout(function () { busy = false; }, 2200); return; }
    busy = true;
    var v = build();
    v.classList.remove("is-off"); void v.offsetWidth; v.classList.add("is-on");
    setTimeout(function () {
      jump(yOf(el));
      // let the scenes settle at their new place behind the veil, then lift it
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        jump(yOf(el));
        setTimeout(function () {
          v.classList.add("is-off"); arrive();
          setTimeout(function () { v.classList.remove("is-on", "is-off"); busy = false; }, 1100);
        }, 160);
      }); });
    }, 720);
  }
  window.IsaReserveGo = go;

  // links the scenes write later (a residence's button, the watch, the map, the letter) are caught here
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href="#register"], a[href="#plate"]');
    if (!a) return;
    e.preventDefault(); go(a);
  });
})();
