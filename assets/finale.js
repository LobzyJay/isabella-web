/* ==========================================================================
   v41 (9 Dec) — THE FINALE
   RESERVE A UNIT: one asset, used as a doorway. Between the words and the form stands a Medici arch; as
   the section arrives the tower rises inside it (the window opens from the ground up), a gold line traces
   the arch, light runs down the glass once, and the tower drifts gently with the scroll.
   YOUR QUESTIONS, ANSWERED: a concierge. Topics, search and the sales desk on the left; on the right, the
   questions of ONE topic at a time (v42: no long list), the first answer open, lines arriving one after
   another; price lists set as a ledger. Search looks across every topic. Same questions and answers as before
   (the site's list, data-fq-data); the old FAQ script (reserve.js) no longer finds its markup and stands down.
   ========================================================================== */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches, gsap = window.gsap, ST = window.ScrollTrigger;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function onSight(els, fn, th) {
    if (!("IntersectionObserver" in window) || reduced) { els.forEach(fn); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } }); }, { threshold: th || .2 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- the doorway ---------- */
  var arch = $("[data-rs-arch]");
  if (arch) {
    onSight([arch], function (a) { a.classList.add("is-in"); }, .3);
    var img = $("[data-rs-arch-img]", arch);
    // v45: the box may hold the turning tower (a short portrait film); it plays only while it is on screen
    var turn = $("video[data-rs-turn]", arch);
    // v57 (12 Dec, Adewale): a loading state for the film. A warm placeholder shows until the poster (the tower itself) has loaded;
    // the poster sits under the video; the video stays clear until it is really playing, then fades in over .6s (finale.css).
    // Poster and video start loading when the box is within about a screen and a half.
    var poster = $("img[data-rs-poster]", arch);
    function posterIn() { arch.classList.add("is-poster"); }
    if (poster) {
      poster.addEventListener("load", posterIn);
      var loadPoster = function () { if (!poster.getAttribute("src") && poster.dataset.src) poster.src = poster.dataset.src; if (poster.complete && poster.naturalWidth) posterIn(); };
      if (!("IntersectionObserver" in window)) loadPoster();
      else { var pio = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { loadPoster(); if (turn && turn.preload !== "auto") turn.preload = "auto"; pio.disconnect(); } }, { rootMargin: Math.round(innerHeight * 1.5) + "px 0px" }); pio.observe(arch); }
    }
    if (turn) turn.addEventListener("playing", function () { arch.classList.add("is-film"); });
    if (turn && "IntersectionObserver" in window) {
      turn.muted = true;
      if (!reduced) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var p = turn.play(); if (p && p.catch) p.catch(function () {}); } else turn.pause(); }); }, { threshold: .2 }).observe(turn);
    }
    if (!reduced && gsap && ST && img) { gsap.registerPlugin(ST); gsap.fromTo(img, { yPercent: -2 }, { yPercent: 2, ease: "none", scrollTrigger: { trigger: arch, start: "top bottom", end: "bottom top", scrub: .6 } }); }
  }

  /* ---------- the concierge ---------- */
  var fq = $("[data-fq2]");
  if (!fq) return;
  var F = []; try { F = JSON.parse($("[data-fq-data]", fq).textContent); } catch (e) {}
  if (!F.length) return;
  var list = $("[data-fq2-list]", fq), topics = $("[data-fq2-topics]", fq), srch = $("[data-fq2-search]", fq), found = $("[data-fq2-found]", fq), none = $("[data-fq2-none]", fq), tally = $("[data-fq2-tally]", fq);
  var ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"], query = "";
  var total = F.reduce(function (n, c) { return n + c.q.length; }, 0);
  if (tally) tally.textContent = total + " answers · " + F.length + " topics";
  function esc(t) { return String(t).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }
  // the words people use, and the words the answers use
  var SYN = { deposit: "down payment", deposits: "down payment", resell: "sell", resale: "sell", reselling: "sell", rent: "let", renting: "let", rental: "let", income: "income", yield: "rental income", roi: "return", location: "victoria island", address: "victoria island", manager: "manage", operator: "operator", completion: "completed", finish: "completed" };
  function terms() { if (!query) return []; var t = [query]; if (SYN[query] && t.indexOf(SYN[query]) < 0) t.push(SYN[query]); return t; }
  function mark(t) { var h = esc(t), ts = terms(); if (!ts.length) return h; var re = new RegExp("(" + ts.map(function (x) { return esc(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "ig"); return h.replace(re, "<mark>$1</mark>"); }
  // an answer: its first line is said; a list of "item: figure" lines is set as a ledger
  function answerHTML(a) {
    return String(a).split("\n").map(function (line, li) {
      var kv = li ? line.split(": ") : [line];
      if (kv.length === 2 && kv[1].length < 34) return '<div class="fq2-row" style="--i:' + li + '"><span>' + mark(kv[0]) + '</span><i aria-hidden="true"></i><b>' + mark(kv[1]) + "</b></div>";
      return '<p style="--i:' + li + '">' + mark(line) + "</p>";
    }).join("");
  }
  var items = [], groups = [], tbtns = [], n = 0;
  F.forEach(function (c, ci) {
    var g = document.createElement("section"); g.className = "fq2-g"; g.id = "fq2-g" + ci; g.setAttribute("aria-labelledby", "fq2-gt" + ci);
    g.innerHTML = '<h3 class="fq2-gt" id="fq2-gt' + ci + '"><b>' + ROMAN[ci] + "</b><span>" + esc(c.c) + "</span><small>" + c.q.length + (c.q.length > 1 ? " answers" : " answer") + "</small></h3>";
    c.q.forEach(function (e, qi) {
      n++; var id = ci + "-" + qi, it = document.createElement("div"); it.className = "fq2-item";
      it.innerHTML = '<h4 class="fq2-q"><button type="button" id="fq2q' + id + '" aria-expanded="false" aria-controls="fq2a' + id + '"><b class="fq2-n">' + (n < 10 ? "0" : "") + n + '</b><span class="fq2-qt"></span><i class="fq2-pm" aria-hidden="true"></i></button></h4>' +
        '<div class="fq2-a" id="fq2a' + id + '" role="region" aria-labelledby="fq2q' + id + '"><div class="fq2-a-in"></div></div>';
      g.appendChild(it);
      items.push({ el: it, ci: ci, e: e, btn: it.querySelector("button"), qt: it.querySelector(".fq2-qt"), a: it.querySelector(".fq2-a"), ain: it.querySelector(".fq2-a-in") });
    });
    list.appendChild(g); groups.push(g);
    var tb = document.createElement("button"); tb.type = "button"; tb.innerHTML = "<b>" + ROMAN[ci] + "</b><span>" + esc(c.c) + "</span><small>" + c.q.length + "</small>";
    tb.setAttribute("role", "tab"); tb.id = "fq2-t" + ci; tb.setAttribute("aria-controls", "fq2-g" + ci); g.setAttribute("role", "tabpanel"); g.setAttribute("aria-labelledby", "fq2-t" + ci);
    tb.addEventListener("click", function () { goTopic(ci); }); topics.appendChild(tb); tbtns.push(tb);
  });
  function paint() { items.forEach(function (it) { it.qt.innerHTML = mark(it.e.q); it.ain.innerHTML = answerHTML(it.e.a); }); }
  paint();

  var open = null;
  function setOpen(it, on) {
    it.el.classList.toggle("is-open", on); it.btn.setAttribute("aria-expanded", on ? "true" : "false");
    it.a.style.height = on ? it.ain.offsetHeight + "px" : "0px";
  }
  function toggle(it, force) {
    var on = force === undefined ? open !== it : force;
    if (open && open !== it) setOpen(open, false);
    setOpen(it, on); open = on ? it : null;
  }
  items.forEach(function (it, k) {
    it.btn.addEventListener("click", function () { toggle(it); });
    it.btn.addEventListener("keydown", function (e) {
      var vis = items.filter(function (x) { return !x.el.hidden; }), j = vis.indexOf(it);
      if (e.key === "ArrowDown" && vis[j + 1]) { e.preventDefault(); vis[j + 1].btn.focus(); }
      if (e.key === "ArrowUp" && vis[j - 1]) { e.preventDefault(); vis[j - 1].btn.focus(); }
    });
  });
  window.addEventListener("resize", function () { if (open) open.a.style.height = open.ain.offsetHeight + "px"; });

  // topics are tabs: one topic's questions at a time, its first answer open
  var PHONE = window.matchMedia("(max-width: 760px)").matches;
  topics.setAttribute("role", "tablist");
  var cur = 0;
  function goTopic(ci, quiet) {
    if (query) { srch.value = ""; query = ""; filter(); }
    cur = ci;
    tbtns.forEach(function (b, k) { var on = k === ci; b.classList.toggle("is-on", on); b.setAttribute("aria-selected", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; });
    groups.forEach(function (g, k) { var on = k === ci; g.hidden = !on; g.classList.remove("is-shown"); if (on) { void g.offsetWidth; g.classList.add("is-shown"); } });
    // v48: on phones the questions arrive closed (one tap opens one), so the section stays short
    var first = items.filter(function (x) { return x.ci === ci; })[0]; if (first && !PHONE) toggle(first, true); else if (PHONE && open) { setOpen(open, false); open = null; }
  }
  topics.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault(); var d = (e.key === "ArrowDown" || e.key === "ArrowRight") ? 1 : -1, n2 = (cur + d + tbtns.length) % tbtns.length; goTopic(n2); tbtns[n2].focus();
  });

  // search: the answers narrow as you type, the words found are marked, the first answer opens
  function filter() {
    paint();
    var shown = 0;
    var ts = terms();
    items.forEach(function (it) { var txt = (it.e.q + " " + it.e.a).toLowerCase(), hit = !query || ts.some(function (x) { return txt.indexOf(x) >= 0; }); it.el.hidden = !hit; if (hit) shown++; });
    groups.forEach(function (g, k) { g.hidden = query ? !g.querySelector(".fq2-item:not([hidden])") : k !== cur; });
    tbtns.forEach(function (b, k) { b.classList.toggle("is-on", !query && k === cur); });
    if (found) found.textContent = query ? (shown ? shown + (shown > 1 ? " answers" : " answer") : "No match") : "";
    if (none) none.hidden = !(query && !shown);
    fq.classList.toggle("is-search", !!query);
    if (open && open.el.hidden) { setOpen(open, false); open = null; }
    if (query && shown) { var f = items.filter(function (x) { return !x.el.hidden; })[0]; toggle(f, true); }
    else if (!query && !PHONE) { var f0 = items.filter(function (x) { return x.ci === cur; })[0]; if (f0) toggle(f0, true); }
  }
  if (srch) {
    var tmo = 0;
    srch.addEventListener("input", function () { clearTimeout(tmo); tmo = setTimeout(function () { query = srch.value.trim().toLowerCase(); filter(); }, 140); });
    srch.addEventListener("keydown", function (e) { if (e.key === "Escape") { srch.value = ""; query = ""; filter(); } });
  }

  // arrival: the words of the side, then the answers one after another
  if (!reduced) {
    fq.classList.add("fq2-ready");
    onSight($$("[data-fq2-in]", fq), function (el) { el.classList.add("is-in"); }, .2);
    items.forEach(function (it) { var k = items.filter(function (x) { return x.ci === it.ci; }).indexOf(it); it.el.style.setProperty("--d", k * 70 + "ms"); });
    onSight([list], function () { items.forEach(function (it) { it.el.classList.add("is-in"); }); }, .1);
  }
  // the first topic, its first answer open
  goTopic(0);
})();
