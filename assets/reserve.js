/* ==========================================================================
   v33 — the closing chapters: the site film, choose your residence (the v32 floor
   plate lives in assets/plate.js), the reservation, common questions, the footer.
   ========================================================================== */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var gsap = window.gsap, ST = window.ScrollTrigger;
  if (gsap && ST) gsap.registerPlugin(ST);
  if (!reduced && "IntersectionObserver" in window) document.documentElement.classList.add("dz-ready");

  // reveal once in view; children marked data-*-in stagger in order
  function reveal(els, opts) {
    if (!document.documentElement.classList.contains("dz-ready")) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; e.target.classList.add("is-in"); io.unobserve(e.target); });
    }, opts || { threshold: .2, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e, k) { if (!e.style.getPropertyValue("--d")) e.style.setProperty("--d", (k % 4) * 120 + "ms"); io.observe(e); });
  }

  /* ---------- SCENE 09: the site film ---------- */
  var gr = $("[data-gr]");
  if (gr) {
    var loop = $("[data-gr-video]", gr), play = $("[data-gr-play]", gr);
    reveal([gr], { threshold: .15 });
    // the loop plays only while it is on screen (it loads lazily, as the page reaches it)
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) {
        if (e.isIntersecting) { if (loop.preload !== "auto") loop.preload = "auto"; var p = loop.play(); if (p && p.catch) p.catch(function () {}); }
        else loop.pause();
      }); }, { rootMargin: "200px 0px" }).observe(gr);
    } else loop.autoplay = true;
    // "Watch the film": the card opens to fill the screen, with sound; close shrinks it back
    var box, vid;
    function inset(r) { var W = innerWidth, H = innerHeight; return "inset(" + (r.top / H * 100) + "% " + (100 - r.right / W * 100) + "% " + (100 - r.bottom / H * 100) + "% " + (r.left / W * 100) + "% round 16px)"; }
    function build() {
      box = document.createElement("div"); box.className = "gr-film"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "The site film");
      box.innerHTML = '<button type="button" class="gr-film-close" aria-label="Close the film">✕ Close</button><video playsinline controls preload="metadata"></video>';
      vid = $("video", box); vid.src = loop.currentSrc || loop.src; vid.poster = loop.getAttribute("poster") || "";
      $(".gr-film-close", box).addEventListener("click", close);
      box.addEventListener("click", function (e) { if (e.target === box) close(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.classList.contains("open")) close(); });
      document.body.appendChild(box);
    }
    function open() {
      if (!box) build();
      box.style.setProperty("--from", inset(gr.getBoundingClientRect()));
      box.classList.remove("open"); box.style.display = "flex"; loop.pause();
      if (window.lenis && window.lenis.stop) window.lenis.stop(); document.documentElement.style.overflow = "hidden";
      void box.offsetWidth;
      requestAnimationFrame(function () { box.classList.add("open"); vid.currentTime = 0; vid.muted = false; var p = vid.play(); if (p && p.catch) p.catch(function () {}); $(".gr-film-close", box).focus({ preventScroll: true }); });
    }
    function close() {
      if (!box || !box.classList.contains("open")) return;
      vid.pause(); box.style.setProperty("--from", inset(gr.getBoundingClientRect())); box.classList.remove("open");
      document.documentElement.style.overflow = ""; if (window.lenis && window.lenis.start) window.lenis.start();
      setTimeout(function () { box.style.display = "none"; var p = loop.play(); if (p && p.catch) p.catch(function () {}); }, 720);
      play.focus({ preventScroll: true });
    }
    gr.addEventListener("click", open);
  }

  /* ---------- SCENE 10: choose your residence ---------- */
  var rs = $("[data-rs]");
  if (rs) {
    var card = $("[data-rs-card]", rs), frame = $(".rs-frame", rs);
    reveal($$("[data-rs-in]", rs).concat(card ? [card] : []));
    if (card && frame) {   // v38: the old 3D board's card; the Residence Board (board.js) replaces it
    // the gold frame draws itself around the table as it arrives (scrubbed)
    if (gsap && ST && !reduced) {
      var trace = { v: 1 };
      gsap.to(trace, { v: 0, ease: "none", scrollTrigger: { trigger: frame, start: "top 92%", end: "top 30%", scrub: .6 },
        onUpdate: function () { frame.style.setProperty("--rs-draw", trace.v.toFixed(4)); } });
      frame.style.setProperty("--rs-draw", "1");
    }
    // the card follows the floor plate's choice
    var tag = $("[data-rs-tag]", rs), pill = $("[data-rs-ownpill]", rs), note = $("[data-rs-ownnote]", rs), sname = $("[data-rs-sname]", rs), sprice = $("[data-rs-sprice]", rs), last = -1, curHotel = true;
    var U = []; try { U = JSON.parse(document.querySelector("[data-rl-data]").textContent).units; } catch (e) {}
    rs.addEventListener("fp:select", function (e) {
      var d = e.detail; curHotel = d.hotel;
      tag.textContent = d.hotel ? "Hotel apartment · managed for you" : d.id === "four-bedroom" ? "Residence · signature penthouse" : "Residence · private home";
      tag.classList.toggle("is-res", !d.hotel);
      pill.textContent = d.hotel ? "Hotel" : "Residence"; pill.classList.toggle("is-res", !d.hotel);
      note.textContent = d.hotel ? "Managed for you" : "A private home to live in";
      sname.textContent = d.name; sprice.textContent = d.price;
      if (d.k !== last && last !== -1) { card.classList.remove("is-pulse", "is-swap"); void card.offsetWidth; card.classList.add("is-pulse", "is-swap"); }
      last = d.k;
      var big = $('[data-fp-f="price"]', rs); if (big) { big.classList.remove("is-roll"); void big.offsetWidth; big.classList.add("is-roll"); }
    });
    // the card leans toward the hand, and the light inside it follows
    if (!reduced && matchMedia("(hover: hover)").matches) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        if (!card.querySelector(".rs-suite.is-open")) card.style.transform = "rotateY(" + ((x - .5) * 5).toFixed(2) + "deg) rotateX(" + ((.5 - y) * 4).toFixed(2) + "deg)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; card.style.setProperty("--mx", "50%"); card.style.setProperty("--my", "20%"); });
    }
    // way to own: one tap moves between the hotel suite and the private residences
    $("[data-rs-own]", rs).addEventListener("click", function () {
      var target = curHotel ? "four-bedroom" : "studio", k = Math.max(0, U.map(function (u) { return u.id; }).indexOf(target));
      rs.dispatchEvent(new CustomEvent("fp:pick", { detail: k }));
    });
    // the suite list opens like a drawer
    var suite = $("[data-rs-suite]", rs), sbtn = $("[data-rs-suitebtn]", rs);
    function setOpen(o) { suite.classList.toggle("is-open", o); sbtn.setAttribute("aria-expanded", o ? "true" : "false"); }
    sbtn.addEventListener("click", function () { setOpen(!suite.classList.contains("is-open")); if (suite.classList.contains("is-open")) { var s = $('[aria-selected="true"]', suite); if (s) s.focus({ preventScroll: true }); } });
    $("[data-fp-list]", rs).addEventListener("click", function () { setTimeout(function () { setOpen(false); }, 160); });
    document.addEventListener("pointerdown", function (e) { if (!suite.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    }
    // the form's lines fill with gold as they are written
    $$(".rf-field", rs).forEach(function (f) {
      var inp = $("input, select, textarea", f); if (!inp) return;
      var upd = function () { f.classList.toggle("is-filled", !!inp.value && inp.value !== ""); };
      inp.addEventListener("input", upd); inp.addEventListener("change", upd); upd();
    });
  }

  /* ---------- SCENE 11: common questions — search, turn, ink ---------- */
  var fq = $("[data-fq]");
  if (fq) {
    var F = []; try { F = JSON.parse($("[data-fq-data]", fq).textContent); } catch (e) {}
    var tabs = $("[data-fq-tabs]", fq), list = $("[data-fq-list]", fq), fcard = $("[data-fq-card]", fq), srch = $("[data-fq-search]", fq), srchN = $("[data-fq-found]", fq);
    var pos = $("[data-fq-pos]", fq), q = $("[data-fq-q]", fq), a = $("[data-fq-a]", fq), bar = $("[data-fq-bar]", fq), cnt = $("[data-fq-count]", fq);
    var all = []; F.forEach(function (c, ci) { c.q.forEach(function (_, qi) { all.push([ci, qi]); }); });
    var fc = 0, fi = 0, query = "", items = [], glider = document.createElement("i"); glider.className = "fq-glider"; glider.setAttribute("aria-hidden", "true");
    function esc(t) { return t.replace(/[&<>]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[m]; }); }
    function mark(t) { var h = esc(t); if (!query) return h; var re = new RegExp("(" + query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"); return h.replace(re, "<mark>$1</mark>"); }
    F.forEach(function (c, k) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.innerHTML = c.c + "<sup>" + c.q.length + "</sup>";
      b.addEventListener("click", function () { if (srch) { srch.value = ""; query = ""; } go(k, 0, true); }); tabs.appendChild(b);
    });
    tabs.appendChild(glider);
    function glide() { var b = tabs.children[fc]; if (!b) return; glider.style.left = b.offsetLeft + "px"; glider.style.top = b.offsetTop + "px"; glider.style.width = b.offsetWidth + "px"; glider.style.opacity = query ? 0 : 1; }
    function drawList(animate) {
      list.innerHTML = "";
      items = query ? all.filter(function (x) { var e = F[x[0]].q[x[1]]; return (e.q + " " + e.a).toLowerCase().indexOf(query) >= 0; }) : F[fc].q.map(function (_, k) { return [fc, k]; });
      if (srchN) srchN.textContent = query ? (items.length ? items.length + (items.length > 1 ? " answers" : " answer") : "No match — ask the sales desk below") : "";
      fq.classList.toggle("is-search", !!query);
      items.forEach(function (x, k) {
        var e = F[x[0]].q[x[1]], b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-expanded", "false");
        b.innerHTML = '<b class="fq-n">' + (k < 9 ? "0" : "") + (k + 1) + "</b><span>" + (query ? '<small class="fq-cat">' + esc(F[x[0]].c) + "</small>" : "") + mark(e.q) + '</span><i aria-hidden="true">→</i>';
        var ans = document.createElement("div"); ans.className = "fq-inline"; ans.innerHTML = "<p>" + String(e.a).split("\n").map(function (line, li) { var kv = li ? line.split(": ") : [line]; return '<span class="fq-ln' + (li ? " is-row" : "") + '">' + (kv.length === 2 ? '<span class="fq-k">' + mark(kv[0]) + '</span><b class="fq-v">' + mark(kv[1]) + "</b>" : mark(line)) + "</span>"; }).join("") + "</p>";
        if (animate) { b.classList.add("is-in"); b.style.setProperty("--d", k * 70 + "ms"); }
        b.addEventListener("click", function () { go(x[0], x[1]); }); list.appendChild(b); list.appendChild(ans);
      });
    }
    var swapT = 0, dir = 1;
    function ink(el, text) {
      // the answer is written in: each word arrives a breath after the last
      // v33.22: an answer may run to several lines (a price list): each line is set on its own
      var n = 0;
      el.innerHTML = String(text).split("\n").map(function (line, li) {
        var wd = function (t) { return mark(t).split(/(\s+)/).map(function (w) { return /^\s+$/.test(w) || !w ? w : '<span class="fq-wd" style="--i:' + (n++) + '">' + w + "</span>"; }).join(""); };
        var kv = li ? line.split(": ") : [line];
        return '<span class="fq-ln' + (li ? " is-row" : "") + '">' + (kv.length === 2 ? '<span class="fq-k">' + wd(kv[0]) + '</span><b class="fq-v">' + wd(kv[1]) + "</b>" : wd(line)) + "</span>";
      }).join("");
    }
    function show() {
      $$("button", tabs).forEach(function (b, k) { b.setAttribute("aria-selected", !query && k === fc ? "true" : "false"); });
      var li = items.findIndex(function (x) { return x[0] === fc && x[1] === fi; });
      $$("button", list).forEach(function (b, k) { b.classList.toggle("is-on", k === li); b.setAttribute("aria-expanded", k === li ? "true" : "false"); });
      $$(".fq-inline", list).forEach(function (d, k) { d.style.height = k === li ? d.firstChild.offsetHeight + "px" : "0px"; });
      var idx = all.findIndex(function (x) { return x[0] === fc && x[1] === fi; });
      if (cnt) cnt.textContent = (idx + 1 < 10 ? "0" : "") + (idx + 1) + " / " + (all.length < 10 ? "0" : "") + all.length;
      glide();
      if (li < 0 && query) { pos.textContent = ""; q.textContent = "Nothing in our answers yet."; a.textContent = "Ask the private sales desk below; they will answer you personally."; return; }
      var cur = F[fc].q[fi];
      var put = function () { pos.textContent = F[fc].c + " · " + (fi + 1) + " of " + F[fc].q.length; q.innerHTML = mark(cur.q); ink(a, cur.a); bar.style.width = ((idx + 1) / all.length * 100).toFixed(1) + "%";
        fcard.classList.remove("is-out", "is-turn-l", "is-turn-r"); void fcard.offsetWidth; fcard.classList.add(dir > 0 ? "is-turn-r" : "is-turn-l"); };
      if (reduced || !q.textContent) { put(); return; }
      fcard.classList.add("is-out"); clearTimeout(swapT); swapT = setTimeout(put, 200);
    }
    function go(c, i, redraw) {
      var oldIdx = all.findIndex(function (x) { return x[0] === fc && x[1] === fi; }), newIdx = all.findIndex(function (x) { return x[0] === c && x[1] === i; });
      dir = newIdx >= oldIdx ? 1 : -1;
      var newCat = c !== fc; fc = c; fi = i; if (redraw || (newCat && !query) || !list.children.length) drawList(!reduced); show();
    }
    function step(d) { var pool = query && items.length ? items : all, idx = pool.findIndex(function (x) { return x[0] === fc && x[1] === fi; }), n = pool[(idx + d + pool.length) % pool.length]; go(n[0], n[1]); }
    $("[data-fq-next]", fq).addEventListener("click", function () { step(1); });
    $("[data-fq-prev]", fq).addEventListener("click", function () { step(-1); });
    fcard.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
    if (srch) {
      var st = 0;
      srch.addEventListener("input", function () { clearTimeout(st); st = setTimeout(function () {
        query = srch.value.trim().toLowerCase(); drawList(!reduced);
        if (items.length) { fc = items[0][0]; fi = items[0][1]; } show();
      }, 140); });
      srch.addEventListener("keydown", function (e) { if (e.key === "Escape") { srch.value = ""; query = ""; drawList(false); show(); } });
    }
    // a soft light follows the hand across the answer card
    if (!reduced && matchMedia("(hover: hover)").matches) fcard.addEventListener("pointermove", function (e) { var r = fcard.getBoundingClientRect(); fcard.style.setProperty("--sx", (e.clientX - r.left) + "px"); fcard.style.setProperty("--sy", (e.clientY - r.top) + "px"); });
    // the heading writes itself in when the section arrives
    var fh = $("#fqTitle"); if (fh && !reduced) { fh.innerHTML = fh.innerHTML.replace(/(<em>)?([^<\s]+)(<\/em>)?/g, function (m) { return '<span class="fq-hw">' + m + "</span>"; }); }
    go(0, 0, true);
    window.addEventListener("resize", glide); window.addEventListener("load", glide);
    reveal($$("[data-fq-in]", fq));
  }

  /* ---------- the footer: the frame rises, the bust turns to meet you ---------- */
  var ft = $("[data-ft]");
  if (ft) {
    var fcd = $(".ft-card", ft), bust = $("[data-ft-bust]", ft);
    // watch the footer itself: a fully clipped card never "intersects"
    if (document.documentElement.classList.contains("dz-ready")) {
      var fio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { fcd.classList.add("is-in"); fio.disconnect(); } }, { threshold: .15 });
      fio.observe(ft);
    } else fcd.classList.add("is-in");
    reveal($$("[data-ft-in]", ft));
    if (gsap && ST && !reduced) {
      gsap.fromTo(bust, { yPercent: 14, rotation: -3, scale: .94 }, { yPercent: 0, rotation: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ft, start: "top bottom", end: "bottom bottom", scrub: .8 } });
      gsap.fromTo($(".ft-cols", ft), { "--ft-line": 0 }, { "--ft-line": 1, ease: "power2.out", scrollTrigger: { trigger: ft, start: "top 70%", end: "top 20%", scrub: .6 } });
      // the bust follows the hand, a little
      if (matchMedia("(hover: hover)").matches) {
        fcd.addEventListener("pointermove", function (e) { var r = fcd.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; gsap.to($("img", bust), { x: x * 14, y: y * 8, rotationY: x * 6, duration: 1.2, ease: "power3.out" }); });
        fcd.addEventListener("pointerleave", function () { gsap.to($("img", bust), { x: 0, y: 0, rotationY: 0, duration: 1.4, ease: "power3.out" }); });
      }
    }
    var yr = document.getElementById("yr"); if (yr && !yr.textContent) yr.textContent = new Date().getFullYear();
  }
  window.addEventListener("load", function () { if (ST) ST.refresh(); });
})();
