/* ==========================================================================
   SCENE 05b (v33.19) — WHY INVEST NOW: one clock, six reasons, one hour.
   v33.19: the residences now have their own chapter (assets/suites.js). The clock carries only
   the case for acting early: I–VI the six reasons; then the hand sweeps VII–XI in one long
   breath and strikes XII — the hour is now — where a residence is chosen and reserved.
   (The notes below describe the original twelve-hour layout this was built from.)
   One GSAP timeline scrubbed by the scroll while the scene is pinned (units 0 → 108):
     0–8      the press: a gold seal (the one the seals before it were pressed with) comes down into
              the centre of the screen and settles as the dial's hub; the dial assembles round it:
              rings, sixty ticks, the two arcs (THE RESIDENCES · WHY INVEST NOW), the twelve hours;
              the card slides in; the hand rises from XII to I
     8–96     the hand goes round, one hour per 8 units (3 moving, 5 resting):
                I–V     the five residences on the designer's card; the price rolls on the dial's reels
                VI–XI   the six reasons to invest now
                XII     now: pick a residence; its price, down payment and the groundbreaking rise; reserve
     96–108   the hour holds
   One list of residences and prices (the JSON in the section) feeds the dial, the cards, the summary and
   the reserve form (its "interest" select is preset when you press Reserve).
   v39 (9 Dec): the clock plays itself (assets/tour.js): once the reader is still, the dial assembles,
   each hour holds for a few breaths and the hand moves on, sweeping to XII; any scroll of the reader's
   own takes over, and the hour they stop on holds afresh. Reason V carries the brochure's signet ring.
   ========================================================================== */
