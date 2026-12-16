/* Shared expanded amenities view (options D and F).
   A pinned stage inside an overlay with its own scroll container. Scroll position drives the
   image wipes (clip-path rise, scale push) and each amenity's kicker / numeral / headline / line. */
(function () {
  "use strict";
  var AM = window.AMENITIES || [];
  var N = AM.length, BASE = window.AMENITIES_BASE || "../assets/amenities/";
  var opts = {}, built = false, isOpen = false, lastFocus = null, savedY = 0;
  var root, scroller, track, stage, imgs = [], pics = [], txts = [], wordSets = [], parts = [];
  var cnt, bar, prevB, nextB, nextL, H = 0, cur = 0, shown = 0, raf = 0, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
  var ARL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6"/></svg>';

  function picture(a) {
    if (a.pic) return a.pic;
    var m = BASE + a.i + (a.i === "arcade" ? "-1200" : "-m") + ".webp";
    return '<picture><source media="(max-width:700px)" srcset="' + m + '"><img src="' + BASE + a.i + '-1920.webp" alt="' + a.n + '" decoding="async"></picture>';
  }
  function words(el) {
    var out = [], parts = el.textContent.split(/\s+/);
    el.textContent = "";
    parts.forEach(function (w, k) {
      var o = document.createElement("span"); o.className = "av-w";
      var s = document.createElement("span"); s.textContent = w; o.appendChild(s); el.appendChild(o);
      if (k < parts.length - 1) el.appendChild(document.createTextNode(" "));
      out.push(s);
    });
    return out;
  }
  function build() {
    if (built) return; built = true; AM = window.AMENITIES || AM; N = AM.length;
    root = document.createElement("div"); root.className = "av"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Amenities");
    var im = "", tx = "";
    AM.forEach(function (a, i) {
      im += '<div class="av-img">' + picture(a) + '</div>';
      tx += '<div class="av-t"><span class="av-num">' + a.r + '</span><span class="av-k">' + a.k + '</span><h2 class="av-h">' + a.t + '</h2><span class="av-rule"></span><p class="av-p">' + a.p + '</p></div>';
    });
    root.innerHTML =
      '<div class="av-scroll" data-lenis-prevent><div class="av-track"><div class="av-stage">' + im + '<span class="av-shade"></span><div class="av-txts">' + tx + '</div></div></div></div>' +
      '<div class="av-top"><a class="av-res" href="#register" data-av-res><span class="av-fill" aria-hidden="true"></span><span class="av-lbl">Reserve a Unit</span><span class="av-orb" aria-hidden="true">' + ARR + '</span></a>' +
      '<button type="button" class="av-close" data-av-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>Close</button></div>' +
      '<div class="av-bot"><div class="av-prog"><span class="av-cnt" aria-live="polite">I / VIII</span><span class="av-rail"><b></b></span>' +
      '</div>' +
      '<div class="av-nav"><button type="button" class="av-pn pv" data-av-prev aria-label="Previous amenity (up)">' + ARL + '</button><button type="button" class="av-pn nx" data-av-next aria-label="Next amenity (down)"><span></span>' + ARR + '</button></div></div>';
    document.body.appendChild(root);
    scroller = root.querySelector(".av-scroll"); track = root.querySelector(".av-track"); stage = root.querySelector(".av-stage");
    imgs = [].slice.call(root.querySelectorAll(".av-img")); pics = imgs.map(function (x, i) { var g = x.querySelector("img"); if (AM[i].f) g.style.objectPosition = AM[i].f; return g; });
    txts = [].slice.call(root.querySelectorAll(".av-t"));
    parts = txts.map(function (t, i) {
      var h = t.querySelector(".av-h"); wordSets[i] = words(h);
      return { els: [t.querySelector(".av-num"), t.querySelector(".av-k"), t.querySelector(".av-rule"), t.querySelector(".av-p")], w: wordSets[i] };
    });
    cnt = root.querySelector(".av-cnt"); bar = root.querySelector(".av-rail b");
    prevB = root.querySelector("[data-av-prev]"); nextB = root.querySelector("[data-av-next]"); nextL = nextB.querySelector("span");
    root.querySelector("[data-av-close]").onclick = function () { close(); };
    
    root.querySelector("[data-av-res]").addEventListener("click", function (e) { e.preventDefault(); if (busy) return; close("fast"); if (opts.onReserve) opts.onReserve(); });
    prevB.onclick = function () { go(cur - 1); }; nextB.onclick = function () { if (cur >= N - 1 && opts.onNext) exitNext(); else go(cur + 1); };
    var acc = 0, ty = 0;
    scroller.addEventListener("wheel", function (e) {
      if (!opts.onNext) return;
      if (e.deltaY > 0 && scroller.scrollTop >= H * (N - 1) - 2) { acc += e.deltaY; if (acc > 60) { acc = 0; exitNext(); } } else acc = 0;
    }, { passive: true });
    scroller.addEventListener("touchstart", function (e) { ty = e.touches[0].clientY; }, { passive: true });
    scroller.addEventListener("touchmove", function (e) {
      if (!opts.onNext) return;
      if (ty - e.touches[0].clientY > 60 && scroller.scrollTop >= H * (N - 1) - 2) { ty = e.touches[0].clientY; exitNext(); }
    }, { passive: true });
    scroller.addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", function () { if (isOpen) { measure(); shown = scroller.scrollTop / H; render(shown); } });
    document.addEventListener("keydown", onKey);
  }
  function measure() { H = scroller.clientHeight; track.style.height = (H * N) + "px"; stage.style.height = H + "px"; }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick() {
    raf = 0; var f = clamp(scroller.scrollTop / H, 0, N - 1);
    if (reduced) shown = f; else shown += (f - shown) * .16;
    if (Math.abs(f - shown) < .0008) shown = f; else raf = requestAnimationFrame(tick);
    render(shown); label(f);
  }
  function label(f) {
    var i = clamp(Math.round(f), 0, N - 1); if (i === cur && cnt.dataset.i == i) return; cur = i; cnt.dataset.i = i;
    cnt.textContent = AM[i].r + " / VIII";
    var pn = i > 0 ? AM[i - 1].n : "", nn = i < N - 1 ? AM[i + 1].n : "";
    prevB.setAttribute("aria-label", i > 0 ? "Previous · " + pn : "Previous"); prevB.title = i > 0 ? "Previous · " + pn : "";
    prevB.setAttribute("aria-disabled", i === 0);
    nextB.setAttribute("aria-disabled", i === N - 1 && !opts.onNext); nextL.textContent = i < N - 1 ? "Next · " + nn : (opts.nextLabel ? "Next · " + opts.nextLabel : "The end");
    nextB.setAttribute("aria-label", i < N - 1 ? "Next · " + nn : (opts.nextLabel ? "Next · " + opts.nextLabel : "Last amenity"));
  }
  function render(f) {
    bar.style.transform = "scaleX(" + ((f + 1) / N) + ")";
    for (var i = 0; i < N; i++) {
      var r = i === 0 ? 1 : clamp(f - (i - 1), 0, 1), d = f - i;
      imgs[i].style.clipPath = i === 0 ? "none" : "inset(" + ((1 - ease(r)) * 100) + "% 0 0 0)";
      imgs[i].style.zIndex = i;
      var s = r < 1 ? 1.18 - .12 * ease(r) : 1.06 + .06 * clamp(f - i, 0, 1) + (i === 0 ? 0 : 0);
      if (i === 0) s = 1.06 + .06 * clamp(f, 0, 1);
      pics[i].style.transform = "scale(" + s.toFixed(4) + ")";
      var near = d > -.7 && d < .7; txts[i].classList.toggle("is-on", near);
      if (!near) continue;
      var p = parts[i];
      p.els.forEach(function (el, k) { var o = at(d, k * .035); el.style.opacity = o.o; el.style.transform = "translate3d(0," + o.y + "px,0)"; });
      p.w.forEach(function (w, k) { var o = at(d, .05 + k * .02); w.style.transform = "translate3d(0," + o.yp + "%,0)"; });
    }
  }
  /* in: d -.6 → -.2 (rise + fade, staggered by s); out: d .2 → .55 (up + fade) */
  function at(d, s) {
    var e = ease(clamp((d + .6 - s) / .4, 0, 1)), l = clamp((d - .2 - s * .6) / .35, 0, 1);
    return { o: +(e * (1 - l)).toFixed(3), y: +((1 - e) * 44 - l * 34).toFixed(1), yp: +((1 - e) * 112 - l * 112).toFixed(1) };
  }
  function go(i) {
    i = clamp(i, 0, N - 1); scroller.scrollTo({ top: i * H, behavior: reduced ? "auto" : "smooth" });
  }
  function onKey(e) {
    if (!isOpen) return;
    if (e.key === "Escape") { close(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    else if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); go(cur + 1); }
    else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); go(cur - 1); }
    else if (e.key === "Tab") {
      var f = [].slice.call(root.querySelectorAll("a[href],button")).filter(function (x) { return x.getAttribute("aria-disabled") !== "true"; });
      var a = document.activeElement, k = f.indexOf(a);
      if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  }
  /* ---------- core show / hide (no animation) ---------- */
  function show(i) {
    isOpen = true; lastFocus = document.activeElement;
    document.documentElement.classList.add("av-lock"); if (window.lenis && lenis.stop) lenis.stop();
    root.classList.add("is-open"); measure();
    scroller.style.scrollBehavior = "auto"; scroller.scrollTop = i * H; shown = i; cnt.dataset.i = ""; render(i); label(i);
    root.querySelector("[data-av-close]").focus({ preventScroll: true });
  }
  function hide(toNext) {
    if (!isOpen) return; isOpen = false; root.classList.remove("is-open");
    document.documentElement.classList.remove("av-lock"); if (window.lenis && lenis.start && !busy) lenis.start();
    if (toNext === true && opts.onNext) opts.onNext();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    if (opts.onClose) opts.onClose();
  }

  /* ---------- shared-element open / close ----------
     One fixed layer holds the image at its final full-screen size. Its transform (translate + uniform
     scale, origin 0 0) and a clip-path window move in lockstep from the card's exact crop to the
     viewer's exact crop, so the picture never stretches and the hand-off on both ends is pixel-identical. */
  var busy = false, PH = matchMedia("(max-width:700px)");
  var EZO = "cubic-bezier(.72,0,.12,1)", EZC = "cubic-bezier(.6,0,.18,1)";
  var stopScroll = function (e) { e.preventDefault(); };
  function lockPage(on) {
    var m = on ? "addEventListener" : "removeEventListener";
    window[m]("wheel", stopScroll, { passive: false }); window[m]("touchmove", stopScroll, { passive: false });
    if (window.lenis) { if (on && lenis.stop) lenis.stop(); else if (!on && !isOpen && lenis.start) lenis.start(); }
  }
  function vpW() { return document.documentElement.clientWidth; }
  function vpH() { return window.innerHeight; }
  function visible(r) {
    var w = Math.min(r.right, vpW()) - Math.max(r.left, 0), h = Math.min(r.bottom, vpH()) - Math.max(r.top, 0);
    return w > r.width * .6 && h > r.height * .6;
  }
  function anim(el, kf, d, e, delay) {
    try { return el.animate(kf, { duration: d, easing: e || "linear", delay: delay || 0, fill: "both" }); } catch (x) { return null; }
  }
  function done(a) { return a && a.finished ? a.finished.catch(function () {}) : Promise.resolve(); }
  function frames(n) { return new Promise(function (r) { (function f(k) { if (!k) return r(); requestAnimationFrame(function () { f(k - 1); }); })(n); }); }
  function pos(v) { var p = (v || "50% 50%").split(" ").map(function (s) { return /%$/.test(s) ? parseFloat(s) / 100 : .5; }); return [p[0], p[1] == null ? .5 : p[1]]; }
  function scaleOf(el) { var t = getComputedStyle(el).transform; if (!t || t === "none") return 1; var m = t.match(/matrix\(([^,]+),([^,]+)/); return m ? Math.hypot(+m[1], +m[2]) : 1; }
  /* where a cover-fitted image sits for a box, with object-position and a centred scale */
  function fit(r, nw, nh, op, sc) {
    var s = Math.max(r.width / nw, r.height / nh), w = nw * s, h = nh * s;
    var l = r.left + (r.width - w) * op[0], t = r.top + (r.height - h) * op[1];
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    return { l: cx + (l - cx) * sc, t: cy + (t - cy) * sc, w: w * sc, h: h * sc };
  }
  function cardState(card) {
    var q = opts.sel || {}, im = card.querySelector(q.im || ".im"), img = im.querySelector("img"), cs = getComputedStyle(img);
    return { im: im, img: img, r: im.getBoundingClientRect(), rad: parseFloat(getComputedStyle(im).borderTopLeftRadius) || 0,
      op: pos(cs.objectPosition), sc: scaleOf(img), cap: im.querySelector(q.cap || ".cap"), hl: card.querySelector(q.hl || ".hl") };
  }
  var L, Lclip, Limg, Lgrad, BD;
  function layer() {
    if (L) return;
    L = document.createElement("div"); L.className = "vx"; L.setAttribute("aria-hidden", "true");
    L.innerHTML = '<div class="vx-clip"><img class="vx-img" alt=""><span class="vx-grad"></span></div>';
    BD = document.createElement("div"); BD.className = "av-bd";
    document.body.appendChild(BD); document.body.appendChild(L);
    Lclip = L.firstChild; Limg = Lclip.firstChild; Lgrad = Lclip.lastChild;
  }
  function inset(r, W, H, rad) { return "inset(" + r.top + "px " + (W - r.right) + "px " + (H - r.bottom) + "px " + r.left + "px round " + rad + "px)"; }
  function tf(g, F) { return "translate3d(" + g.l + "px," + g.t + "px,0) scale(" + (g.w / F.w) + ")"; }
  /* full-screen geometry, identical to the viewer's resting frame (cover, centred, scale 1.06) */
  function fullGeo(nw, nh, i) { return fit({ left: 0, top: 0, width: vpW(), height: vpH(), right: vpW(), bottom: vpH() }, nw, nh, pos(AM[i].f), 1.06); }
  function ready(img) { return img.complete && img.naturalWidth ? (img.decode ? img.decode().catch(function () {}) : Promise.resolve()) : new Promise(function (r) { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); }); }
  function cap(p, ms) { return Promise.race([p, new Promise(function (r) { setTimeout(r, ms); })]); }

  function flipOpen(i, card) {
    var c = cardState(card);
    if (!visible(c.r) || !c.img.naturalWidth) return fadeOpen(i);
    busy = true; lockPage(true); layer();
    var W = vpW(), H = vpH(), nw = c.img.naturalWidth, nh = c.img.naturalHeight;
    var F = fullGeo(nw, nh, i), S = fit(c.r, nw, nh, c.op, c.sc), D = PH.matches ? 820 : 980;
    Limg.src = c.img.currentSrc || c.img.src;
    Limg.style.width = F.w + "px"; Limg.style.height = F.h + "px";
    /* the card's own bottom gradient, stretched with the window and dissolved as it grows */
    var g0 = "translate3d(" + c.r.left + "px," + c.r.top + "px,0) scale(" + (c.r.width / W) + "," + (c.r.height / H) + ")";
    var capClone = c.cap && c.cap.cloneNode(true), cr = c.cap && c.cap.getBoundingClientRect();
    var capW = null;
    if (capClone) { capW = document.createElement("div"); capW.className = ((opts.sel && opts.sel.card) || "card") + " vx-capw"; capW.style.cssText = "position:fixed;margin:0;padding:0;left:" + c.r.left + "px;top:" + c.r.top + "px;width:" + c.r.width + "px;height:" + c.r.height + "px"; capW.appendChild(capClone); L.appendChild(capW); }
    L.classList.add("on"); c.im.style.visibility = "hidden";
    build(); var pre = cap(ready(pics[i]), 1600);
    var a = anim(Lclip, [{ clipPath: inset(c.r, W, H, c.rad) }, { clipPath: inset({ top: 0, left: 0, right: W, bottom: H }, W, H, 0) }], D, EZO);
    anim(Limg, [{ transform: tf(S, F) }, { transform: tf(F, F) }], D, EZO);
    anim(Lgrad, [{ transform: g0, opacity: 1 }, { transform: "none", opacity: 0 }], D, EZO);
    if (capW) anim(capW, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translate3d(0,-10px,0)" }], 240, "ease-out");
    if (c.hl) anim(c.hl, [{ opacity: 1 }, { opacity: 0 }], 200, "ease-out");
    anim(BD, [{ opacity: 0 }, { opacity: 1 }], D * .8, "cubic-bezier(.4,0,.2,1)");
    Promise.all([done(a), pre]).then(function () {
      root.classList.add("fx", "fx-hide"); show(i);
      return frames(2);
    }).then(function () {
      L.classList.remove("on"); Lclip.getAnimations().concat(Limg.getAnimations(), Lgrad.getAnimations()).forEach(function (x) { x.cancel(); });
      if (capW) capW.remove(); BD.getAnimations().forEach(function (x) { x.cancel(); });
      c.im.style.visibility = ""; if (c.hl) c.hl.getAnimations().forEach(function (x) { x.cancel(); });
      enter().then(settle);
    });
  }
  var hideSel = ".av-shade,.av-txts,.av-close,.av-res,.av-bot";
  function enter() {
    var g = function (s) { return root.querySelector(s); }, ez = "cubic-bezier(.16,1,.3,1)";
    root.classList.remove("fx-hide");
    anim(g(".av-shade"), [{ opacity: 0 }, { opacity: 1 }], 520, "ease-out");
    var t = parts[cur], k = 0;
    if (t) {
      t.els.forEach(function (el) { anim(el, [{ opacity: 0, transform: "translate3d(0,26px,0)" }, { opacity: 1, transform: "none" }], 620, ez, 90 + (k++) * 70); });
      t.w.forEach(function (w, j) { anim(w, [{ transform: "translate3d(0,112%,0)" }, { transform: "none" }], 760, ez, 140 + j * 35); });
    }
    [g(".av-close"), g(".av-res"), g(".av-bot")].forEach(function (el, j) {
      anim(el, [{ opacity: 0, transform: "translate3d(0," + (j === 2 ? 10 : -10) + "px,0)" }, { opacity: 1, transform: "none" }], 480, ez, 360 + j * 70);
    });
    return new Promise(function (r) { setTimeout(function () {
      [].slice.call(root.querySelectorAll(hideSel + ",.av-t *")).forEach(function (el) { el.getAnimations().forEach(function (x) { x.cancel(); }); });
      render(shown); r();
    }, 1000); });
  }
  function settle() { root.classList.remove("fx", "fx-hide", "fx-out"); busy = false; lockPage(false); }
  function fadeOpen(i) {
    busy = true; lockPage(true);
    root.classList.add("fx", "fx-hide"); show(i);
    var a = anim(root, [{ opacity: 0, transform: "scale(1.04)" }, { opacity: 1, transform: "none" }], 640, "cubic-bezier(.16,1,.3,1)");
    done(a).then(function () { a && a.cancel(); return enter(); }).then(settle);
  }
  function flipClose() {
    var i = cur, card = opts.cardFor && opts.cardFor(i), p = pics[i];
    if (!card || !p.naturalWidth) return hide(false);
    busy = true; lockPage(true); layer();
    root.classList.add("fx-out");
    setTimeout(function () {
      var W = vpW(), H = vpH(), nw = p.naturalWidth, nh = p.naturalHeight, F = fullGeo(nw, nh, i);
      Limg.src = p.currentSrc || p.src; Limg.style.width = F.w + "px"; Limg.style.height = F.h + "px";
      Limg.style.transform = tf(F, F); Lclip.style.clipPath = "none"; Lgrad.style.opacity = 0;
      BD.style.opacity = 1; L.classList.add("on");
      frames(1).then(function () {
        root.classList.add("fx"); hide(false);
        var c = cardState(card);
        if (!visible(c.r) && opts.reveal) { opts.reveal(i); c = cardState(card); }
        var clean = function () {
          L.classList.remove("on"); Limg.style.transform = ""; Lclip.style.clipPath = ""; Lgrad.style.opacity = ""; BD.style.opacity = "";
          [Lclip, Limg, Lgrad, BD].forEach(function (el) { el.getAnimations().forEach(function (x) { x.cancel(); }); });
          root.classList.remove("fx", "fx-out"); busy = false; lockPage(false);
        };
        if (!visible(c.r)) { var f = anim(L, [{ opacity: 1 }, { opacity: 0 }], 320, "ease-out"); anim(BD, [{ opacity: 1 }, { opacity: 0 }], 320, "ease-out"); done(f).then(function () { f.cancel(); clean(); }); return; }
        var D = PH.matches ? 720 : 820, S = fit(c.r, nw, nh, c.op, c.sc);
        var g0 = "translate3d(" + c.r.left + "px," + c.r.top + "px,0) scale(" + (c.r.width / W) + "," + (c.r.height / H) + ")";
        c.im.style.visibility = "hidden";
        var a = anim(Lclip, [{ clipPath: inset({ top: 0, left: 0, right: W, bottom: H }, W, H, 0) }, { clipPath: inset(c.r, W, H, c.rad) }], D, EZC);
        anim(Limg, [{ transform: tf(F, F) }, { transform: tf(S, F) }], D, EZC);
        anim(Lgrad, [{ transform: "none", opacity: 0 }, { transform: g0, opacity: 1 }], D, EZC);
        anim(BD, [{ opacity: 1 }, { opacity: 0 }], D, "cubic-bezier(.5,0,.3,1)");
        done(a).then(function () {
          c.im.style.visibility = "";
          if (c.cap) anim(c.cap, [{ opacity: 0, transform: "translate3d(0,8px,0)" }, { opacity: 1, transform: "none" }], 360, "cubic-bezier(.16,1,.3,1)");
          return frames(1);
        }).then(function () { clean(); if (c.cap) setTimeout(function () { c.cap.getAnimations().forEach(function (x) { x.cancel(); }); }, 400); });
      });
    }, 170);
  }
  function preload(i) { build(); if (pics[i] && pics[i].decode) pics[i].decode().catch(function () {}); }

  function open(i, o) {
    build(); if (isOpen) { go(i); return; }
    if (busy) return;
    i = clamp(i | 0, 0, N - 1); o = o || {};
    if (reduced) { show(i); return; }
    if (o.from) return flipOpen(i, o.from);
    if (o.fade) return fadeOpen(i);
    show(i);
  }
  function exitNext() { close(true); }
  function close(toNext) {
    if (!isOpen || busy) return;
    if (toNext === true) return hide(true);
    if (toNext === "fast" || reduced || !opts.cardFor) return hide(false);
    flipClose();
  }
  window.AmenityViewer = { open: open, preload: preload, close: close, init: function (o) { opts = o || {}; }, get isOpen() { return isOpen; } };
})();
