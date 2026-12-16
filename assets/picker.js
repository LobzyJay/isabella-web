/* ==========================================================================
   v33.19 — UNIT OF INTEREST: a jewel-box picker over the form's native select.
   The native <select id="rfInterest"> stays the one truth (the form logic, validation and the
   Reserve buttons elsewhere all read and write it); this only dresses it. The button opens a
   panel of residences in two groups, hotel apartments and residences, each with its size and price.
   Keyboard: Enter/Space/↓ opens; ↑ ↓ Home End move; Enter picks; Esc closes. Screen readers get a
   listbox with options; the native select is hidden from them to avoid saying everything twice.
   ========================================================================== */
(function () {
  "use strict";
  var sel = document.getElementById("rfInterest");
  if (!sel) return;
  var field = sel.closest(".rf-field") || sel.parentNode, label = field.querySelector('label[for="rfInterest"]');
  var SITE = {}; try { SITE = JSON.parse(document.querySelector("[data-rl-data]").textContent); } catch (e) {}
  var byId = {}; (SITE.units || []).forEach(function (u) { byId[u.id] = u; });
  // v76: the form says "Deluxe" for the studio; the shared data and the value keep "studio"
  var NAME = { studio: "Deluxe" }, pkName = function (u) { return NAME[u.id] || u.name; };
  var usd = function (n) { return "US$" + Math.round(n).toLocaleString("en-US"); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  var wrap = document.createElement("div"); wrap.className = "pk";
  var btn = document.createElement("button"); btn.type = "button"; btn.className = "pk-btn"; btn.id = "rfInterestBtn";
  btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false");
  if (label) { label.id = label.id || "rfInterestLbl"; label.setAttribute("for", "rfInterestBtn"); btn.setAttribute("aria-labelledby", label.id + " rfInterestBtn"); }
  btn.setAttribute("aria-describedby", "rfInterestError");
  var list = document.createElement("div"); list.className = "pk-list"; list.id = "rfInterestList"; list.setAttribute("role", "listbox"); list.tabIndex = -1; list.setAttribute("data-lenis-prevent", ""); list.setAttribute("data-no-steps", "");
  if (label) list.setAttribute("aria-labelledby", label.id);
  btn.setAttribute("aria-controls", list.id);

  var opts = [];
  function optHTML(o) {
    var u = byId[o.value];
    if (!u) return '<span class="pk-o-n"><b>' + esc(o.value === "undecided" ? "Undecided" : o.text) + "</b><small>" + (o.value === "undecided" ? "Our team will advise you" : "") + "</small></span>";
    return '<span class="pk-o-n"><b>' + esc(pkName(u)) + "</b><small>" + u.sqm + " m² · " + esc(u.kind) + '</small></span><span class="pk-o-p">' + usd(u.price) + "</span>";
  }
  Array.prototype.forEach.call(sel.children, function (ch) {
    if (ch.tagName === "OPTGROUP") {
      var g = document.createElement("div"); g.className = "pk-g" + (/resid/i.test(ch.label) ? " is-res" : ""); g.setAttribute("role", "group");
      var h = document.createElement("div"); h.className = "pk-gh"; h.id = "pkg" + opts.length; h.innerHTML = "<i></i>" + esc(ch.label) + '<span>' + ch.children.length + "</span>";
      g.setAttribute("aria-labelledby", h.id); g.appendChild(h);
      Array.prototype.forEach.call(ch.children, function (o) { g.appendChild(make(o)); });
      list.appendChild(g);
    } else if (ch.value) list.appendChild(make(ch));
  });
  function make(o) {
    var d = document.createElement("div"); d.className = "pk-o"; d.id = "pko-" + o.value; d.setAttribute("role", "option"); d.setAttribute("data-v", o.value); d.setAttribute("aria-selected", "false");
    d.innerHTML = optHTML(o) + '<i class="pk-tick" aria-hidden="true"></i>';
    opts.push(d); return d;
  }
  // the native select stays in the form, out of sight and out of the tab order
  sel.classList.add("pk-native"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
  sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(btn); wrap.appendChild(list); wrap.appendChild(sel);

  function paint() {
    var v = sel.value, o = sel.options[sel.selectedIndex], u = byId[v];
    btn.classList.toggle("is-empty", !v);
    btn.innerHTML = !v ? '<span class="pk-ph">Choose your unit</span><i class="pk-car" aria-hidden="true"></i>'
      : '<span class="pk-v">' + (u ? '<em class="' + (u.group === "residence" ? "res" : "hot") + '">' + esc(u.group === "residence" ? "Residence" : "Hotel apartment") + "</em><b>" + esc(pkName(u)) + "</b><small>" + u.sqm + " m² · " + usd(u.price) + "</small>" : "<b>" + esc(o ? o.text.replace(/ — .*/, "") : v) + "</b>") + '</span><i class="pk-car" aria-hidden="true"></i>';
    opts.forEach(function (d) { d.setAttribute("aria-selected", d.getAttribute("data-v") === v ? "true" : "false"); });
    wrap.classList.toggle("is-invalid", sel.getAttribute("aria-invalid") === "true");
  }
  var at = -1;
  function hi(k) { at = Math.max(0, Math.min(opts.length - 1, k)); opts.forEach(function (d, j) { d.classList.toggle("is-hi", j === at); }); list.setAttribute("aria-activedescendant", opts[at].id); var o = opts[at]; var top = o.offsetTop, bot = top + o.offsetHeight; if (top < list.scrollTop) list.scrollTop = top - 8; else if (bot > list.scrollTop + list.clientHeight) list.scrollTop = bot - list.clientHeight + 8; }
  /* v76 (review fix 4): the panel used to be clipped by its section (overflow: clip) and swallowed by the page's own touch handling.
     Phones now get it as a bottom sheet over the page (moved to <body> while open, so nothing can clip it); wider screens open it
     up or down, whichever side has room inside the section. Either way the list scrolls on its own (data-lenis-prevent, steps.js). */
  var sheetMQ = window.matchMedia("(max-width: 700px), (pointer: coarse) and (max-width: 900px)");
  var scrim = document.createElement("div"); scrim.className = "pk-scrim"; scrim.addEventListener("click", function () { close(true); });
  var sheeted = false;
  function unsheet() { if (!sheeted) return; sheeted = false; list.classList.remove("pk-sheet", "is-live"); if (scrim.parentNode) scrim.parentNode.removeChild(scrim); wrap.appendChild(list); document.documentElement.classList.remove("pk-lock"); }
  function open() {
    if (wrap.classList.contains("is-open")) return;
    if (sheetMQ.matches) {
      sheeted = true; list.style.maxHeight = ""; document.body.appendChild(scrim); document.body.appendChild(list);
      list.classList.add("pk-sheet"); void list.offsetWidth; list.classList.add("is-live"); document.documentElement.classList.add("pk-lock");
      wrap.classList.remove("is-up");
    } else {
      var r = btn.getBoundingClientRect(), sc = (field.closest("section") || document.body).getBoundingClientRect();
      var below = Math.min(window.innerHeight, sc.bottom) - r.bottom, above = r.top - Math.max(0, sc.top), up = below < 300 && above > below;
      wrap.classList.toggle("is-up", up);
      list.style.maxHeight = Math.max(180, Math.min(420, (up ? above : below) - 16)) + "px";   // never taller than the room on that side
    }
    wrap.classList.add("is-open"); btn.setAttribute("aria-expanded", "true");
    var k = opts.findIndex(function (d) { return d.getAttribute("data-v") === sel.value; }); hi(k < 0 ? 0 : k);
    list.focus({ preventScroll: true });
    if (window.gsap) window.gsap.fromTo(opts, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .3, stagger: .025, ease: "power3.out" });
  }
  function close(focusBtn) { if (!wrap.classList.contains("is-open")) return; wrap.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); unsheet(); if (focusBtn) btn.focus({ preventScroll: true }); }
  function pick(d) {
    sel.value = d.getAttribute("data-v");
    sel.dispatchEvent(new Event("input", { bubbles: true })); sel.dispatchEvent(new Event("change", { bubbles: true }));
    close(true);
    btn.classList.remove("is-picked"); void btn.offsetWidth; btn.classList.add("is-picked");
  }
  ["touchstart", "touchmove", "wheel"].forEach(function (t) { list.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
  btn.addEventListener("click", function () { wrap.classList.contains("is-open") ? close(true) : open(); });
  btn.addEventListener("keydown", function (e) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(); } });
  list.addEventListener("click", function (e) { var d = e.target.closest(".pk-o"); if (d) pick(d); });
  list.addEventListener("pointermove", function (e) { var d = e.target.closest(".pk-o"); if (d) { var k = opts.indexOf(d); if (k !== at) hi(k); } });
  list.addEventListener("keydown", function (e) {
    var k = e.key;
    if (k === "ArrowDown") { e.preventDefault(); hi(at + 1); }
    else if (k === "ArrowUp") { e.preventDefault(); hi(at - 1); }
    else if (k === "Home") { e.preventDefault(); hi(0); }
    else if (k === "End") { e.preventDefault(); hi(opts.length - 1); }
    else if (k === "Enter" || k === " ") { e.preventDefault(); pick(opts[at]); }
    else if (k === "Escape") { e.preventDefault(); close(true); }
    else if (k === "Tab") close(false);
  });
  document.addEventListener("pointerdown", function (e) { if (!wrap.contains(e.target) && !list.contains(e.target)) close(false); });
  sel.addEventListener("change", paint);
  // the form's own validation marks the select; mirror it, and send focus to the button
  new MutationObserver(paint).observe(sel, { attributes: true, attributeFilter: ["aria-invalid"] });
  sel.addEventListener("focus", function () { btn.focus(); });
  // Reserve buttons elsewhere set the value without a change event sometimes: watch for it cheaply
  var last = sel.value; setInterval(function () { if (sel.value !== last) { last = sel.value; paint(); } }, 400);
  sel.closest("form") && sel.closest("form").addEventListener("reset", function () { setTimeout(paint, 0); });
  paint();
})();