(function () {
  "use strict";
  var sec = document.querySelector("[data-cl]");
  if (!sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || sec).querySelectorAll(s)); };
  var D = JSON.parse($("[data-cl-data]").textContent), WHY = D.reasons;
  // the residences are the site's own list (the one the reserve form and the floor chapter use): one truth
  var SITE = JSON.parse((document.querySelector("[data-rl-data]") || { textContent: '{"units":[]}' }).textContent);
  D.deposit = SITE.deposit || 50000; D.depositPct = SITE.depositPct || .3; D.rise = SITE.riseAtGroundbreaking || .3;
  var RES = SITE.units.map(function (u) { return { id: u.id, name: u.name, short: u.short || u.name, kind: u.kind, sqm: u.sqm, price: u.price, views: u.views || [], holds: (D.holds || {})[u.id] || [] }; });
  if (!RES.length) return;
  var HOT = function (h) { return h >= 7 && h <= 11; };   // the hours the hand passes on its way to XII
  var sticky = $(".cl-sticky"), stage = $("[data-cl-stage]"), dial = $("[data-cl-dial]"), face = $("[data-cl-face]"), hand = $("[data-cl-hand]");
  var marksEl = $("[data-cl-marks]"), reelsEl = $("[data-cl-reels]"), fig = $("[data-cl-fig]"), hourN = $("[data-cl-hourn]"), hourL = $("[data-cl-hourl]");
  var card = $("[data-cl-card]"), wrap = $(".cl-cardwrap"), head = $(".cl-head"), title = $("[data-cl-title]"), kick = $("[data-cl-k]"), press = $("[data-cl-press]");
  var phoneMQ = window.matchMedia("(max-width: 860px), (max-aspect-ratio: 4/5)");
  // v33.20: on touch screens the clock answers the thumb: quicker card changes, a light scrub,
  // and the scroll comes to rest on each hour (a flick moves one hour on)
  var TOUCH = phoneMQ.matches || window.matchMedia("(pointer: coarse)").matches;
  var K = TOUCH ? .6 : 1;
  // the hour's tick may only sound once the visitor has touched the page (browsers refuse it before)
  var touched = false; ["pointerdown", "touchstart", "keydown"].forEach(function (ev) { window.addEventListener(ev, function () { touched = true; }, { once: true, passive: true }); });
  var ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  var usd = function (n) { return "US$" + Math.round(n).toLocaleString("en-US"); };
  var pct = function (x) { return Math.round(x * 100) + "%"; };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  /* ---------- the dial, drawn ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function pt(r, deg) { var a = deg * Math.PI / 180; return [r * Math.sin(a), -r * Math.cos(a)]; }
  function arc(r, a0, a1) { var p0 = pt(r, a0), p1 = pt(r, a1); return "M" + p0[0].toFixed(2) + " " + p0[1].toFixed(2) + " A" + r + " " + r + " 0 " + (a1 - a0 > 180 ? 1 : 0) + " 1 " + p1[0].toFixed(2) + " " + p1[1].toFixed(2); }
  var defs = el("defs", {}, face), rg = el("radialGradient", { id: "clDisc", cx: "50%", cy: "45%", r: "60%" }, defs);
  var lg = el("linearGradient", { id: "clGold", x1: "0", y1: "0", x2: "1", y2: "1" }, defs);
  [["0", "#fff0c8"], [".3", "#f4b03e"], [".55", "#9c6a26"], [".8", "#f6d68a"], ["1", "#b98d47"]].forEach(function (st) { el("stop", { offset: st[0], "stop-color": st[1] }, lg); });
  el("stop", { offset: "0", "stop-color": "#2a1512" }, rg); el("stop", { offset: ".7", "stop-color": "#1b0d0d" }, rg); el("stop", { offset: "1", "stop-color": "#140909" }, rg);
  el("path", { id: "clArcR", d: arc(276, 18, 192) }, defs); el("path", { id: "clArcW", d: arc(276, 198, 342) }, defs);
  var gDisc = el("g", { "class": "g-disc" }, face);
  el("circle", { "class": "disc", r: 284 }, gDisc);
  // the sunray: fine rays from the inner ring to the chapter ring, turning very slowly (a guilloché dial catching light)
  var gSun = el("g", { "class": "g-sun" }, face);
  for (var sr = 0; sr < 180; sr++) { var r0 = pt(156, sr * 2), r1 = pt(234, sr * 2); el("line", { x1: r0[0], y1: r0[1], x2: r1[0], y2: r1[1] }, gSun); }
  // a rosette engraved round the hub
  var gRose = el("g", { "class": "g-rose" }, face);
  for (var ro = 0; ro < 12; ro++) { var c0 = pt(62, ro * 30); el("circle", { cx: c0[0], cy: c0[1], r: 62 }, gRose); }
  var rings = [el("circle", { "class": "ring rim", r: 292, pathLength: 1 }, face), el("circle", { "class": "ring f", r: 284, pathLength: 1 }, face), el("circle", { "class": "ring f", r: 256, pathLength: 1 }, face), el("circle", { "class": "ring f", r: 150, pathLength: 1 }, face)];
  var gTicks = el("g", { "class": "g-ticks" }, face), ticks = [];
  for (var i = 0; i < 60; i++) { var big = i % 5 === 0, a = pt(big ? 238 : 244, i * 6), b = pt(254, i * 6); ticks.push(el("line", { "class": "tick" + (big ? " h" : ""), x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, gTicks)); }
  var arcs = [el("path", { "class": "arc r", d: arc(266, 15, 195), pathLength: 1 }, face), el("path", { "class": "arc w", d: arc(266, 195, 345), pathLength: 1 }, face)];
  var lbls = el("g", { "class": "g-lbl" }, face);
  var t1 = el("text", { "class": "lbl r" }, lbls), tp1 = el("textPath", { href: "#clArcR", startOffset: "50%", "text-anchor": "middle" }, t1); tp1.textContent = "Why invest now";
  var t2 = el("text", { "class": "lbl w" }, lbls), tp2 = el("textPath", { href: "#clArcW", startOffset: "50%", "text-anchor": "middle" }, t2); tp2.textContent = "";   // v114: no "hour" past VI
  var nowDot = el("circle", { "class": "now", cx: 0, cy: -266, r: 5 }, face);
  // jewels at the hours; the hour on show is lit
  var gJ = el("g", { "class": "g-jewels" }, face), jewels = [];
  for (var jh = 1; jh <= 12; jh++) { var jp = pt(246, jh * 30); jewels.push(el("rect", { "class": "jewel", x: -4.5, y: -4.5, width: 9, height: 9, transform: "translate(" + jp[0].toFixed(2) + " " + jp[1].toFixed(2) + ") rotate(" + (45 + jh * 30) + ")" }, gJ)); }
  // the seconds: a fine hand that never stops while the dial is on screen
  var sweep = el("line", { "class": "sweep", x1: 0, y1: 40, x2: 0, y2: -250 }, face);
  var trail = el("path", { "class": "trail", d: arc(266, 0.01, 359.99), pathLength: 1, "stroke-dasharray": "0 1" }, face);
  // the twelve hours: buttons, so any hour can be visited directly
  var marks = [];
  for (var h = 1; h <= 12; h++) {
    var m = document.createElement("button"), p = pt(212, h * 30);
    m.type = "button"; m.className = "cl-mark" + (h <= 6 ? " w" : "") + (HOT(h) ? " x" : "") + (h === 12 ? " n" : "");
    m.textContent = ROMAN[h]; m.style.left = (50 + p[0] / 6).toFixed(3) + "%"; m.style.top = (50 + p[1] / 6).toFixed(3) + "%";
    m.setAttribute("aria-label", h <= 6 ? "Reason " + h + ": " + WHY[h - 1].title + " " + WHY[h - 1].em : h === 12 ? "The hour: choose and reserve" : "The hour approaches");
    if (HOT(h)) m.tabIndex = -1;
    m.setAttribute("data-h", h); marksEl.appendChild(m); marks.push(m);
  }
  // the price reels: seven digits, two commas
  var cols = [], cms = [];
  for (var d = 0; d < 7; d++) {
    if (d === 1 || d === 4) { var c = document.createElement("span"); c.className = "cl-cm"; c.textContent = ","; reelsEl.appendChild(c); cms.push(c); }
    var dg = document.createElement("span"); dg.className = "cl-dg"; var inn = document.createElement("span"); inn.className = "cl-dg-in";
    for (var k = 0; k < 30; k++) { var ii = document.createElement("i"); ii.textContent = k % 10; inn.appendChild(ii); }
    dg.appendChild(inn); reelsEl.appendChild(dg); cols.push({ box: dg, inn: inn, at: 10 });
  }
  function setPrice(v) {
    var s = String(Math.round(v)).padStart(7, "0"), lead = true;
    for (var j = 0; j < 7; j++) {
      var n = +s[j]; if (n) lead = false;
      var hide = lead && j < 6, col = cols[j];
      col.box.classList.toggle("z", hide);
      // always roll forward: from where it stands to the same digit in the next set
      var target = 10 + n; if (target < col.at - 0) target += 10; if (target > 29) target -= 10;
      col.at = target; col.inn.style.transform = "translateY(" + (-target / 30 * 100).toFixed(4) + "%)";
    }
    cms[0].classList.toggle("z", +s[0] === 0); cms[1].classList.toggle("z", +s.slice(0, 4) === 0);
  }
  setPrice(RES[0].price);

  /* ---------- the cards ---------- */
  function jewel(label, id) {
    return '<a href="#register" class="rl-btn rl-btn--gold" data-cl-reserve="' + esc(id || "") + '"' + (id ? ' aria-label="Reserve a Unit: ' + esc((RES.find(function (r) { return r.id === id; }) || {}).name || "") + '"' : "") + '><span class="rl-btn-fill" aria-hidden="true"></span><span class="rl-btn-label">' + esc(label) +
      '</span><span class="rl-btn-orb" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg></span></a>';
  }
  function dep(u) { return usd(D.deposit) + (u.price * D.depositPct > D.deposit ? " or " + pct(D.depositPct) : ""); }
  function title2(n) { var w = n.split(" "), last = w.pop(); return (w.length ? esc(w.join(" ")) + " " : "") + "<em>" + esc(last) + "</em>"; }
  /* v93 (19 Dec, Adewale): ONE PHOTOGRAPH PER RESIDENCE, NO SLIDESHOW. Each residence shows the single view that
     sells it: Deluxe the bedroom at dusk, One bedroom its balcony, Two bedrooms the living room, Three bedrooms the
     dining room, the penthouse its crown. */
  var PICK = { "studio": "studio-dusk", "one-bedroom": "one-balcony", "two-bedroom": "two-living", "three-bedroom": "three-dining", "four-bedroom": "ph-crown" };
  RES.forEach(function (u) { var w = PICK[u.id], hit = w && u.views.filter(function (v) { return v.src.indexOf(w) > -1; })[0]; if (u.views.length) u.views = [hit || u.views[0]]; });
  function views(u) {
    return u.views.map(function (v, k) { return '<figure class="cl-vw' + (k ? "" : " on") + '"><img src="' + esc(v.src) + '" alt="' + esc(u.name + ", " + v.label) + '" decoding="async"' + (v.pos ? ' style="object-position:' + esc(v.pos) + '"' : "") + '><figcaption>' + esc(v.label) + "</figcaption></figure>"; }).join("");
  }
  function resHTML(i) {
    var u = RES[i];
    return '<div class="cl-c">' +
      '<div class="cl-ph">' + views(u) +
      '<span class="cl-badge"><b>' + ROMAN[i + 1] + "</b>" + esc(u.kind) + "</span>" + (u.views.length > 1 ? '<span class="cl-dots">' + u.views.map(function (s, k) { return "<i" + (k ? "" : ' class="on"') + "></i>"; }).join("") + "</span>" : "") + "</div>" +
      '<div class="cl-body"><h3 class="cl-name">' + title2(u.name) + "</h3>" +
      '<div class="cl-meta"><span>' + esc(u.kind) + "</span><i></i><span>" + u.sqm + " m²</span><i></i><span>Isabella, " + ROMAN[i + 1] + " of V</span></div>" +
      '<ul class="cl-holds">' + u.holds.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
      '<div class="cl-pricebar"><div class="cl-pb-l"><span>From</span><b data-cl-count="' + u.price + '">' + usd(u.price) + '</b></div><div class="cl-pb-r"><span>Down payment</span><b>' + dep(u) + "</b><small>Expected at groundbreaking: " + usd(Math.round(u.price * (1 + D.rise) / 1000) * 1000) + "</small></div></div>" +
      '<div class="cl-acts">' + jewel("Reserve a Unit", u.id) + '<button type="button" class="cl-next" data-cl-next>' + (i < 4 ? "Next residence" : "Why the early win") + "<i></i></button></div>" +
      "</div></div>";
  }
  var FILM = ["name", "price", "place", "income", "engines", "wellness"];
  // v112 (19 Dec, Adewale): the ring and the massage come from crops with the subject in the middle, so they sit centred in
  // every frame from the first paint (no script resizing them afterwards, which made them jump)
  var STILLSRC = { engines: "assets/why-film/ring-centre.webp?v=2", wellness: "assets/amenities/spa-centre.webp" };
  var STILLPOS = ["50% 55%", "50% 55%", "42% 50%", "50% 60%", "80% 50%", "50% 50%"];   // v87 (19 Dec, Adewale): where each still's subject sits (x y)
  // v53 (12 Dec, Adewale): all eighteen film frames are fetched and decoded before the section is reached, so a card change never waits on the network
  var FILMSRC = []; FILM.forEach(function (f) { [1].forEach(function (n) { FILMSRC.push("assets/why-film/" + f + "-" + n + ".webp"); }); });
  var KEEP = [], preloaded = false;
  function preloadFilm() {
    if (preloaded) return; preloaded = true;
    FILMSRC.forEach(function (src) { var im = new Image(); im.decoding = "async"; im.src = src; KEEP.push(im); if (im.decode) im.decode().catch(function () {}); });
  }
  if ("IntersectionObserver" in window) { var pio = new IntersectionObserver(function (en) { if (en.some(function (e) { return e.isIntersecting; })) { preloadFilm(); pio.disconnect(); } }, { rootMargin: "2500px 0px" }); pio.observe(sec); }
  else preloadFilm();
  window.addEventListener("load", function () { setTimeout(preloadFilm, 1200); });
  function decoded(root) {   // resolves when every picture in the card is decoded (or after a short wait)
    var ps = $$(".cl-vis img, .cl-ph img", root).map(function (im) { return im.decode ? im.decode().catch(function () {}) : Promise.resolve(); });
    return Promise.race([Promise.all(ps), new Promise(function (r) { setTimeout(r, 700); })]);
  }
  // v105 (19 Dec, Adewale): each reason card ends with its own Reserve a Unit (the section-head one is gone)
  function whyHTML(j) {
    var r = WHY[j], vis = "";
    // v48: each reason plays as a short film: three frames that take turns by themselves, each pushing in slowly,
    // dissolving into the next (assets/why-film/; the reason's own photograph if it has no film)
    // v87 (19 Dec, Adewale): one still per reason, centred on its subject (STILLPOS); no cycling, no push-in
    if (r.img) vis = FILM[j] ? '<img class="cl-still" loading="lazy" src="' + (STILLSRC[FILM[j]] || 'assets/why-film/' + FILM[j] + '-1.webp') + '" alt="" decoding="async" style="object-position:' + (STILLSRC[FILM[j]] ? '50% 50%' : STILLPOS[j]) + '">'
      : '<img class="cl-still" src="' + esc(r.img) + '" alt="" decoding="async"' + (r.pos ? ' style="object-position:' + esc(r.pos) + '"' : "") + '>';
    if (r.bars) vis = (r.img ? vis + '<span class="cl-scrim" aria-hidden="true"></span>' : "") + '<span class="cl-plus" data-cl-num="' + esc(r.fig) + '">' + esc(r.fig) + '</span><div class="cl-bars">' + r.bars.map(function (b, k) { return '<div class="cl-bar' + (k ? " b" : "") + '"><span><b>' + esc(b[0]) + "</b>" + esc(b[1]) + '</span><i style="width:' + (b[2] * 100) + '%"></i></div>'; }).join("") + "</div>";
    if (r.chips) vis = '<div class="cl-chipring">' + r.chips.map(function (c) { return "<span>" + esc(c) + "</span>"; }).join("") + "</div>";
    if (r.engines) vis = (r.img ? vis + '<span class="cl-scrim" aria-hidden="true"></span>' : "") + '<div class="cl-engines' + (r.img ? " on-img" : "") + '">' + r.engines.map(function (e) { return '<div><svg viewBox="0 0 86 86"><circle cx="43" cy="43" r="40"/><circle class="s" cx="43" cy="43" r="34"/></svg><b data-cl-num="' + esc(e[0]) + '">' + esc(e[0]) + "</b><span>" + esc(e[1]) + "</span><small>" + esc(e[2]) + "</small></div>"; }).join("") + "</div>";
    var extra = r.rows ? '<ul class="cl-rows">' + r.rows.map(function (x) { return "<li><b>" + esc(x[0]) + "</b>" + esc(x[1]) + "</li>"; }).join("") + "</ul>" : "";
    return '<div class="cl-c cl-why"><div class="cl-vis">' + vis + '<span class="cl-badge"><b>' + ROMAN[j + 1] + "</b>Reason " + (j + 1) + " of 6</span></div>" +
      '<div class="cl-body"><span class="cl-rn">The advantage</span><h3 class="cl-name">' + esc(r.title) + " <em>" + esc(r.em) + "</em></h3>" +
      '<p class="cl-say">' + esc(r.say) + "</p>" + extra +
      '<ol class="cl-facts">' + (r.facts || []).map(function (f, k) { return '<li><i>' + (k + 1) + "</i>" + esc(f) + "</li>"; }).join("") + "</ol>" +
      '<div class="cl-acts">' + jewel("Reserve a Unit", "") + (j < 5 ? '<button type="button" class="cl-next" data-cl-next>Next reason<i></i></button>' : "") + "<span class='cl-of'>" + (j + 1) + " / 6</span></div></div></div>";
  }
  var sel = 0;
  function nowHTML() {
    var u = RES[sel];
    return '<div class="cl-c cl-now"><div class="cl-ph cl-ph-now">' + views(u) + '<span class="cl-badge"><b>XII</b>Your hour</span><span class="cl-ph-name">' + title2(u.name) + "<small>" + esc(u.kind) + " · " + u.sqm + ' m²</small></span></div><div class="cl-body">' +
      '<p class="cl-quote">' + esc(D.now.quote) + "</p>" +
      '<div class="cl-pick-h"><span>Choose your residence</span><small>Tap to compare</small></div><div class="cl-pick" role="radiogroup" aria-label="Choose a residence">' + RES.map(function (r, k) { return '<button type="button" role="radio" aria-checked="' + (k === sel) + '" data-cl-pick="' + k + '"><b>' + esc(r.short) + "</b>" + r.sqm + " m²</button>"; }).join("") + "</div>" +
      '<div class="cl-sum"><div class="big"><span>From</span><b data-cl-count="' + u.price + '">' + usd(u.price) + '</b></div><div><span>Down payment</span><b>' + dep(u) + '</b></div><div><span>Expected at groundbreaking</span><b data-cl-count="' + Math.round(u.price * (1 + D.rise) / 1000) * 1000 + '">' + usd(Math.round(u.price * (1 + D.rise) / 1000) * 1000) + '</b></div><div><span>Held</span><b>In your name</b></div></div>' +
      '<ol class="cl-stages">' + D.now.stages.map(function (s) { return "<li><b>" + esc(s[0]) + "</b>" + esc(s[1]) + "</li>"; }).join("") + "</ol>" +
      '<div class="cl-acts">' + jewel("Reserve a Unit", u.id) + '<span class="cl-note">Projections are targets, not guarantees, and remain subject to approved terms.</span></div>' +
      "</div></div>";
  }
  // figures count up into place, in the house's numerals
  function countUp(root) {
    if (!gsap) return;
    $$("[data-cl-count]", root).forEach(function (b) { var to = +b.getAttribute("data-cl-count"), o = { v: to * .55 }; gsap.to(o, { v: to, duration: 1.4, delay: .35, ease: "power3.out", onUpdate: function () { b.textContent = usd(Math.round(o.v / 1000) * 1000); } }); });
    $$("[data-cl-num]", root).forEach(function (b) { var raw = b.getAttribute("data-cl-num"), m = raw.match(/^(\D*)(\d+)(\D*)$/); if (!m) return; var o = { v: 0 }; gsap.to(o, { v: +m[2], duration: 1.6, delay: .45, ease: "power3.out", onUpdate: function () { b.textContent = m[1] + Math.round(o.v) + m[3]; } }); });
  }
  function flood(root) { $$(".rl-btn", root).forEach(function (b) { var o = b.querySelector(".rl-btn-orb"); if (o && o.offsetWidth) b.style.setProperty("--flood", (2.3 * b.offsetWidth / o.offsetWidth).toFixed(2)); }); }

  var hour = 0, phase = -1, gsap = window.gsap, sub = $("[data-cl-sub]");
  function readout(h) {
    hourN.textContent = ROMAN[h];
    if (h <= 6) { hourL.textContent = WHY[h - 1].title + " " + WHY[h - 1].em; dial.classList.add("is-why"); fig.textContent = WHY[h - 1].fig; }
    else if (HOT(h)) { hourL.textContent = "The hour approaches"; dial.classList.add("is-why"); fig.textContent = ROMAN[h]; }
    else { hourL.textContent = "Now"; dial.classList.remove("is-why"); setPrice(RES[sel].price); }
    marks.forEach(function (m, k) { m.classList.toggle("is-on", k + 1 === h); m.setAttribute("aria-selected", k + 1 === h ? "true" : "false"); });
    jewels.forEach(function (j, k) { j.classList.toggle("on", k + 1 === h); });
    var ph = h <= 11 ? 0 : 1;
    if (ph !== phase) {
      phase = ph;
      title.innerHTML = ["Why invest <em>now?</em>", "The hour <em>is yours.</em>"][ph];
      sub.textContent = ["An early owner of Lucrezia paid US$850,000. Today it is stated at US$4 million. Six reasons Isabella is that moment again.",
        "At groundbreaking the price is expected to rise 30%. With the fiftieth name, the first terms close. The first price is offered now."][ph];
      if (gsap) gsap.fromTo([title, sub], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .8, stagger: .1, ease: "power3.out" });
    }
    kick.textContent = h <= 6 ? "Why invest now · " + ROMAN[h] + " of VI" : "Why invest now";   // v108 (19 Dec, Adewale): no "the hour" wording
  }
  function show(h, instant) {
    if (h === hour) return; var dir = h > hour ? 1 : -1; var prev = hour; hour = h;
    // the hour strikes: the numeral flares, and an Android phone gives the faintest tick
    if (!instant && TOUCH && marks[h - 1]) { var mk = marks[h - 1]; mk.classList.remove("is-strike"); void mk.offsetWidth; mk.classList.add("is-strike");
      if (navigator.vibrate && touched && !HOT(h)) try { navigator.vibrate(h === 12 ? [8, 40, 14] : 6); } catch (e) {} }
    readout(h);
    // passing VII–XI the sixth reason stays on the card; only XII brings the next one
    if (HOT(h) && prev >= 6 && prev <= 11) return;
    if (HOT(h)) h = 6;
    sec.classList.toggle("is-nowcard", h > 6);   // v87 (19 Dec, Adewale): the section-head Reserve hides while the card carries its own
    var html = h <= 6 ? whyHTML(h - 1) : nowHTML();
    // v62 (12 Dec, Adewale): card morph. One continuous card: the outgoing words lift away, the picture's frame grows or shrinks
    // from its old height to its new one (the words beneath ride along), the new picture dissolves in with a slow settle, then the new words rise in.
    function killCard(c) { if (!gsap) return; c.__dead = true; gsap.killTweensOf(c); gsap.killTweensOf($$("*", c)); }
    // a card still mid-arrival is brought to rest (never left half-faded) before it is measured and handed on
    function settle(c) { if (!gsap) return; c.__dead = true; killCard(c);
      gsap.set($$(".cl-vis, .cl-ph, .cl-body, .cl-body > *, .cl-facts li, .cl-holds li, .cl-chipring span, .cl-pick button, .cl-bar i, .cl-film, .cl-vw, .cl-kb", c), { clearProps: "opacity,transform,clipPath,height,flexGrow,flexShrink,flexBasis,minHeight" }); }
    var olds = $$(".cl-c", card), old = olds.pop() || null;
    olds.forEach(function (o) { killCard(o); o.remove(); });
    if (old) settle(old);
    var oVis = old ? old.querySelector(".cl-vis, .cl-ph") : null;
    var ho = oVis ? oVis.offsetHeight : 0;   // measured live: if the last morph is still running, this one starts from where it stands
    var tmp = document.createElement("div"); tmp.innerHTML = html; var nu = tmp.firstChild;
    card.appendChild(nu); flood(nu);
    var nVis = nu.querySelector(".cl-vis, .cl-ph"), nBody = nu.querySelector(".cl-body");
    if (!gsap || instant) { if (old) { killCard(old); old.remove(); } return; }
    var REDUCE = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (REDUCE || !old || !oVis || !nVis) {   // a simple, clean crossfade
      gsap.set(nu, { opacity: 0 }); gsap.to(nu, { opacity: 1, duration: .35, ease: "sine.inOut" });
      if (old) { gsap.to(old, { opacity: 0, duration: .35, ease: "sine.inOut", onComplete: function () { old.remove(); } }); }
      countUp(nu); return;
    }
    var hn = nVis.offsetHeight, MORPH = .95, T0 = .28, EASE = "power3.inOut";
    // the outgoing words fade and lift away
    gsap.to($$(".cl-body", old), { yPercent: -5 * dir, opacity: 0, duration: .35, ease: "power2.in" });
    // the frame morphs: both pictures keep one shared height so they dissolve in the same box
    [oVis, nVis].forEach(function (v) { gsap.set(v, { height: ho, flexGrow: 0, flexShrink: 0, flexBasis: "auto", minHeight: 0 }); });
    gsap.to(oVis, { height: hn, duration: MORPH, delay: T0, ease: EASE, overwrite: "auto" });
    gsap.to(nVis, { height: hn, duration: MORPH, delay: T0, ease: EASE, overwrite: "auto",
      onComplete: function () { gsap.set(nVis, { clearProps: "height,flexGrow,flexShrink,flexBasis,minHeight,opacity" }); } });
    gsap.set(nVis, { opacity: 0 });
    gsap.set(nBody, { opacity: 1, clipPath: "none", yPercent: 0 });
    var kids = $$(".cl-body > *", nu); gsap.set(kids, { opacity: 0, y: 14 });
    var go = function () {
      if (!nu.parentNode || nu.__dead) return;
      gsap.to(nVis, { opacity: 1, duration: MORPH * .9, delay: T0, ease: "sine.inOut" });
      var inner = $$(":scope > .cl-film, :scope > img, :scope > .cl-vw", nVis);
      if (inner.length) gsap.fromTo(inner, { scale: 1.07 }, { scale: 1, duration: 1.3, delay: T0, ease: "expo.out", clearProps: "scale" });
      // kicker, headline, body, chips and figures, call to action: one gentle stagger as the frame arrives
      gsap.to(kids, { opacity: 1, y: 0, duration: .6, stagger: .07, delay: T0 + MORPH * .55, ease: "power3.out", onComplete: function () { gsap.set(kids, { clearProps: "opacity,transform" }); } });
      gsap.fromTo($$(".cl-facts li, .cl-holds li, .cl-chipring span, .cl-pick button", nu), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .55, stagger: .05, delay: T0 + MORPH * .55 + .25, ease: "power3.out" });
      var bars = $$(".cl-bar i", nu); if (bars.length) gsap.fromTo(bars, { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: .2, delay: T0 + MORPH * .6, ease: "power3.out" });
    };
    // the old card leaves once the new one has fully arrived
    gsap.delayedCall(T0 + MORPH + .25, function () { if (old.parentNode) old.remove(); });
    decoded(nu).then(go);
    countUp(nu);
  }
  // the photographs of a residence take turns while it is on show
  /* v93: the photographs no longer take turns (one per residence) */
  if (false) setInterval(function () {
    if (!sec.classList.contains("is-live") || sec.classList.contains("is-paused")) return;
    var ph = $(".cl-c:last-child .cl-ph", card); if (!ph) return;
    var im = $$(".cl-vw", ph); if (im.length < 2) return;
    var k = im.findIndex(function (x) { return x.classList.contains("on"); }), n = (k + 1) % im.length;
    im[k].classList.remove("on"); im[n].classList.add("on");
    $$(".cl-dots i", ph).forEach(function (d, j) { d.classList.toggle("on", j === n); });
  }, 3600);
  // Reserve: preset the form's interest, then go
  card.addEventListener("click", function (e) {
    var pk = e.target.closest("[data-cl-pick]");
    if (pk) {
      sel = +pk.getAttribute("data-cl-pick"); var cur = $(".cl-c:last-child", card); var tmp = document.createElement("div"); tmp.innerHTML = nowHTML(); var nu = tmp.firstChild; cur.replaceWith(nu); flood(nu); setPrice(RES[sel].price);
      if (gsap) { gsap.fromTo($(".cl-ph", nu), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .9, ease: "expo.out" }); countUp(nu); }
      var b2 = nu.querySelector('[data-cl-pick="' + sel + '"]'); if (b2) b2.focus({ preventScroll: true });
      return;
    }
    var rv = e.target.closest("[data-cl-reserve]");
    if (rv) { var f = document.getElementById("rfInterest"), id = rv.getAttribute("data-cl-reserve"); if (f && id) { f.value = id; f.dispatchEvent(new Event("change", { bubbles: true })); } return; }
    if (e.target.closest("[data-cl-next]")) goHour(Math.min(12, hour + 1));
  });

  /* ---------- layout ---------- */
  var pin = null, G = {};
  function navH() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 72; }
  function layout() {
    var phone = phoneMQ.matches;
    if (phone && !pin) { pin = document.createElement("div"); pin.className = "cl-pin"; sec.insertBefore(pin, sticky); pin.appendChild(sticky); }
    else if (!phone && pin) { sec.insertBefore(sticky, pin); pin.remove(); pin = null; }
    var vw = sticky.clientWidth, vh = sticky.clientHeight, nh = navH();
    if (!phone) {
      var k = Math.min(vw / 1440, (vh - nh) / (900 - 104)), L = (vw - 1440 * k) / 2, T = nh - 104 * k;
      stage.style.transform = "translate(" + L.toFixed(1) + "px," + T.toFixed(1) + "px) scale(" + k.toFixed(4) + ")";
      G = { phone: false, k: k, L: L, T: T };
    } else { stage.style.transform = "none"; G = { phone: true, k: 1, L: 0, T: 0 }; }
    // where the hub sits on screen (the press lands there)
    var r = $(".cl-hub").getBoundingClientRect(), s = sticky.getBoundingClientRect();
    G.hx = r.left - s.left + r.width / 2; G.hy = r.top - s.top + r.height / 2; G.hw = r.width; G.vw = vw; G.vh = vh;
    press.style.width = press.style.height = G.hw + "px";
    return G;
  }
  layout();
  show(1, true); flood(card);

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function goHour(h) {
    if (!st) { show(h, true); return; }
    if (h > 6) return;   // v114: only I to VI are stops
    var u = 8 + (h - 1) * 8 + 1.5, y = st.start + (st.end - st.start) * (u / tl.duration());
    if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { duration: 1.6 }); else window.scrollTo({ top: y, behavior: "smooth" });
  }
  marks.forEach(function (m) { m.addEventListener("click", function () { goHour(+m.getAttribute("data-h")); }); });
  var st = null, tl = null;
  if (reduced || !gsap || !window.ScrollTrigger) { sec.classList.add("is-static", "is-live"); hand.style.setProperty("--a", "30deg"); trail.setAttribute("stroke-dasharray", (1 / 12).toFixed(4) + " 1"); return; }
  var ST = window.ScrollTrigger; gsap.registerPlugin(ST);

  /* ---------- the timeline ---------- */
  var P = { h: 0, press: 0, ring: 0 };
  tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
  // the press, and the dial assembling round it
  tl.fromTo(P, { press: 0 }, { press: 1, duration: 3.2, ease: "power3.inOut" }, 0);
  tl.fromTo(gDisc, { opacity: 0, scale: .6, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 3, ease: "expo.out" }, 2.4);
  rings.forEach(function (r, k) { tl.fromTo(r, { strokeDasharray: "0 1" }, { strokeDasharray: "1 0", duration: 2.6, ease: "power2.inOut" }, 2.6 + k * .35); });
  tl.fromTo(ticks, { opacity: 0 }, { opacity: 1, duration: .4, stagger: .03 }, 3.2);
  tl.fromTo([gJ, sweep, gSun, gRose], { opacity: 0 }, { opacity: 1, duration: 2.2 }, 3.4);   // v33.19: the jewels and the seconds hand arrive with the dial
  arcs.forEach(function (a, k) { tl.fromTo(a, { strokeDasharray: "0 1" }, { strokeDasharray: "1 0", duration: 2, ease: "power2.inOut" }, 4 + k * .5); });
  tl.fromTo([lbls, nowDot], { opacity: 0 }, { opacity: 1, duration: 1.4 }, 5.2);
  tl.fromTo(marks, { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .8, stagger: .12, ease: "back.out(2)" }, 4.4);
  // v33.19: on touch screens the title is already there as the scene arrives, so the first screen is never empty
  if (phoneMQ.matches || window.matchMedia("(pointer: coarse)").matches) gsap.set(head, { opacity: 1, y: 0 });
  else tl.fromTo(head, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 2.4, ease: "power3.out" }, 3.6);
  tl.fromTo(wrap, { opacity: 0, x: 60, rotationY: -12 }, { opacity: 1, x: 0, rotationY: 0, duration: 3, ease: "power3.out" }, 5);
  tl.fromTo([$(".cl-read-top"), $(".cl-read-bot"), hand], { opacity: 0 }, { opacity: 1, duration: 1.4 }, 5.6);
  // the hand: up to I, then once round the clock
  tl.fromTo(P, { h: 0 }, { h: 1, duration: 1.8, ease: "power2.inOut" }, 6.2);
  for (var hh = 1; hh < 6; hh++) tl.to(P, { h: hh + 1, duration: 3, ease: "power2.inOut" }, 8 + (hh - 1) * 8 + 5);
  // the strike: from VI the hand sweeps round to XII in one long breath; light gathers, and the hour rings
  // v114 (19 Dec, Adewale): Why invest ends at reason VI. No sweep to XII and no "hour" card: choosing a residence lives
  // only in Residences. A short hold after VI, then the page moves on.
  tl.to({}, { duration: 1 }, 56);

  function derived() {
    var t = tl.time();
    hand.style.setProperty("--a", (P.h * 30).toFixed(2) + "deg");
    trail.setAttribute("stroke-dasharray", (P.h / 12).toFixed(4) + " 1");
    // the press: from the middle of the screen, large and soft, down into the hub
    var p = P.press, sx = G.vw / 2, sy = G.vh / 2, x = sx + (G.hx - sx) * p, y = sy + (G.hy - sy) * p, sc = 3.2 - 2.2 * p;
    press.style.opacity = (p < 1 ? 1 : 0).toFixed(3);   // v33.19: the seal is there as the scene arrives, never an empty dial
    press.style.transform = "translate(" + (x - G.hw / 2).toFixed(1) + "px," + (y - G.hw / 2).toFixed(1) + "px) scale(" + sc.toFixed(3) + ") rotate(" + (-40 * (1 - p)).toFixed(1) + "deg)";
    press.style.filter = "blur(" + (8 * (1 - p)).toFixed(1) + "px)";
    $(".cl-hub").style.opacity = p < 1 ? 0 : 1;
    var h = Math.max(1, Math.min(12, Math.round(P.h)));
    show(t > 4 ? h : 1);
    sec.classList.toggle("is-settled", t > 64);
    // the sweep: the dial gathers light as the hand runs VII–XI; at XII a ring of gold goes out from the hub
    var sw = Math.max(0, Math.min(1, (P.h - 6) / 6));
    dial.style.setProperty("--sw", sw.toFixed(3)); dial.classList.toggle("is-sweep", sw > 0 && sw < 1);
    dial.style.setProperty("--ring", P.ring.toFixed(3));
  }
  tl.eventCallback("onUpdate", derived);
  tl.progress(1).progress(0); derived(); hour = 0; show(1, true);

  st = ST.create({
    trigger: pin || sec, start: "top top", end: "bottom bottom", scrub: TOUCH ? .2 : .6, animation: tl, invalidateOnRefresh: true,
    snap: TOUCH && !(window.IsaSteps && window.IsaSteps.on) ? { snapTo: [0, 9.5, 17.5, 25.5, 33.5, 41.5, 49.5, 57].map(function (u) { return u / 57; }), duration: { min: .22, max: .5 }, delay: .06, ease: "power2.out", directional: true, inertia: false } : false,
    onRefreshInit: function () { layout(); },
    onRefresh: function () { var pr = tl.progress(); tl.progress(1).progress(pr); derived(); flood(card); }
  });
  ST.create({ trigger: sec, start: "top bottom", end: "bottom top", onToggle: function (s) { sec.classList.toggle("is-live", s.isActive); if (s.isActive && !raf) raf = requestAnimationFrame(live); } });
  var raf = 0, gx = 0, gt = 0;
  dial.addEventListener("pointermove", function (e) { var r = dial.getBoundingClientRect(); gt = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI + 90; });
  function live(now) {
    if (!sec.classList.contains("is-live")) { raf = 0; return; }
    raf = requestAnimationFrame(live);
    sweep.setAttribute("transform", "rotate(" + ((now / 1000 * 6) % 360).toFixed(2) + ")");
    gx += (gt - gx) * .06; dial.style.setProperty("--g", gx.toFixed(1) + "deg");
  }
  window.addEventListener("load", function () { ST.refresh(); });

  // v48: on phones each swipe moves the clock one hour (assets/steps.js): I to VI, then XII, where it rests
  if (window.IsaSteps) window.IsaSteps.add({ sec: sec, stops: function () { var d = tl.duration(); return [9.5, 17.5, 25.5, 33.5, 41.5, 49.5].map(function (u) { return st.start + (st.end - st.start) * u / d; }); } });
  // v39 — the clock plays itself: I to VI, then the long sweep to XII, where it rests
  // v93 (19 Dec, Adewale): no auto-play. The reader moves the clock; it never moves on its own.
  if (false && window.IsaTour) {
    var HOURS = [9.5, 17.5, 25.5, 33.5, 41.5, 49.5, 66];
    window.IsaTour.create({
      sec: sec,
      range: function () { return [st.start, st.end]; },
      stops: function () { var d = tl.duration(); return HOURS.map(function (u) { return st.start + (st.end - st.start) * u / d; }); },
      dwell: function (k) { return k < 0 ? 1600 : 6600; },
      glide: function (k) { return k === 0 ? 2.8 : k === HOURS.length - 1 ? 3 : 1.8; },
      holdEl: wrap, holdTest: function (t) { return !!(t.closest && t.closest(".cl-body")); },
      pauseBtn: $("[data-cl-auto]"), pauseLabel: "Pause the tour of the clock", resumeLabel: "Resume the tour of the clock",
      onFrac: function (f) { var v = f.toFixed(3), nb = card.querySelector(".cl-c:last-child [data-cl-next]"); if (nb) nb.style.setProperty("--auto", v); wrap.style.setProperty("--auto", v); }
    });
  }
})();
