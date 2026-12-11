/* ==========================================================================
   SCENE 02 (v33) — THE HANDOVER: "Ready to rewrite history again?"
   One GSAP timeline scrubbed by the page scroll while the scene is pinned, on
   the designer's own keyframes (p = 0…100 across the pin):
     camera   p 0–14 close on the seal, turned −25° so it stands upright · 14–42 turns
              upright and pulls back to the whole photograph (their cubic-bezier(.45,0,.2,1))
     seal     p 0–14 falls 270px (in its own frame) onto the card
     photo    p 12–30 fades in · ground p 24–36 · tiles p 28+3i → 36+3i · hint p 10–16
   Additions: the gold ring as the seal lands, the figures counting up, the Return rule
   drawn in, the Within list arriving one by one.
   Wide screens: the designer's 1440 × 900 canvas, scaled to sit under the header.
   Phones: the seal and the hands pinned (geometry computed here), the tiles after.
   Reduced motion or no GSAP: the closing composition, still (.is-static).
   ========================================================================== */
(function () {
  "use strict";
  var sec = document.querySelector("[data-hv]");
  if (!sec) return;
  var $ = function (s) { return sec.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(sec.querySelectorAll(s)); };

  // the jewel button's flood size (release.css)
  function flood() { $$(".rl-btn").forEach(function (b) { var o = b.querySelector(".rl-btn-orb"); if (o && o.offsetWidth) b.style.setProperty("--flood", (2.3 * b.offsetWidth / o.offsetWidth).toFixed(2)); }); }

  var sticky = $(".hv-sticky"), stage = $("[data-hv-stage]"), comp = $("[data-hv-comp]"), cam = $("[data-hv-cam]");
  var photo = $("[data-hv-photo]"), cs = $("[data-hv-cs]"), seal = $("[data-hv-seal]"), ring = $("[data-hv-ring]"), text = $("[data-hv-text]"), hint = $("[data-hv-hint]");
  var bloom = $("[data-hv-bloom]"), BLOOM = .6;
  // the dive stops where the seal is held up to the eye: a little under half the screen (assets/building.js picks it up there)
  function sealPx() { return Math.round(Math.min(window.innerWidth, window.innerHeight) * .46); }
  window.HV_DIVE = { sealPx: sealPx, bloom: BLOOM, rot: 25 };
  var bento = $("[data-hv-bento]"), tiles = $$(".hv-tile"), counts = $$("[data-hv-count]"), rule = $("[data-hv-rule]"), amItems = $$(".hv-am li");
  var phoneMQ = window.matchMedia("(max-width: 860px), (max-aspect-ratio: 4/5)");

  /* ---------- layout: the designer's canvas on wide screens; the pinned seal and the tiles after it on phones ---------- */
  var pin = null;
  function layout() {
    var phone = phoneMQ.matches;
    if (phone && !pin) {   // wrap the sticky part in its own pin, and let the tiles follow it
      pin = document.createElement("div"); pin.className = "hv-pin";
      sec.insertBefore(pin, sticky); pin.appendChild(sticky); sec.appendChild(bento);
    } else if (!phone && pin) {
      sec.insertBefore(sticky, pin); pin.remove(); pin = null; stage.appendChild(bento);
    }
    var vw = sticky.clientWidth, vh = sticky.clientHeight, navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 104;
    if (!phone) {
      var k = Math.min(vw / 1440, (vh - navH) / (900 - 104)), L = (vw - 1440 * k) / 2, T = navH - 104 * k;
      stage.style.transform = "translate(" + L.toFixed(1) + "px," + T.toFixed(1) + "px) scale(" + k.toFixed(4) + ")";
      // the centre of the screen, in the canvas: where the camera dives into the seal at the end
      return { phone: false, cx: 720, cy: 450, sx: 1022.1, sy: 492.3, z: 1.78, drop: 270, k: k, mx: (vw / 2 - L) / k, my: (vh / 2 - T) / k, dive: sealPx() / (102.1 * k) };
    }
    stage.style.transform = "none";
    // the photograph a little wider than the screen, the seal on the vertical centre line, just above the middle
    var pw = vw * 1.12, ph = pw * 2184 / 1760, sw = pw * 102.1 / 940;
    var sx = vw / 2, sy = navH + (vh - navH) * .47;
    var pl = sx - pw * (431 + 51.05) / 940, pt = sy - ph * (531.2 + 51.05) / (940 * 2184 / 1760);
    sticky.style.setProperty("--pw", pw.toFixed(1) + "px"); sticky.style.setProperty("--pl", pl.toFixed(1) + "px"); sticky.style.setProperty("--pt", pt.toFixed(1) + "px");
    sticky.style.setProperty("--sx", sx.toFixed(1) + "px"); sticky.style.setProperty("--sy", sy.toFixed(1) + "px"); sticky.style.setProperty("--sw", sw.toFixed(1) + "px");
    return { phone: true, cx: vw / 2, cy: navH + (vh - navH) / 2, sx: sx, sy: sy, z: Math.min(vw, vh) * .46 / sw, drop: vh * .28 / (Math.min(vw, vh) * .46 / sw) };   // v33.19: a shorter fall, so the seal is in sight as the scene arrives
  }
  var G = layout();
  flood();

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !window.gsap || !window.ScrollTrigger) {
    sec.classList.add("is-static");
    if (seal) seal.style.transform = "rotate(25deg)";
    comp.style.transform = "translate(" + G.sx + "px," + G.sy + "px)";
    return;
  }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);

  /* ---------- the timeline, in the designer's percent ---------- */
  var tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
  var drop = function (a) { var d = G.drop, r = 25 * Math.PI / 180; return a === "x" ? d * Math.sin(r) : -d * Math.cos(r); };   // "rotate(25deg) translate(0,−270px)"
  tl.fromTo(comp, { x: function () { return G.cx; }, y: function () { return G.cy; } }, { x: function () { return G.sx; }, y: function () { return G.sy; }, duration: 28, ease: "power2.inOut" }, 14);
  tl.fromTo(cam, { rotation: -25, scale: function () { return G.z; }, transformOrigin: "0 0" }, { rotation: 0, scale: 1, duration: 28, ease: "power2.inOut" }, 14);
  tl.fromTo(seal, { rotation: 25, x: function () { return drop("x"); }, y: function () { return drop("y"); } }, { rotation: 25, x: 0, y: 0, duration: 14, ease: "power3.out" }, 0);
  tl.fromTo(seal, { opacity: G.phone ? .55 : 0 }, { opacity: 1, duration: G.phone ? 1.6 : 3 }, 0);   // it appears as it falls (never peeking under the header as the scene arrives)
  tl.fromTo(ring, { scale: .9, opacity: 0 }, { scale: 1, opacity: 1, duration: .6 }, 13.4);
  tl.to(ring, { scale: 3.4, opacity: 0, duration: 9, ease: "power2.out" }, 14);
  tl.fromTo([photo, cs], { opacity: 0 }, { opacity: 1, duration: 18 }, 12);
  tl.fromTo(hint, { opacity: 1 }, { opacity: 0, duration: 6 }, 10);
  if (!G.phone) {
    tl.fromTo(text, { opacity: 0 }, { opacity: 1, duration: 12 }, 24);
    // v34: the panel itself arrives with its figures; before that the seal has the screen to itself
    tl.fromTo(bento, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 6, ease: "power2.out" }, 27);
    tiles.forEach(function (t, i) { tl.fromTo(t, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 8 }, 28 + 3 * i); });
    // the figures count up as their tiles arrive; the Return rule draws in; the Within list arrives one by one
    counts.forEach(function (c) {
      var t = c.closest(".hv-tile"), i = tiles.indexOf(t), to = +c.getAttribute("data-hv-count"), o = { v: 0 };
      tl.fromTo(o, { v: 0 }, { v: to, duration: 12, ease: "power2.out", onUpdate: function () { c.textContent = Math.round(o.v); } }, 28 + 3 * i + 1);
    });
    tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 10, ease: "power2.out" }, 38);
    if (amItems.length) tl.fromTo(amItems, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 5, stagger: 1.6, ease: "power2.out" }, 41);
  }
  /* v34 (2 Dec): no dive into the seal any more. The scene rests on its finished composition, then the page simply
     scrolls on like any other; the next page (#building) brings the tower up as it arrives. */
  tl.to({}, { duration: 1 }, G.phone ? 99 : 69);

  tl.progress(1).progress(0);
  ST.create({
    trigger: pin || sec, start: "top top", end: "bottom bottom",
    scrub: .6, animation: tl, invalidateOnRefresh: true,
    onRefreshInit: function () { G = layout(); },
    onRefresh: function () { var p = tl.progress(); tl.progress(1).progress(p); flood(); }
  });
  ST.create({ trigger: sec, start: "top bottom", end: "bottom top", onToggle: function (self) { sec.classList.toggle("is-live", self.isActive); } });

  /* phones: the tiles arrive as they scroll in, with their figures */
  if (G.phone) {
    tiles.forEach(function (t) {
      gsap.fromTo(t, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: .9, ease: "power3.out", scrollTrigger: { trigger: t, start: "top 88%" } });
      var c = t.querySelector("[data-hv-count]");
      if (c) { var to = +c.getAttribute("data-hv-count"), o = { v: 0 }; gsap.to(o, { v: to, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: t, start: "top 85%" }, onUpdate: function () { c.textContent = Math.round(o.v); } }); }
    });
    gsap.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "power2.out", scrollTrigger: { trigger: rule, start: "top 85%" } });
  }
})();
