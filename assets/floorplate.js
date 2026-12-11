/* ==========================================================================
   THE TYPICAL FLOOR (v37.13): one rendered floor plate for the whole site.
   The image is a top-down render of the tower's own slab at a typical hotel-apartment floor (the master
   model's outline), laid out for the six homes of the sales inventory, clockwise from the top left:
     A studio · B one bedroom · C two bedrooms (the round south end, the Atlantic)
     D one bedroom · E studio · F three bedrooms (the two north lobes, the lagoon)
   Source and pipeline: /plate (layout.py, furniture.py, build_plate.py: Blender / Cycles).
   Over it, an overlay drawn from the same layout: each home's outline, as a hit area, and its tag.
     ISA_PLATE.html(opts) -> markup
       opts.units   { A: { attr: 'data-ch-u="21A"', state: 'available' | 'sold' | 'mine', label: 'Studio', labelOpen: 'Studio · 48 m²', title } }
       opts.open    a letter: zooms to that home and dims the rest
       opts.focus   [letters]: brightens those homes and dims the rest (no zoom)
       opts.caption the line under the plan
   Styles: assets/floorplate.css
   ========================================================================== */
(function () {
  "use strict";
  var D = {"w":2966,"h":2006,"units":{"A":{"type":"studio","d":"M1308 106L1329 106L1336 152L1336 631L804 631L804 242L798 227L790 187L1110 129L1208 116L1308 106Z","tag":[35.97,20.02],"box":[26.64,5.3,18.39,26.16]},"B":{"type":"one-bedroom","d":"M1905 45L1930 46L1960 53L2079 101L2157 106L2213 113L2277 125L2335 141L2316 195L2316 631L1336 631L1336 152L1329 105L1488 98L1551 92L1905 45Z","tag":[55.6,18.06],"box":[44.8,2.23,33.91,29.23]},"E":{"type":"studio","d":"M804 1393L1336 1393L1335 1962L1174 1962L1015 1953L898 1937L788 1912L800 1863L804 1857L804 1393Z","tag":[35.97,80.87],"box":[26.57,69.46,18.47,28.33]},"D":{"type":"one-bedroom","d":"M1336 1393L2315 1393L2316 1717L2335 1771L2277 1787L2213 1799L2068 1813L2017 1835L1948 1884L1905 1910L1887 1917L1835 1928L1752 1942L1633 1954L1486 1961L1336 1962L1336 1393Z","tag":[55.6,82.83],"box":[45.03,69.43,33.68,28.36]},"C":{"type":"two-bedroom","d":"M2335 142L2373 154L2433 179L2503 216L2567 257L2647 322L2704 381L2747 432L2785 487L2818 544L2846 601L2871 663L2894 736L2907 796L2916 856L2922 920L2922 992L2915 1065L2902 1138L2886 1204L2867 1261L2841 1323L2807 1388L2767 1452L2726 1506L2693 1543L2634 1601L2575 1649L2532 1678L2475 1712L2405 1746L2337 1770L2334 1768L2316 1717L2316 195L2335 142Z","tag":[87.7,50.44],"box":[78.07,7.09,20.43,81.15]},"F":{"type":"three-bedroom","d":"M481 149L503 151L526 157L610 199L645 208L674 207L790 186L800 236L804 242L804 1857L800 1863L788 1911L737 1897L657 1868L626 1850L548 1796L505 1775L463 1760L388 1753L333 1740L291 1724L258 1707L215 1681L187 1658L156 1628L129 1597L106 1562L82 1519L71 1492L60 1458L50 1413L44 1365L44 1325L48 1292L61 1229L80 1177L105 1130L136 1085L181 1038L235 997L248 983L255 967L255 945L248 928L235 914L181 874L136 827L97 768L70 710L53 652L44 587L44 547L50 498L68 429L94 371L126 319L176 264L215 231L258 204L291 188L333 172L388 158L481 149Z","tag":[18.22,50.44],"box":[1.49,7.43,25.6,87.85]}}};
  var SRC = "assets/floorplate/typical-", SIZES = [900, 1500, 2200, 2966];
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function cam(letter) {
    // the camera that frames one home: its box filling ~3/4 of the stage, never past the plate's edges
    var u = D.units[letter]; if (!u) return { k: 1, x: 0, y: 0 };
    var b = u.box, k = Math.max(1.3, Math.min(2.6, .78 * Math.min(100 / b[2], 100 / b[3])));   // always a step closer, even for the tall end homes
    var cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2;
    var x = Math.min(0, Math.max(100 - 100 * k, 50 - cx * k)), y = Math.min(0, Math.max(100 - 100 * k, 50 - cy * k));
    return { k: k, x: x, y: y };
  }
  function html(o) {
    o = o || {};
    var units = o.units || {}, open = o.open && D.units[o.open] ? o.open : null, focus = o.focus || null;
    var c = open ? cam(open) : { k: 1, x: 0, y: 0 };
    var cls = "fp3" + (open ? " has-open" : "") + (focus ? " has-focus" : "") + (o.cls ? " " + o.cls : "");
    var g = "", tags = "";
    Object.keys(D.units).forEach(function (L) {
      var u = D.units[L], s = units[L] || {}, st = s.state || "available";
      var on = (open === L ? " is-open" : "") + (focus && focus.indexOf(L) > -1 ? " is-focus" : "");
      var attr = s.attr || "";
      g += '<g class="fp3-u is-' + st + on + '" data-fp3="' + L + '" ' + attr + '><title>' + esc(s.title || ("Home " + L)) + '</title><path d="' + u.d + '"/></g>';
      tags += '<span class="fp3-tag is-' + st + on + '" data-fp3="' + L + '" ' + attr + ' style="left:' + u.tag[0] + "%;top:" + u.tag[1] + '%"><b>' + esc(s.letter || L) + "</b>" +
        (s.label ? '<i class="fp3-l">' + esc(s.label) + "</i>" : "") + (s.labelOpen ? '<i class="fp3-lo">' + esc(s.labelOpen) + "</i>" : "") + "</span>";
    });
    var srcset = SIZES.map(function (w) { return SRC + w + ".webp " + w + "w"; }).join(", ");
    return '<figure class="' + cls + '" style="--k:' + c.k.toFixed(3) + '">' +
      '<div class="fp3-stage" style="aspect-ratio:' + D.w + " / " + D.h + '">' +
        '<div class="fp3-cam" style="transform:translate(' + c.x.toFixed(2) + "%," + c.y.toFixed(2) + "%) scale(" + c.k.toFixed(3) + ')">' +
          '<img class="fp3-img" src="' + SRC + '1500.webp" srcset="' + srcset + '" sizes="' + (o.sizes || "(max-width: 860px) 94vw, 640px") + '" width="' + D.w + '" height="' + D.h + '" alt="' + esc(o.alt || "Indicative plan of a typical floor") + '">' +
          '<svg class="fp3-ov" viewBox="0 0 ' + D.w + " " + D.h + '" preserveAspectRatio="none">' +
            '<defs><pattern id="fp3Sold" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="rgba(16,8,8,.62)"/><line x1="0" y1="0" x2="0" y2="14" stroke="rgba(233,220,200,.18)" stroke-width="3"/></pattern></defs>' +
            g + "</svg>" +
          '<div class="fp3-tags">' + tags + "</div>" +
        "</div>" +
        '<span class="fp3-north" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5"/><path d="M5 12 L15 8.6 L13 12 L15 15.4 Z"/></svg><i>N</i></span>' +
      "</div>" +
      '<figcaption class="fp3-cap"><span class="fp3-asp">&larr; Ikoyi, the lagoon</span><span class="fp3-c">' + esc(o.caption || "Typical floor · indicative layout") + '</span><span class="fp3-asp">The Atlantic &rarr;</span></figcaption>' +
    "</figure>";
  }
  // re-frame a plate already on the page (no new image): the zoom, the dimming, the caption
  function update(fig, o) {
    o = o || {};
    var open = o.open && D.units[o.open] ? o.open : null, focus = o.focus || null, c = open ? cam(open) : { k: 1, x: 0, y: 0 };
    fig.classList.toggle("has-open", !!open); fig.classList.toggle("has-focus", !!focus);
    fig.style.setProperty("--k", c.k.toFixed(3));
    fig.querySelector(".fp3-cam").style.transform = "translate(" + c.x.toFixed(2) + "%," + c.y.toFixed(2) + "%) scale(" + c.k.toFixed(3) + ")";
    Array.prototype.forEach.call(fig.querySelectorAll("[data-fp3]"), function (el) {
      var L = el.getAttribute("data-fp3");
      el.classList.toggle("is-open", open === L); el.classList.toggle("is-focus", !!focus && focus.indexOf(L) > -1);
    });
    if (o.caption != null) fig.querySelector(".fp3-c").textContent = o.caption;
  }
  window.ISA_PLATE = { data: D, html: html, cam: cam, update: update };
})();
