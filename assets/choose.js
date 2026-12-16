/* ==========================================================================
   SCENE 03b (v38) — CHOOSE YOUR FLOOR: "THE TOWER TELLS YOU" (approved from the prototype, 8 Dec 2026)
   The live tower is the whole interface (drawn by assets/choose-tower.js):
     lit windows   every home still for sale glows; sold homes are dark; yours glow gold
     Show me       a type: every window that isn't one dims
     the dial      a brass lift indicator: turn it (or tap a lit window) and the camera rises to that floor;
                   a typical floor's plan slides out of the tower with its six homes as seals
     a home        tap its seal to see it, tap again (or "Claim this home") to press the house's wax seal on it
     Your seals    what you have claimed; "Reserve" carries it into the reservation form, as before
   Inventory: the section's data-ch-data. "status" overrides the SAMPLE availability generated below —
   replace it with the sales desk's live list before launch. Prices and sizes: the site's own list (data-rl-data).
   Without WebGL the dial and seals still work: the floor's plan opens as a card (assets/floorplate.js).
   ========================================================================== */
(function () {
  "use strict";
  var sec = document.querySelector("[data-ch]");
  if (!sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || sec).querySelectorAll(s)); };
  var json = function (sel) { var el = document.querySelector(sel); try { return el ? JSON.parse(el.textContent) : null; } catch (e) { return null; } };
  var D = json("[data-ch-data]"), SITE = json("script[data-rl-data]") || { units: [] };
  if (!D) return;
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var usd = function (v) { return "US$" + Math.round(v).toLocaleString("en-US"); };
  var TYPE = {}; SITE.units.forEach(function (u) { TYPE[u.id] = u; });
  var ORD = function (n) { return n === 0 ? "Ground floor" : "Floor " + n; };
  var CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var HOMES = ["A", "B", "C", "D", "E", "F"];

  /* ---------- the inventory ---------- */
  var N = D.storeys || 55, FLOORS = [];
  function zoneOf(f) { for (var i = 0; i < D.zones.length; i++) if (f >= D.zones[i].from && f <= D.zones[i].to) return D.zones[i]; return null; }
  function sampleSold(f, k) { var h = (f * 37 + k * 23 + (f % 7) * 11) % 20; var pio = D.pioneer && f >= D.pioneer[0] && f <= D.pioneer[1]; return h < (pio ? 9 : 5); }
  var LETTER_TYPE = {}; D.typical.forEach(function (t) { LETTER_TYPE[t[0]] = t[1]; });
  for (var f = 0; f < N; f++) {
    var z = zoneOf(f), units = [];
    if (z && z.kind === "hotel") {
      D.typical.forEach(function (t, k) {
        var code = f + t[0], st = D.status[code] || (D.sample ? (sampleSold(f, k) ? "sold" : "available") : "available");
        units.push({ code: code, letter: t[0], type: t[1], floor: f, status: st });
      });
    } else if (z && z.kind === "penthouse" && f === z.from) {
      units.push({ code: "PH", letter: "PH", type: "four-bedroom", floor: f, floors: [z.from, z.to], status: D.status.PH || "available" });
    }
    FLOORS.push({ n: f, zone: z, units: units });
  }
  var UNIT = {}; FLOORS.forEach(function (fl) { fl.units.forEach(function (u) { UNIT[u.code] = u; }); });
  function kindOf(f) { var z = FLOORS[f] && FLOORS[f].zone; return z ? z.kind : "amenity"; }
  function homesOf(f) { var z = FLOORS[f].zone; return z && z.kind === "penthouse" ? FLOORS[z.from].units : FLOORS[f].units; }
  function free(f) { return homesOf(f).filter(function (u) { return u.status === "available" && S.sel.indexOf(u.code) < 0; }).length; }

  /* ---------- state ---------- */
  var S = { floor: 26, filter: null, focus: null, sel: [], open: false, cam: 0, drawer: 0 };
  try { S.sel = JSON.parse(sessionStorage.getItem("isa-sel") || "[]").filter(function (c) { return UNIT[c] && UNIT[c].status !== "sold"; }); } catch (e) {}
  function save() { try { sessionStorage.setItem("isa-sel", JSON.stringify(S.sel)); } catch (e) {} }
  var T3 = null;   // the live tower, once it is drawing

  // what the tower shows for each storey and home: 0 nothing · 1 for sale · 2 sold · 3 yours; and whether it matches "Show me"
  function inv(n, L) {
    var k = kindOf(n);
    if (k === "hotel") {
      var code = n + L, u = UNIT[code]; if (!u) return [0, 1];
      return [S.sel.indexOf(code) > -1 ? 3 : u.status === "sold" ? 2 : 1, !S.filter || u.type === S.filter ? 1 : 0];
    }
    if (k === "penthouse") { var p = UNIT.PH; return [S.sel.indexOf("PH") > -1 ? 3 : p.status === "sold" ? 2 : 1, S.filter ? 0 : 1]; }
    return [0, 1];
  }

  /* ---------- motion: the camera and the drawer, eased by assets/choose-tower.js ---------- */
  var run = 0;
  function tween(o, ms) {
    var id = ++run, from = {}, t0 = performance.now(); for (var k in o) from[k] = S[k];
    if (CALM) ms = 1;
    return new Promise(function (done) {
      (function step(now) {
        if (id !== run) return;
        var t = Math.min(1, (now - t0) / ms); for (var k in o) S[k] = from[k] + (o[k] - from[k]) * t;
        view(); if (t < 1) requestAnimationFrame(step); else done();
      })(t0);
    });
  }
  function view() { if (T3) T3.set({ floor: S.floor, cam: S.cam, drawer: S.drawer, plate: kindOf(S.floor) === "hotel", filter: !!S.filter, mine: mineHere() }); }
  function mineHere() { return kindOf(S.floor) === "hotel" ? HOMES.filter(function (L) { return S.sel.indexOf(S.floor + L) > -1; }) : []; }

  /* ---------- the lift dial ---------- */
  var dial = $("[data-ch-dial]"), needle = $("[data-ch-needle]"), ticks = $("[data-ch-ticks]"), NS = "http://www.w3.org/2000/svg", TOP = N - 1;
  for (var n = 0; n <= TOP; n++) {
    var a = Math.PI + (n / TOP) * Math.PI, big = n % 10 === 0 || n === TOP, r0 = big ? 88 : 94;
    var l = document.createElementNS(NS, "line");
    l.setAttribute("x1", (Math.cos(a) * r0).toFixed(2)); l.setAttribute("y1", (Math.sin(a) * r0).toFixed(2));
    l.setAttribute("x2", (Math.cos(a) * 100).toFixed(2)); l.setAttribute("y2", (Math.sin(a) * 100).toFixed(2));
    var pent = kindOf(n) === "penthouse";
    l.setAttribute("stroke", big || pent ? "#f4c46a" : "rgba(244,196,106,.45)"); l.setAttribute("stroke-width", big ? 1.6 : pent ? 1.3 : .8); ticks.appendChild(l);
    if (big) {
      var t = document.createElementNS(NS, "text"); t.setAttribute("x", (Math.cos(a) * 74).toFixed(2)); t.setAttribute("y", (Math.sin(a) * 74 + 4).toFixed(2));
      t.setAttribute("text-anchor", "middle"); t.setAttribute("fill", "#f6e2b8"); t.setAttribute("style", "font: 400 11px var(--f-main); letter-spacing: .06em"); t.textContent = n === 0 ? "G" : n; ticks.appendChild(t);
    }
  }
  function dialLine(f) {
    var k = kindOf(f), z = FLOORS[f].zone;
    if (k === "hotel") return free(f) + " of 6 homes lit";
    if (k === "penthouse") return "The penthouse";
    return z ? z.label : "";
  }
  function paintDial() {
    needle.setAttribute("transform", "rotate(" + (-90 + (S.floor / TOP) * 180).toFixed(2) + ")");
    $("[data-ch-dfl]").textContent = S.floor === 0 ? "G" : S.floor;
    $("[data-ch-dsub]").textContent = dialLine(S.floor);
    dial.setAttribute("aria-valuenow", S.floor);
    dial.setAttribute("aria-valuetext", ORD(S.floor) + ", " + dialLine(S.floor));
  }
  var drag = null, keyT = 0;
  dial.addEventListener("pointerdown", function (e) { drag = dial.getBoundingClientRect(); dial.classList.add("is-drag"); try { dial.setPointerCapture(e.pointerId); } catch (_) {} turn(e); });
  dial.addEventListener("pointermove", function (e) { if (drag) turn(e); });
  function release() { if (!drag) return; drag = null; dial.classList.remove("is-drag"); open(S.floor); }
  dial.addEventListener("pointerup", release); dial.addEventListener("pointercancel", release);
  function turn(e) {
    // the dial's centre is the brass hub: the foot of the half circle, inside the scaled box
    var k = drag.width / 250, cx = drag.left + drag.width / 2, cy = drag.top + 125 * k;
    var a = Math.atan2(e.clientY - cy, e.clientX - cx); if (a > 0) a = e.clientX < cx ? -Math.PI : 0;
    lift(Math.round(((a + Math.PI) / Math.PI) * TOP));
  }
  function lift(f) {   // the dial moves: the floor follows; the plan goes back into the tower until it settles
    f = Math.max(0, Math.min(TOP, f));
    if (f === S.floor) return;
    run++; S.floor = f; S.focus = null; S.drawer = 0; flat(false);
    view(); paintDial(); if (S.open) heading(); pins();
  }
  dial.addEventListener("keydown", function (e) {
    var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key];
    if (e.key === "Home") d = -S.floor; if (e.key === "End") d = TOP - S.floor;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(S.floor); return; }
    if (!d) return; e.preventDefault();
    lift(S.floor + d);
    clearTimeout(keyT); keyT = setTimeout(function () { open(S.floor); }, 650);
  });

  /* ---------- a floor, opened ---------- */
  function heading() {
    var f = S.floor, k = kindOf(f), z = FLOORS[f].zone, fh = $("[data-ch-fh]"), fs = $("[data-ch-fs]");
    if (k === "hotel") {
      var pio = D.pioneer && f >= D.pioneer[0] && f <= D.pioneer[1];
      fh.innerHTML = "Floor <em>" + f + "</em>";
      fs.innerHTML = "Deluxe to three bedrooms<span>" + free(f) + " of 6 still available</span>" + (pio ? '<span class="ch-badge">Pioneer floor</span>' : "");
    } else if (k === "penthouse") {
      fh.innerHTML = "The <em>penthouse</em>";
      fs.innerHTML = esc(z.label) + "<span>Floors " + z.from + "–" + z.to + "</span>";
    } else {
      fh.innerHTML = esc(z ? z.name : ORD(f));
      fs.innerHTML = esc(z ? z.label : "") + "<span>" + (z && z.from !== z.to ? "Floors " + z.from + "–" + z.to : ORD(f)) + " · shared by every owner</span>";
    }
  }
  function open(f, focus) {
    S.floor = f; S.focus = focus || null; S.open = true;
    sec.classList.add("is-floor");
    heading(); paintDial(); pins();
    var k = kindOf(f);
    if (!T3) { flat(k !== "amenity"); return Promise.resolve(); }
    return tween({ cam: 1 }, S.cam > .99 ? 1 : 900).then(function () { return k === "hotel" ? tween({ drawer: 1 }, 1400) : null; }).then(pins);
  }
  function close() {
    S.open = false; S.focus = null; flat(false);
    sec.classList.remove("is-floor"); pins();
    if (!T3) return;
    tween({ drawer: 0 }, S.drawer > .01 ? 700 : 1).then(function () { return tween({ cam: 0 }, 900); });
  }
  $("[data-ch-all]").addEventListener("click", close);
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !S.open) return;
    var r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) return;   // only while the section is on screen
    e.preventDefault(); close(); try { dial.focus({ preventScroll: true }); } catch (_) { dial.focus(); }
  });

  /* ---------- Show me ---------- */
  $$("[data-ch-f]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-ch-f"); S.filter = S.filter === v ? null : v;
      $$("[data-ch-f]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-ch-f") === S.filter)); });
      if (T3) { view(); T3.refresh(); }
      pins();
    });
  });

  /* ---------- the homes' seals ---------- */
  var pinBox = $("[data-ch-pins]"), PIN = {};
  HOMES.concat(["PH"]).forEach(function (L) {
    var el = document.createElement("div"); el.className = "ch-pin" + (L === "PH" ? " is-ph" : ""); el.setAttribute("data-l", L); el.hidden = true;
    el.innerHTML = '<button type="button" class="ch-seal" aria-expanded="false">' + L + '</button><div class="ch-card" role="group"></div>';
    pinBox.appendChild(el); PIN[L] = el;
  });
  function homeAt(L) { return L === "PH" ? UNIT.PH : UNIT[S.floor + L]; }
  function stateOf(u) { return S.sel.indexOf(u.code) > -1 ? "mine" : u.status === "sold" ? "sold" : "available"; }
  function cardHTML(u) {
    var t = TYPE[u.type], st = stateOf(u), name = u.code === "PH" ? "The penthouse" : u.code + " · " + t.name;
    var acts = st === "sold" ? '<span class="ch-act is-sold">Sold</span>'
      : st === "mine" ? '<a class="ch-act" href="#register" data-ch-reserve>Yours · Reserve</a><button type="button" class="ch-act is-quiet" data-ch-release="' + u.code + '">Release</button>'
      : '<button type="button" class="ch-act" data-ch-claim="' + u.code + '">Claim this home</button>';
    return '<span class="ch-ck">' + esc(t.kind) + (u.code === "PH" ? " · floors " + u.floors[0] + "–" + u.floors[1] : "") + "</span><strong>" + esc(name) + "</strong><small>" + t.sqm + " m² · " + usd(t.price) + '</small><div class="ch-acts">' + acts + "</div>";
  }
  function pins() {
    var k = kindOf(S.floor);
    HOMES.concat(["PH"]).forEach(function (L) {
      var el = PIN[L], show = S.open && (L === "PH" ? k === "penthouse" : k === "hotel");
      el.hidden = !show; if (!show) { el.classList.remove("is-focus"); return; }
      var u = homeAt(L); if (!u) { el.hidden = true; return; }
      var st = stateOf(u);
      ["available", "sold", "mine"].forEach(function (s) { el.classList.toggle("is-" + s, s === st); });
      el.classList.toggle("is-dim", !!(S.filter && u.type !== S.filter));
      el.classList.toggle("is-focus", S.focus === L);
      var seal = el.querySelector(".ch-seal");
      seal.setAttribute("aria-expanded", String(S.focus === L));
      seal.setAttribute("aria-label", (u.code === "PH" ? "The penthouse" : u.code + ", " + TYPE[u.type].name) + ", " + (st === "mine" ? "yours" : st));
      var card = el.querySelector(".ch-card"), h = cardHTML(u);
      if (card.innerHTML !== h) {   // keep the keyboard where it was: on the card's action
        var had = card.contains(document.activeElement); card.innerHTML = h;
        if (had) { var fa = card.querySelector(".ch-act[href], button.ch-act"); if (fa) try { fa.focus({ preventScroll: true }); } catch (_) {} }
      }
    });
    if (S.open && flatOn) flat(true);
  }
  pinBox.addEventListener("click", function (e) {
    var t = e.target.closest("[data-ch-claim]"); if (t) { claim(t.getAttribute("data-ch-claim")); return; }
    if ((t = e.target.closest("[data-ch-release]"))) { toggle(t.getAttribute("data-ch-release")); return; }
    if ((t = e.target.closest("[data-ch-reserve]"))) { e.preventDefault(); go(); return; }
    if ((t = e.target.closest(".ch-seal"))) {
      var L = t.parentNode.getAttribute("data-l"), u = homeAt(L); if (!u) return;
      if (S.focus !== L) { S.focus = L; pins(); return; }
      if (stateOf(u) === "available") claim(u.code);
    }
  });
  // the tower reports where the homes sit on screen, every frame it draws
  function onLayout(o) {
    var k = kindOf(S.floor), on = S.open && (k === "hotel" ? !!o.homes : k === "penthouse" ? !!o.ph && o.cam > .9 : false);
    pinBox.classList.toggle("is-on", on);
    if (!on) return;
    var W = sec.clientWidth;
    if (k === "hotel") {
      var b = o.box, above = W < 860, below = !above && b[2] + 260 > W;   // phones: the card above the plan; tight windows: under it
      HOMES.forEach(function (L) {
        var p = o.homes[L], el = PIN[L];
        el.style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px)";
        if (above) { el.style.setProperty("--cx", ((b[0] + b[2]) / 2 - p[0]).toFixed(1) + "px"); el.style.setProperty("--cy", (b[1] - p[1] + 4).toFixed(1) + "px"); }
        else if (below) { el.style.setProperty("--cx", ((b[0] + b[2]) / 2 - p[0]).toFixed(1) + "px"); el.style.setProperty("--cy", (b[3] - p[1] - 4).toFixed(1) + "px"); }
        else { el.style.setProperty("--cx", (b[2] - p[0] + 6).toFixed(1) + "px"); el.style.setProperty("--cy", ((b[1] + b[3]) / 2 - p[1]).toFixed(1) + "px"); }
        el.classList.toggle("is-below", below); el.classList.toggle("is-above", above);
      });
      if (stampAt) stampAt = o.homes[stampAt.L] ? { L: stampAt.L, p: o.homes[stampAt.L] } : stampAt;
    } else {
      var el = PIN.PH, p = o.ph, nb = W < 860;
      el.style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px)";
      el.style.setProperty("--cx", nb ? "0px" : "30px"); el.style.setProperty("--cy", nb ? "28px" : "0px");
      el.classList.toggle("is-below", nb);
      if (stampAt && stampAt.L === "PH") stampAt.p = p;
    }
  }

  /* ---------- the claim: the house's wax seal, pressed onto the home ---------- */
  var stamp = $("[data-ch-stamp]"), stampAt = null;
  function sealPoint(L) {   // where the seal sits on screen right now (3D or the flat plan)
    var el = flatOn ? $('[data-fp3="' + L + '"].fp3-tag', flatBox) || $(".ch-flat-card", flatBox) : PIN[L] && PIN[L].querySelector(".ch-seal");
    if (!el) return null;
    var r = el.getBoundingClientRect(), s = sec.getBoundingClientRect();
    return [r.left + r.width / 2 - s.left, r.top + r.height / 2 - s.top];
  }
  function claim(code) {
    var u = UNIT[code]; if (!u || u.status === "sold" || S.sel.indexOf(code) > -1) return;
    var L = u.code === "PH" ? "PH" : u.letter, p0 = sealPoint(L);
    S.sel.push(code); save();
    stampAt = p0 ? { L: L, p: p0 } : null;
    var t0 = performance.now(), ms = CALM ? 1 : 1300, landed = false;
    (function step(now) {
      var k = Math.min(1, (now - t0) / ms);
      if (stampAt) {
        var e = k < .45 ? k / .45 : 1, sc = k < .45 ? 2.4 - 1.4 * (1 - Math.pow(1 - e, 3)) : 1 - (k - .45) / .55 * .72;
        stamp.style.transform = "translate(" + stampAt.p[0].toFixed(1) + "px," + stampAt.p[1].toFixed(1) + "px) scale(" + sc.toFixed(3) + ")";
        stamp.style.opacity = (k < .45 ? e : 1 - Math.max(0, (k - .7) / .3)).toFixed(3);
        stamp.style.setProperty("--ring", k > .45 ? (1 - (k - .45) / .55).toFixed(3) : 0); stamp.style.setProperty("--rs", (1 + (k > .45 ? (k - .45) * 1.6 : 0)).toFixed(3));
      }
      if (!landed && k >= .45) { landed = true; refresh(); }   // the moment it lands: the home turns to wax, its windows to gold
      if (k < 1) requestAnimationFrame(step); else { stamp.style.opacity = 0; stampAt = null; }
    })(t0);
  }
  function toggle(code) {
    var u = UNIT[code]; if (!u || u.status === "sold") return;
    var i = S.sel.indexOf(code); if (i > -1) S.sel.splice(i, 1); else S.sel.push(code);
    save(); refresh();
  }
  function refresh() { if (T3) { view(); T3.refresh(); } pins(); ribbon(); toForm(); paintDial(); if (S.open) heading(); }

  /* ---------- your seals ---------- */
  var rib = $("[data-ch-ribbon]"), ribT = 0;
  function ribbon() {
    var n = S.sel.length;
    $("[data-ch-rseals]").innerHTML = S.sel.map(function (c) {
      var u = UNIT[c]; return '<li><button type="button" class="ch-rseal" data-ch-to="' + c + '" aria-label="' + esc((c === "PH" ? "The penthouse" : c + ", " + TYPE[u.type].name) + ": show it") + '">' + esc(c) + "</button></li>";
    }).join("");
    clearTimeout(ribT);
    if (n) { rib.hidden = false; requestAnimationFrame(function () { rib.classList.add("is-on"); }); }
    else { rib.classList.remove("is-on"); ribT = setTimeout(function () { rib.hidden = true; }, 500); }
  }
  rib.addEventListener("click", function (e) {
    var t = e.target.closest("[data-ch-to]");
    if (t) { var u = UNIT[t.getAttribute("data-ch-to")]; open(u.floor, u.code === "PH" ? "PH" : u.letter); return; }
    if (e.target.closest("[data-ch-go]")) { e.preventDefault(); go(); }
  });
  function scrollToEl(el, off) {
    var y = el.getBoundingClientRect().top + window.scrollY - (off || 0);
    if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { duration: 1.6 }); else window.scrollTo({ top: y, behavior: CALM ? "auto" : "smooth" });
  }
  function go() { toForm(); var r = document.getElementById("register"); if (r) scrollToEl(r, 70); }

  /* ---------- without WebGL (or before the tower is ready): the floor's plan as a card ---------- */
  var flatBox = $("[data-ch-flat]"), flatOn = false;
  function flat(on) {
    flatOn = !!on && !T3;
    flatBox.hidden = !flatOn; if (!flatOn) { flatBox.innerHTML = ""; return; }
    var k = kindOf(S.floor), html = "";
    if (k === "hotel" && window.ISA_PLATE) {
      var units = {};
      FLOORS[S.floor].units.forEach(function (u) {
        var st = stateOf(u), t = TYPE[u.type];
        units[u.letter] = { attr: 'data-ch-pick="' + u.letter + '"', state: st, label: st === "sold" ? "Sold" : t.name, labelOpen: t.name + " · " + t.sqm + " m²", title: u.code + " · " + t.name };
      });
      html = window.ISA_PLATE.html({ units: units, focus: S.filter ? HOMES.filter(function (L) { return LETTER_TYPE[L] === S.filter; }) : null, caption: ORD(S.floor) + " · indicative layout", alt: ORD(S.floor) + ", indicative plan of the floor" });
    }
    var fu = S.focus ? homeAt(S.focus) : k === "penthouse" ? UNIT.PH : null;
    html += fu ? '<div class="ch-flat-card ch-card-in">' + cardHTML(fu) + "</div>" : k === "hotel" ? '<p class="ch-flat-hint">Choose a home on the plan.</p>' : "";
    flatBox.innerHTML = html;
  }
  flatBox.addEventListener("click", function (e) {
    var t = e.target.closest("[data-ch-claim]"); if (t) { claim(t.getAttribute("data-ch-claim")); return; }
    if ((t = e.target.closest("[data-ch-release]"))) { toggle(t.getAttribute("data-ch-release")); return; }
    if ((t = e.target.closest("[data-ch-reserve]"))) { e.preventDefault(); go(); return; }
    if ((t = e.target.closest("[data-ch-pick]"))) { S.focus = t.getAttribute("data-ch-pick"); flat(true); }
  });

  /* ---------- the reservation form: the selection carried in, without reselecting ---------- */
  var form = document.getElementById("regForm");
  function label(c) { var u = UNIT[c], t = TYPE[u.type]; return u.type === "four-bedroom" ? "The penthouse, floors " + u.floors[0] + "–" + u.floors[1] + " (" + t.sqm + " m², " + usd(t.price) + ")" : "Unit " + c + ", " + ({ "studio": "deluxe", "one-bedroom": "one-bedroom", "two-bedroom": "two-bedroom", "three-bedroom": "three-bedroom" }[u.type] || t.name.toLowerCase()) + " " + (u.type === "three-bedroom" ? "private residence" : "hotel apartment") + ", " + ORD(u.floor).toLowerCase() + " (" + t.sqm + " m², " + usd(t.price) + ")"; }
  function toForm() {
    if (!form) return;
    var box = form.querySelector("[data-rf-sel]"), list = form.querySelector("[data-rf-sel-list]"), hid = form.querySelector("[data-rf-units]"), sel = form.elements.interest, qty = form.elements.quantity;
    if (!box || !sel) return;
    var n = S.sel.length; box.hidden = !n;
    hid.value = S.sel.map(label).join("; ");
    if (!n) { var o0 = sel.querySelector('option[value="selection"]'); if (o0 && sel.value === "selection") sel.value = ""; return; }
    var sum = S.sel.reduce(function (a, c) { return a + TYPE[UNIT[c].type].price; }, 0);
    list.innerHTML = S.sel.map(function (c) { return "<li><span><b>" + esc(c === "PH" ? "Penthouse" : c) + "</b> · " + esc(label(c).replace(/^Unit \w+, |^The penthouse, /, "")) + '</span><button type="button" data-rf-rm="' + c + '">Remove</button></li>'; }).join("");
    form.querySelector("[data-rf-sel-total]").textContent = usd(sum);
    var types = S.sel.map(function (c) { return UNIT[c].type; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    var opt = sel.querySelector('option[value="selection"]');
    if (!opt) { opt = document.createElement("option"); opt.value = "selection"; sel.insertBefore(opt, sel.children[1] || null); }
    opt.textContent = "My selected units (" + n + ", listed above)";
    sel.value = types.length === 1 && n === 1 ? types[0] : "selection";
    if (qty) qty.value = n;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }
  if (form) form.addEventListener("click", function (e) {
    var r = e.target.closest("[data-rf-rm]"); if (r) { e.preventDefault(); toggle(r.getAttribute("data-rf-rm")); }
    if (e.target.closest("[data-rf-sel-edit]")) { e.preventDefault(); scrollToEl(sec, 0); }
  });

  /* ---------- the live tower ----------
     Until the tower draws its first frame, the stage holds a still of that same frame (one per framing: wide,
     narrow, phone), so the first thing anyone sees is the tower they will use; the live canvas then takes over. */
  var host = $("[data-ch-3d]"), still = $("[data-ch-still]"), loading = false;
  var PHONE = window.matchMedia("(max-width: 860px), (pointer: coarse)");
  function frameStill() {
    if (!still || sec.classList.contains("is-3d")) return;
    var r = sec.getBoundingClientRect(); if (!r.width) return;
    var k = PHONE.matches && r.width / r.height < .9 ? "mobile" : r.width / r.height < .9 ? "narrow" : "wide";
    var src = "assets/choose/still-" + k + ".webp?v=2";
    if (still.getAttribute("src") !== src) still.setAttribute("src", src);
  }
  frameStill();
  if ("ResizeObserver" in window) new ResizeObserver(frameStill).observe(sec); else window.addEventListener("resize", frameStill);
  function load3D() {
    if (loading) return; loading = true;
    var c = document.createElement("canvas"), ok = false;
    try { ok = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) {}
    if (!ok) return;
    import("./choose-tower.js?v=1").then(function (m) {
      return m.mount(host, {
        inv: inv, calm: CALM, onLayout: onLayout,
        onPick: function (f, L) { if (kindOf(f) === "hotel" || kindOf(f) === "penthouse") { lift(f); open(f, kindOf(f) === "penthouse" ? "PH" : L); } },
        onFirstFrame: function () { sec.classList.add("is-3d"); }
      });
    }).then(function (api) {
      T3 = api;
      if (S.open) { S.cam = 1; S.drawer = kindOf(S.floor) === "hotel" ? 1 : 0; flat(false); }
      view(); T3.refresh(); pins();
    }).catch(function (e) { if (window.console) console.warn("[isabella] the live tower is unavailable; the still and the plan cards stay", e); });
  }
  // made ready early: once the page has loaded and gone quiet (the model's bytes are shared with the building scene,
  // so this only parses them), and at the latest as the section comes within three screens
  function soon() { setTimeout(function () { (window.requestIdleCallback || function (f) { setTimeout(f, 600); })(function () { load3D(); }, { timeout: 4000 }); }, 3500); }
  if (document.readyState === "complete") soon(); else window.addEventListener("load", soon);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) { if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); load3D(); } }, { rootMargin: "300% 0px" });
    io.observe(sec);
  } else load3D();

  // deep link: ?unit=23B opens that home
  paintDial(); ribbon(); toForm();
  var q = (new URLSearchParams(location.search).get("unit") || "").toUpperCase();
  if (UNIT[q]) { S.floor = UNIT[q].floor; open(UNIT[q].floor, q === "PH" ? "PH" : UNIT[q].letter); }
  window.ISA_CHOOSE = { state: S, floors: FLOORS, open: open, close: close, lift: lift, claim: claim, toggle: toggle, tower: function () { return T3; } };
})();
