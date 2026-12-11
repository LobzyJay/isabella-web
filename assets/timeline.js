/* ==========================================================================
   SCENE 10B — Project summary, launch countdown, timeline. No dependencies.
   · the summary and headings write themselves in when they come into view
   · a chronograph counts to the launch window (data-target on [data-tl-clock])
   · a pinned run of eight milestones raises the tower floor by floor
   ========================================================================== */
(function () {
  "use strict";
  var root = document.querySelector("[data-tl]");
  if (!root) return;
  var $ = function (s, c) { return (c || root).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var band = function (v, a, b) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- letters ---------- */
  function split(el) {
    var n = 0, label = el.textContent.replace(/\s+/g, " ").trim();
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "tl-w"; w.setAttribute("aria-hidden", "true");
            for (var k = 0; k < part.length; k++) { var ch = document.createElement("span"); ch.className = "tl-c"; ch.style.setProperty("--i", n++); ch.textContent = part[k]; w.appendChild(ch); }
            frag.appendChild(w);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(el);
    el.setAttribute("aria-label", label);
  }
  $$("[data-tl-split]").forEach(split);
  $$(".tl-sum-i").forEach(function (el, k) { el.style.setProperty("--k", k); });
  $$(".tl-dial").forEach(function (el, k) { el.style.setProperty("--k", k); });

  var intro = $(".tl-intro"), clock = $("[data-tl-clock]");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { threshold: 0.25 });
    [intro, clock].forEach(function (el) { io.observe(el); });
  } else { intro.classList.add("is-in"); clock.classList.add("is-in"); }

  /* ---------- the chronograph ---------- */
  var target = Date.parse(clock.getAttribute("data-target"));
  var dials = {}, MAX = { d: 183, h: 24, m: 60, s: 60 };   // the day ring spans half a year
  $$("[data-tl-dial]").forEach(function (el) {
    var k = el.getAttribute("data-tl-dial"), g = $(".tl-dial-ticks", el), n = k === "h" ? 24 : 60, html = "";
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, major = k === "h" ? i % 6 === 0 : i % 5 === 0, r1 = major ? 86 : 89, r2 = 94;
      html += '<line class="' + (major ? "is-major" : "") + '" x1="' + (100 + Math.sin(a) * r1).toFixed(2) + '" y1="' + (100 - Math.cos(a) * r1).toFixed(2) + '" x2="' + (100 + Math.sin(a) * r2).toFixed(2) + '" y2="' + (100 - Math.cos(a) * r2).toFixed(2) + '"/>';
    }
    g.innerHTML = html;
    var num = $("[data-tl-num]", el), digits = k === "d" ? 3 : 2, rolls = [];
    for (var j = 0; j < digits; j++) {
      // eleven cells: 9 0 1 … 9 — a count-down from 0 rolls one cell up to the top 9, then quietly resets
      var col = document.createElement("span"); col.className = "tl-roll";
      [9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (v) { var s = document.createElement("span"); s.textContent = v; col.appendChild(s); });
      col._d = -1; num.appendChild(col); rolls.push(col);
    }
    dials[k] = { el: el, arc: $(".tl-dial-arc", el), tip: $(".tl-dial-tip", el), rolls: rolls, last: "" };
  });
  var CELL = 100 / 11;
  function place(col, idx, animate) {
    col.style.transition = animate ? "" : "none";
    col.style.transform = "translateY(" + (-idx * CELL).toFixed(4) + "%)";
    if (!animate) { void col.offsetHeight; col.style.transition = ""; }
  }
  // one digit of a dial: a single, clean one-step roll when counting down; any other change simply sets
  function setDigit(col, d) {
    var prev = col._d; if (d === prev) return; col._d = d;
    clearTimeout(col._t);
    if (prev < 0 || reduced || d !== (prev + 9) % 10) { place(col, d + 1, false); return; }
    if (prev === 0) { place(col, 0, true); col._t = setTimeout(function () { place(col, 10, false); }, 420); return; }
    place(col, d + 1, true);
  }
  function setDial(k, value, frac) {
    var d = dials[k]; if (!d) return;
    var str = ("000" + value).slice(-d.rolls.length);
    if (k === "d" && value < 100) str = ("0" + value).slice(-2), d.rolls[0].style.display = "none";
    else if (k === "d") d.rolls[0].style.display = "";
    if (str !== d.last) {
      d.last = str;
      var off = d.rolls.length - str.length;
      for (var i = 0; i < str.length; i++) setDigit(d.rolls[i + off], str.charCodeAt(i) - 48);
      d.el.setAttribute("aria-label", value + " " + $(".tl-dial-lab", d.el).textContent);
    }
    d.arc.style.strokeDasharray = (frac * 1000).toFixed(1) + " 1000";
    d.tip.style.transform = "rotate(" + (frac * 360).toFixed(2) + "deg)";
  }
  var clockOn = false;
  function tickClock() {
    var now = Date.now(), left = target - now;
    if (isNaN(target)) return;
    if (left <= 0) {
      if (!clock.classList.contains("is-open")) { clock.classList.add("is-open"); $("[data-tl-clocktitle]").textContent = "The launch window is open"; }
      return;
    }
    var s = left / 1000, days = Math.floor(s / 86400), hrs = Math.floor(s % 86400 / 3600), mins = Math.floor(s % 3600 / 60), secs = s % 60;
    setDial("d", days, Math.min(1, (days + hrs / 24) / MAX.d));
    setDial("h", hrs, (hrs + mins / 60) / 24);
    setDial("m", mins, (mins + secs / 60) / 60);
    setDial("s", Math.floor(secs), reduced ? Math.floor(secs) / 60 : secs / 60);   // the seconds hand sweeps
    if (clockOn) reduced ? setTimeout(tickClock, 1000 - (now % 1000)) : requestAnimationFrame(tickClock);
  }
  tickClock();
  $("[data-tl-dials]").setAttribute("aria-label", "Time until the launch window opens");
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { var on = es[0].isIntersecting; if (on && !clockOn) { clockOn = true; tickClock(); } else if (!on) clockOn = false; }).observe(clock);

  /* ---------- the timeline: eight milestones, one tower ---------- */
  var run = $("[data-tl-run]"), tower = $(".tl-tower"), floorEl = $("[data-tl-floor]"), railFill = $("[data-tl-railfill]");
  var ms = $$("[data-tl-ms]"), nodes = $$(".tl-rail li"), N = ms.length;
  // the tower in the render: podium top at 78% of its height, crown at 3.5%; 55 floors between
  var BASE = 0.78, TOP = 0.035;
  function floorY(f) { return BASE - (f / 55) * (BASE - TOP); }
  // how much of the tower stands at each milestone (fraction of the image hidden from the top)
  var CUT = [1, 1, 0.9, floorY(10), floorY(30), floorY(40), floorY(52), 0];
  var PLAN = [0.3, 0.75, 0.6, 0.45, 0.38, 0.3, 0.24, 0];
  var portrait = window.matchMedia("(max-width: 860px) and (max-aspect-ratio: 1/1), (max-width: 560px)");   // the same shape test as the stylesheet
  var active = -1, raf = 0;
  function progress() { var r = run.getBoundingClientRect(), sp = run.offsetHeight - window.innerHeight; return sp > 0 ? clamp(-r.top / sp, 0, 1) : 0; }
  function render() {
    raf = 0;
    var p = progress(), x = clamp((p - 0.03) / 0.94, 0, 1) * (N - 1), i = Math.min(N - 2, Math.floor(x)), q = i + band(x - i, 0.3, 0.82);   // hold at each milestone, then build to the next
    var a = Math.floor(q), t = q - a, b = Math.min(N - 1, a + 1);
    var cut = lerp(CUT[a], CUT[b], t), plan = lerp(PLAN[a], PLAN[b], t), lit = band(q, N - 1.35, N - 1);
    tower.style.setProperty("--cut", (cut * 100).toFixed(2) + "%");
    tower.style.setProperty("--plan", plan.toFixed(3));
    tower.style.setProperty("--lit", lit.toFixed(3));
    tower.classList.toggle("is-empty", cut > 0.995);
    var f = cut >= BASE ? 0 : Math.round(clamp((BASE - cut) / (BASE - TOP) * 55, 0, 55));
    var label = cut > 0.995 ? "" : cut > BASE ? "Podium" : "Floor " + f;
    if (floorEl.textContent !== label) floorEl.textContent = label;
    railFill.style.transform = (portrait.matches ? "scaleX(" : "scaleY(") + (q / (N - 1)).toFixed(4) + ")";
    var now = Math.round(q);
    if (now !== active) {
      active = now;
      ms.forEach(function (m, k) { m.classList.toggle("is-on", k === now); m.setAttribute("aria-hidden", k === now ? "false" : "true"); });
      nodes.forEach(function (n, k) { n.classList.toggle("is-on", k === now); n.classList.toggle("is-past", k < now); });
    }
    root.classList.toggle("is-moving", p > 0.02);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(render); }
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", kick, { passive: true });
  nodes.forEach(function (n, k) {
    $("button", n).addEventListener("click", function () {
      var top = run.getBoundingClientRect().top + window.scrollY, sp = run.offsetHeight - window.innerHeight;
      var y = top + (0.03 + 0.94 * k / (N - 1)) * sp;
      if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { duration: 1.8 }); else window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
    });
  });
  render();

  /* ---------- jewel buttons ---------- */
  $$(".rl-btn").forEach(function (bt) {
    var o = bt.querySelector(".rl-btn-orb"); if (o && o.offsetWidth) bt.style.setProperty("--flood", (2.3 * bt.offsetWidth / o.offsetWidth).toFixed(2));
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    bt.addEventListener("pointermove", function (e) { var r = bt.getBoundingClientRect(); bt.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + "px"); bt.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px"); });
    bt.addEventListener("pointerleave", function () { bt.style.setProperty("--mx", "0px"); bt.style.setProperty("--my", "0px"); });
  });
})();
