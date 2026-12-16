/* ==========================================================================
   SCENE 05 (v33.19) — THE COLLECTION: six residences, one address.
   The tower is the index. Six floors stand on a gold spine, studio at the foot, penthouse at the
   crown; as the scene scrolls a gem climbs the spine and each residence opens in turn:
   the photograph draws back like a curtain, the name sets in, the price rolls up.
   Hotel apartments (4) and residences (2) are told apart by colour and by the two tabs.
   One list of residences (the [data-rl-data] JSON) feeds this, the clock, the floor plate and the form.
   v39 (9 Dec): THE TOUR. Once the scene is on screen and the reader is still, each residence holds for
   a few breaths (its photographs taking turns), then the page glides on to the next one. The moment
   the reader scrolls, swipes or presses a key the glide lets go and the scroll is theirs again; when
   they stop, the residence they stopped on holds afresh before the tour moves on. It rests at the
   penthouse. Hovering the price card holds it; a Pause control stops it; reduced motion: off.
   Palette: deep ocean navy (assets/suites.css), meeting the wine softly above and below (--su-in/--su-out).
   ========================================================================== */
(function () {
  "use strict";
  var sec = document.querySelector("[data-su]");
  if (!sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || sec).querySelectorAll(s)); };
  var SITE = JSON.parse((document.querySelector("[data-rl-data]") || { textContent: '{"units":[]}' }).textContent);
  var CL = {}; try { CL = JSON.parse((document.querySelector("[data-cl-data]") || { textContent: "{}" }).textContent); } catch (e) {}
  var U = SITE.units || []; if (!U.length) return;
  var DEP = SITE.deposit || 50000, DEPP = SITE.depositPct || .3, RISE = SITE.riseAtGroundbreaking || .3;
  var ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
  var usd = function (n) { return "US$" + Math.round(n).toLocaleString("en-US"); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var grp = function (u) { return u.group || (/residence/i.test(u.kind) ? "residence" : "hotel"); };
  var LINE = {
    "studio": "The first key to the tower. Furnished, managed and let by the hotel.",
    "one-bedroom": "A suite with its own dressing room, kept full by a five-star hotel.",
    "two-bedroom": "Room for family and guests, with the hotel’s service at the door.",
    "three-bedroom": "A private residence of 220 m², made to be lived in, with the waterfront beyond.",
    "four-bedroom": "Six hundred square metres above Lagos. The collection’s final word."
  };
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var tower = $("[data-su-tower]"), photo = $("[data-su-photo]"), card = $("[data-su-card]"), gem = $("[data-su-gem]"), bar = $("[data-su-bar]");
  var tabs = $$("[data-su-group]");

  // the floors, crown at the top
  var floors = U.map(function (u, i) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "su-fl " + (grp(u) === "residence" ? "is-res" : "is-hot");
    b.setAttribute("data-i", i); b.setAttribute("aria-label", u.name + ", " + u.kind + ", from " + usd(u.price));
    b.innerHTML = '<span class="su-fl-n">' + ROMAN[i] + '</span><span class="su-fl-t"><b>' + esc(u.short || u.name) + "</b><small>" + u.sqm + " m² · " + usd(u.price) + "</small></span>";
    tower.appendChild(b); return b;
  });

  function holds(u) { return ((CL.holds || {})[u.id] || []).slice(0, 6); }
  function dep(u) { return usd(DEP) + (u.price * DEPP > DEP ? " or " + Math.round(DEPP * 100) + "%" : ""); }
  function title2(n) { var w = n.split(" "), last = w.pop(); return (w.length ? esc(w.join(" ")) + " " : "") + "<em>" + esc(last) + "</em>"; }
  function cardHTML(i) {
    var u = U[i], g = grp(u), up = Math.round(u.price * (1 + RISE) / 1000) * 1000;
    return '<div class="su-c is-' + g + '">' +
      '<div class="su-c-top"><span class="su-num">' + ROMAN[i] + '<small>of ' + ROMAN[U.length - 1] + '</small></span><span class="su-kind">' + (g === "residence" ? "Residence · yours to live in" : "Hotel apartment · managed for you") + "</span></div>" +
      '<h3 class="su-name">' + title2(u.name) + "</h3>" +
      '<p class="su-line">' + esc(LINE[u.id] || u.kind) + "</p>" +
      '<ul class="su-holds">' + holds(u).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
      '<div class="su-fig"><div class="su-fig-a"><span>From</span><b data-su-count="' + u.price + '">' + usd(u.price) + '</b><small>' + u.sqm + ' m²</small></div>' +
      '<div class="su-fig-b"><span>Down payment</span><b>' + dep(u) + '</b><span>Expected at groundbreaking</span><b class="up">' + usd(up) + "</b></div></div>" +
      '<div class="su-acts"><a href="#register" class="rl-btn rl-btn--gold" data-su-reserve="' + esc(u.id) + '" aria-label="Reserve a Unit: ' + esc(u.name) + '"><span class="rl-btn-fill" aria-hidden="true"></span><span class="rl-btn-label">Reserve a Unit</span><span class="rl-btn-orb" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg></span></a>' +
      '<button type="button" class="su-prev" data-su-prev aria-label="Previous residence"' + (i === 0 ? ' disabled aria-disabled="true"' : '') + '><i></i><span>Back</span></button>' +
      '<button type="button" class="su-next" data-su-next aria-label="' + (i < U.length - 1 ? "Next residence" : "Why invest now") + '"><span>' + (i < U.length - 1 ? "Next residence" : "Why invest now") + "</span><i></i></button></div>" +
      '<p class="su-note">Prices as stated by Sujimoto. The groundbreaking figure is a projection, not a guarantee.</p></div>';
  }
  function photoHTML(i) {
    var u = U[i];
    /* v53 (12 Dec, Adewale) — the room's name is ONE caption per residence (.su-p-cap), not one per photograph: the
       photographs cross-fade over 1.4 s, so per-photo captions drew on top of each other ("BATHROOM"/"BEDROOM").
       The label lives on the figure (data-label) and the caption is swapped in sequence: old out, then new in. */
    return '<div class="su-p"><div class="su-pi">' + (u.views || []).map(function (v, k) {
      return '<figure class="su-v' + (k ? "" : " on") + '" data-label="' + esc(v.label) + '"><img src="' + esc(v.src) + '" alt="' + esc(u.name + ", " + v.label) + '" decoding="async"' + (v.pos ? ' style="object-position:' + esc(v.pos) + '"' : "") + "></figure>";
    }).join("") + '<span class="su-p-cap" aria-hidden="true">' + esc(((u.views || [])[0] || {}).label || "") + '</span><span class="su-p-tag">' + esc(u.kind) + '</span><span class="su-p-dots">' + (u.views || []).map(function (s, k) { return "<i" + (k ? "" : ' class="on"') + "></i>"; }).join("") + '</span></div><i class="su-p-shade" aria-hidden="true"></i></div>';
  }
  function flood(root) { $$(".rl-btn", root).forEach(function (b) { var o = b.querySelector(".rl-btn-orb"); if (o && o.offsetWidth) b.style.setProperty("--flood", (2.3 * b.offsetWidth / o.offsetWidth).toFixed(2)); }); }

  /* v53 (12 Dec, Adewale) — the photographs are fetched and decoded when the section nears the viewport (not at page
     load), and kept in PRE, so the first frame of a crossfade is never an undecoded image. */
  var PRE = {}, warmed = false;
  function warm() {
    if (warmed) return; warmed = true;
    U.forEach(function (u) { (u.views || []).forEach(function (v) {
      var im = new Image(); im.decoding = "async"; im.src = v.src; PRE[v.src] = im;
      if (im.decode) im.decode().catch(function () {});
    }); });
  }
  if ("IntersectionObserver" in window) { var wio = new IntersectionObserver(function (en) { if (en.some(function (e) { return e.isIntersecting; })) { warm(); wio.disconnect(); } }, { rootMargin: "1500px 0px" }); wio.observe(sec); }
  else warm();

  var cur = -1;
  function show(i, instant) {
    if (i === cur) return; var dir = i > cur ? 1 : -1; cur = i;
    viewT = 0; autoT = 0;   // v39: each residence starts on its first photograph, and holds afresh
    var u = U[i], g = grp(u);
    floors.forEach(function (f, k) { f.classList.toggle("is-on", k === i); f.classList.toggle("is-past", k < i); f.setAttribute("aria-current", k === i ? "true" : "false"); if (k !== i) f.style.setProperty("--fill", k < i ? 1 : 0); });
    tabs.forEach(function (t) { var on = t.getAttribute("data-su-group") === g; t.classList.toggle("is-on", on); t.setAttribute("aria-selected", on ? "true" : "false"); });
    sec.classList.toggle("is-res", g === "residence");
    // the gem climbs to the floor
    var f = floors[i]; gem.style.transform = "translate(-50%, " + (f.offsetTop + f.offsetHeight / 2) + "px) rotate(45deg)";
    if (tower.scrollWidth > tower.clientWidth + 4) tower.scrollTo({ left: Math.max(0, f.offsetLeft - 16), behavior: instant ? "auto" : "smooth" });
    var oldP = $$(".su-p", photo), tp = document.createElement("div"); tp.innerHTML = photoHTML(i); var nP = tp.firstChild;
    photo.appendChild(nP);
    var oldC = $(".su-c", card), tc = document.createElement("div"); tc.innerHTML = cardHTML(i); var nC = tc.firstChild;
    if (!oldC || !gsap || instant) { card.innerHTML = ""; card.appendChild(nC); flood(nC); oldP.forEach(function (o) { o.remove(); }); return; }
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    oldP.forEach(function (o) { gsap.killTweensOf(o); gsap.killTweensOf($$(".su-pi, .su-p-tag, .su-p-cap, .su-p-dots", o)); });

    /* v53 (12 Dec, Adewale) — THE PHOTOGRAPH: no wipe. The new residence is stacked above the old one and develops
       in place: it fades up while it settles from a slight scale (1.06 → 1) and a soft blur (6px → 0); the old room
       holds, drifts a touch (1 → 1.02) and fades out underneath once the new one is mostly in. Nothing slides.
       It waits until the new photograph is decoded, so there is never an empty frame. The old tag, caption and
       dashes leave first (.25 s) so two labels are never on screen together; the new ones arrive after. Triggered at
       the residence boundary by show(), never scrubbed. */
    var sheet = $(".su-pi", nP), firstImg = $(".su-v.on img", nP), started = false, lab = $$(".su-p-tag, .su-p-cap, .su-p-dots", nP);
    gsap.set(nP, { opacity: 0 });
    if (!calm) gsap.set(sheet, { scale: 1.06, filter: "blur(6px)", transformOrigin: "50% 50%" });
    gsap.set(lab, { opacity: 0 });
    var begin = function () {
      if (started) return; started = true;
      if (nP !== photo.lastElementChild) return;   // a later residence has already taken its place
      oldP.forEach(function (o) {
        gsap.to($$(".su-p-tag, .su-p-cap, .su-p-dots", o), { opacity: 0, duration: .25, ease: "power1.out" });
        if (!calm) gsap.to(o, { scale: 1.02, duration: 1, ease: "power2.out" });
        gsap.to(o, { opacity: 0, duration: calm ? .3 : .5, delay: calm ? 0 : .5, ease: "power1.inOut", onComplete: function () { o.remove(); } });
      });
      gsap.to(nP, { opacity: 1, duration: calm ? .3 : .75, ease: "power1.inOut" });
      if (!calm) gsap.to(sheet, { scale: 1, filter: "blur(0px)", duration: 1, ease: "power3.out", onComplete: function () { gsap.set(sheet, { clearProps: "filter,transform" }); } });
      gsap.to(lab, { opacity: 1, duration: .4, delay: calm ? .15 : .45, ease: "power1.out", stagger: .05, onComplete: function () { gsap.set(lab, { clearProps: "opacity" }); } });
    };
    var ready = firstImg && firstImg.decode ? firstImg.decode() : null;
    if (ready && ready.then) { ready.then(begin, begin); setTimeout(begin, 320); } else begin();

    /* v53 (12 Dec, Adewale) — THE CARD: the frame never moves. Its content fades up and out (.3 s), the new content is
       written into the same frame, then rises in from 14px below with a short stagger (numeral and kicker → name →
       line → chips → price block → buttons → note). Reduced motion: a plain fade, no rise, no stagger. */
    gsap.killTweensOf(oldC); gsap.killTweensOf(oldC.children);
    gsap.to(oldC.children, { opacity: 0, y: calm ? 0 : -10, duration: .3, ease: "power2.in", overwrite: true, onComplete: function () {
      if (i !== cur) return;   // a later residence will do its own swap
      oldC.className = nC.className; oldC.innerHTML = nC.innerHTML; flood(oldC);
      var kids = $$(".su-c > *", card);
      gsap.fromTo(kids, { opacity: 0, y: calm ? 0 : 14 }, { opacity: 1, y: 0, duration: calm ? .25 : .6, stagger: calm ? 0 : .07, delay: calm ? 0 : .08, ease: "power3.out", clearProps: "opacity,transform" });
      if (!calm) $$("[data-su-count]", oldC).forEach(function (b) { var to = +b.getAttribute("data-su-count"), o = { v: to * .85 }; gsap.to(o, { v: to, duration: .9, delay: .35, ease: "power3.out", onUpdate: function () { b.textContent = usd(Math.round(o.v / 1000) * 1000); } }); });
    } });
  }
  // the photographs of a residence take turns while it is on show
  var VIEW = 3400, DWELL = 6800, IDLE = 900, viewT = 0, autoT = 0;
  function nextView() {
    var p = $(".su-p:last-child", photo); if (!p) return;
    var v = $$(".su-v", p); if (v.length < 2) return;
    var k = v.findIndex(function (x) { return x.classList.contains("on"); }), n = (k + 1) % v.length;
    var was = v[k]; was.classList.remove("on"); was.classList.add("was"); v[n].classList.add("on");
    /* v53 (12 Dec, Adewale) — the caption swaps in sequence: the old name fades out completely, then the new one fades in */
    var cap = $(".su-p-cap", p);
    if (cap) { gsap && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? gsap.timeline().to(cap, { opacity: 0, duration: .25, ease: "power1.out", overwrite: true }).add(function () { cap.textContent = v[n].getAttribute("data-label") || ""; }).to(cap, { opacity: 1, duration: .4, ease: "power1.out" })
      : (cap.textContent = v[n].getAttribute("data-label") || ""); }
    clearTimeout(was._t); was._t = setTimeout(function () { was.classList.remove("was"); }, 1600);
    $$(".su-p-dots i", p).forEach(function (d, j) { d.classList.toggle("on", j === n); });
  }

  var st = null;
  function go(i) {
    i = Math.max(0, Math.min(U.length - 1, i));
    if (!st) { show(i); return; }
    var y = st.start + (st.end - st.start) * ((i + .5) / U.length);
    if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: "smooth" });
  }
  floors.forEach(function (f, i) { f.addEventListener("click", function () { go(i); }); });
  tabs.forEach(function (t) { t.addEventListener("click", function () { var g = t.getAttribute("data-su-group"); go(U.findIndex(function (u) { return grp(u) === g; })); }); });
  card.addEventListener("click", function (e) {
    var rv = e.target.closest("[data-su-reserve]");
    if (rv) { var f = document.getElementById("rfInterest"); if (f) { f.value = rv.getAttribute("data-su-reserve"); f.dispatchEvent(new Event("change", { bubbles: true })); } return; }
    if (e.target.closest("[data-su-prev]")) { if (cur > 0) go(cur - 1); return; }
    if (e.target.closest("[data-su-next]")) {
      if (cur < U.length - 1) go(cur + 1);
      else { var w = document.getElementById("why-invest"); if (w) { if (window.lenis) window.lenis.scrollTo(w, { duration: 1.6 }); else w.scrollIntoView({ behavior: "smooth" }); } }
    }
  });

  show(0, true);
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !gsap || !ST) { sec.classList.add("is-static", "is-live"); setInterval(function () { if (sec.classList.contains("is-live")) nextView(); }, 3800); return; }
  gsap.registerPlugin(ST);
  var TOUCH = window.matchMedia("(max-width: 860px), (max-aspect-ratio: 4/5), (pointer: coarse)").matches;
  // the room left above the phone's contact bar, measured rather than guessed
  function mbar() { var b = document.querySelector(".mobile-contact-bar"); var h = b && getComputedStyle(b).display !== "none" ? b.getBoundingClientRect().height : 0; sec.style.setProperty("--mbar", Math.round(h) + "px"); }
  mbar(); window.addEventListener("resize", mbar);
  st = ST.create({
    trigger: sec, start: "top top", end: "bottom bottom", invalidateOnRefresh: true,
    snap: TOUCH && !(window.IsaSteps && window.IsaSteps.on) ? { snapTo: U.map(function (u, k) { return (k + .5) / U.length; }).concat([0, 1]).sort(), duration: { min: .25, max: .55 }, delay: .06, ease: "power2.out", directional: true, inertia: false } : false,
    onUpdate: function (s) {
      var p = s.progress, i = Math.min(U.length - 1, Math.floor(p * U.length * .9999));
      bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      show(i);
      // v33.20: on phones the progress lives in the chosen floor's own tab: a gold thread fills beneath it
      floors[i].style.setProperty("--fill", Math.max(0, Math.min(1, p * U.length - i)).toFixed(3));
    },
    onRefresh: function () { var c = cur; cur = -1; show(Math.max(0, c), true); }
  });
  // v48: on phones each swipe is one residence (assets/steps.js), resting where its own snap point was
  if (window.IsaSteps) window.IsaSteps.add({ sec: sec, stops: function () { return U.map(function (u, k) { return st.start + (st.end - st.start) * (k + .5) / U.length; }); } });
  ST.create({ trigger: sec, start: "top bottom", end: "bottom top", onToggle: function (s) { sec.classList.toggle("is-live", s.isActive); } });
  // the opening: the head and the tower rise as the scene arrives
  gsap.fromTo([$(".su-head"), tower, photo, card], { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: .12, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: sec, start: "top 70%" } });
  window.addEventListener("resize", function () { var f = floors[cur]; if (f) gem.style.transform = "translate(-50%, " + (f.offsetTop + f.offsetHeight / 2) + "px) rotate(45deg)"; });

  // v39 — the meeting with the wine: as the page arrives its top is still wine, clearing to navy as it
  // settles; over its last steps its foot warms back to wine, ready for Why invest
  ST.create({ trigger: sec, start: "top bottom", end: "top top", onUpdate: function (s) { sec.style.setProperty("--su-in", (1 - s.progress).toFixed(3)); } });
  ST.create({ trigger: sec, start: "bottom 160%", end: "bottom bottom", onUpdate: function (s) { sec.style.setProperty("--su-out", s.progress.toFixed(3)); } });

  // v39 — THE TOUR
  var autoBtn = $("[data-su-auto]"), paused = false, hold = false, gliding = false, safety = 0, lastIn = -1e9, lastScroll = -1e9;
  var L = function () { return window.lenis && window.lenis.scrollTo ? window.lenis : null; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  function glideEnd() { gliding = false; clearTimeout(safety); }
  function glide(i) {
    gliding = true; autoT = 0;
    var y = st.start + (st.end - st.start) * ((i + .5) / U.length), l = L();
    if (l) l.scrollTo(y, { duration: 1.7, easing: ease, onComplete: glideEnd });
    else window.scrollTo({ top: y, behavior: "smooth" });
    clearTimeout(safety); safety = setTimeout(glideEnd, 2600);
  }
  // the reader takes over: any scroll of their own lets go of the glide, and the hold starts again
  function takeOver(e) {
    if (e.type === "keydown" && !/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| |Spacebar)$/.test(e.key)) return;
    lastIn = performance.now(); autoT = 0;
    if (gliding) { var l = L(); if (l && e.type !== "touchstart" && e.type !== "touchmove") l.scrollTo(l.animatedScroll, { immediate: true }); glideEnd(); }
  }
  ["wheel", "touchstart", "touchmove", "keydown", "mousedown"].forEach(function (t) { window.addEventListener(t, takeOver, { capture: true, passive: true }); });
  window.addEventListener("scroll", function () { lastScroll = performance.now(); }, { passive: true });
  // a hand on the card (the price, the Reserve button) holds the residence; so does the keyboard inside it.
  // The photograph does not: it sits where a resting mouse usually is, and the tour would never move.
  [card].forEach(function (el) {
    el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hold = true; });
    el.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") hold = false; });
  });
  card.addEventListener("focusin", function () { hold = true; });
  card.addEventListener("focusout", function () { hold = false; });
  function setPaused(p) {
    paused = p; autoT = 0; sec.classList.toggle("is-paused", p);
    if (autoBtn) { autoBtn.setAttribute("aria-pressed", p ? "true" : "false"); autoBtn.setAttribute("aria-label", p ? "Resume the tour of the residences" : "Pause the tour of the residences"); var lb = autoBtn.querySelector("span"); if (lb) lb.textContent = p ? "Resume tour" : "Pause tour"; }
  }
  if (autoBtn) autoBtn.addEventListener("click", function () { setPaused(!paused); });
  var lastT = performance.now();
  gsap.ticker.add(function () {
    var now = performance.now(), dt = Math.min(250, now - lastT); lastT = now;
    if (!sec.classList.contains("is-live") || document.hidden) return;
    if (!paused) { viewT += dt; if (viewT >= VIEW) { viewT = 0; nextView(); } }   // paused means nothing moves by itself
    var still = now - Math.max(lastIn, gliding ? -1e9 : lastScroll) > IDLE;
    // on the scene (its very first line counts: phones snap to it, where the pin reads as not yet active)
    var l = L(), sy = l ? l.scroll : (window.scrollY || window.pageYOffset), on = sy >= st.start - 4 && sy <= st.end + 4;
    var can = !paused && on && cur < U.length - 1 && !gliding && !hold && still;
    if (can) { autoT += dt; if (autoT >= DWELL) glide(cur + 1); }
    var nb = card.querySelector(".su-c:last-child [data-su-next]");
    if (nb) nb.style.setProperty("--auto", Math.min(1, autoT / DWELL).toFixed(3));
    sec.classList.toggle("is-touring", !paused && on && cur < U.length - 1);
  });
})();
