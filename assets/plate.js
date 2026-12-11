/* ==========================================================================
   The Residences · Find your place — a private viewing table.
   A three.js model of the typical floor plate on a brass-rimmed table. The
   investor turns it, changes the view, chooses a residence (the camera flies
   to it and a pool of light finds it), sets the number of units, compares two
   residences, and carries the choice straight into the reservation form.
   Positions are indicative, as on the official plan.
   ========================================================================== */
(function () {
  "use strict";
  var sec = document.querySelector("[data-fp]");
  if (!sec || !window.THREE) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || sec).querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dataEl = document.querySelector("[data-rl-data]"), D = dataEl ? JSON.parse(dataEl.textContent) : null;
  if (!D) return;
  var POS = { "studio": [0.50, 0.17], "one-bedroom": [0.20, 0.38], "two-bedroom": [0.80, 0.38], "three-bedroom": [0.22, 0.72], "four-bedroom": [0.78, 0.72], "two-bedroom-residence": [0.80, 0.38] };
  // v33.19: six residences (four hotel apartments, two residences). The two-bedroom residence shares the two-bedroom's place on the typical floor.
  var KIND = {}; (D.units || []).forEach(function (u) { KIND[u.id] = u.kind; });
  var ALIAS = { "two-bedroom-residence": true };
  var U = D.units, N = U.length, maxSqm = Math.max.apply(null, U.map(function (u) { return u.sqm; }));
  var usd = function (v) { return "US$" + Math.round(v).toLocaleString("en-US"); };
  var r1k = function (v) { return Math.round(v / 1000) * 1000; };
  var pct = function (v) { return Math.round(v * 100) + "%"; };
  var two = function (x) { return (x < 10 ? "0" : "") + x; };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- the scene ---------- */
  var T = THREE, stage = $("[data-fp-stage]"), canvas = $("[data-fp-canvas]"), marksBox = $("[data-fp-marks]");
  var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  if ("outputColorSpace" in renderer) renderer.outputColorSpace = T.SRGBColorSpace;
  var scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 0.1, 200);
  var PW = 10, PD = PW * 772 / 1600;               // plate width and depth in world units
  var loader = new T.TextureLoader();
  function tex(url) { var t = loader.load(url, function () { dirty = true; }); if ("colorSpace" in t) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
  var planTex = tex("assets/plate/plan.webp"), maskTex = loader.load("assets/plate/mask.png"), shadowTex = loader.load("assets/plate/shadow.png");

  // the viewing table: a dark disc with a brass rim and a warm pool of light at its centre
  function radialTexture(stops) {
    var c = document.createElement("canvas"); c.width = c.height = 512; var g = c.getContext("2d"), gr = g.createRadialGradient(256, 256, 0, 256, 256, 256);
    stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    var t = new T.CanvasTexture(c); if ("colorSpace" in t) t.colorSpace = T.SRGBColorSpace; return t;
  }
  var table = new T.Mesh(new T.CircleGeometry(8.6, 96), new T.MeshBasicMaterial({ map: radialTexture([[0, "#3a2c1d"], [0.45, "#1d1610"], [0.85, "#0f0c09"], [1, "rgba(15,12,9,0)"]]), transparent: true }));
  table.rotation.x = -Math.PI / 2; table.position.y = -0.42; scene.add(table);
  var rim = new T.Mesh(new T.TorusGeometry(7.2, 0.025, 8, 160), new T.MeshBasicMaterial({ color: 0xc9a463, transparent: true, opacity: 0.2 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = -0.41; scene.add(rim);
  var rim2 = new T.Mesh(new T.TorusGeometry(7.45, 0.01, 6, 160), new T.MeshBasicMaterial({ color: 0xc9a463, transparent: true, opacity: 0.1 }));
  rim2.rotation.x = Math.PI / 2; rim2.position.y = -0.41; scene.add(rim2);

  // the model: a soft shadow, a slab built up in layers, the plan on top
  var model = new T.Group(); scene.add(model);
  var sh = new T.Mesh(new T.PlaneGeometry(PW * 1840 / 1600, PD * 1012 / 772), new T.MeshBasicMaterial({ color: 0x000000, alphaMap: null, map: shadowTex, transparent: true, opacity: 0.85, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -0.4; model.add(sh);
  var LAY = 9;
  for (var i = 1; i <= LAY; i++) {
    var shade = new T.Color().setHSL(0.09, 0.28, 0.16 - i * 0.008);
    var slab = new T.Mesh(new T.PlaneGeometry(PW, PD), new T.MeshBasicMaterial({ color: shade, alphaMap: maskTex, transparent: true, alphaTest: 0.5, depthWrite: true }));
    slab.rotation.x = -Math.PI / 2; slab.position.y = -i * 0.03; model.add(slab);
  }
  var planMat = new T.MeshStandardMaterial({ map: planTex, transparent: true, alphaTest: 0.5, roughness: 0.85, metalness: 0.0 });
  var plan = new T.Mesh(new T.PlaneGeometry(PW, PD), planMat); plan.rotation.x = -Math.PI / 2; model.add(plan);
  // a gilt edge line just above the slab
  var edge = new T.Mesh(new T.PlaneGeometry(PW * 1.012, PD * 1.025), new T.MeshBasicMaterial({ color: 0xd6b476, alphaMap: maskTex, transparent: true, opacity: 0.55, alphaTest: 0.5, depthWrite: false }));
  edge.rotation.x = -Math.PI / 2; edge.position.y = -0.012; model.add(edge);

  // light: soft fill, a warm key from the sea side, and a spotlight that finds the chosen residence
  var amb = new T.AmbientLight(0xfff1dc, 0.55); scene.add(amb);
  var key = new T.DirectionalLight(0xffe2b0, 1.1); key.position.set(-6, 10, 6); scene.add(key);
  var spot = new T.SpotLight(0xffd79a, 0, 22, 0.22, 0.65, 1.2); spot.position.set(0, 9, 0); scene.add(spot); scene.add(spot.target);

  // the beam and the halo that mark the chosen residence
  var halo = new T.Mesh(new T.RingGeometry(0.5, 0.56, 72), new T.MeshBasicMaterial({ color: 0xf0d9a2, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = 0.02; model.add(halo);
  var halo2 = halo.clone(); halo2.material = halo.material.clone(); model.add(halo2);
  var beamMat = new T.MeshBasicMaterial({ color: 0xf6dfa8, transparent: true, opacity: 0.0, blending: T.AdditiveBlending, depthWrite: false });
  var beam = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 2.2, 12, 1, true), beamMat); beam.position.y = 1.1; model.add(beam);

  function world(id) { var p = POS[id]; return new T.Vector3((p[0] - 0.5) * PW, 0, (p[1] - 0.5) * PD); }

  /* ---------- camera: a gentle orbit you can drag, three views, a fly-to for each residence ---------- */
  var VIEWS = { angle: 0.95, plan: 0.06, low: 1.28 };   // polar angle from straight down
  var VIEW_D = { angle: 1, plan: 1.32, low: 1.16 };        // seen from above, the whole plate needs a little more distance
  var cam = { th: -0.35, ph: VIEWS.angle, d: 17, tx: 0, tz: 0, m: 1 }, goal = { th: -0.35, ph: VIEWS.angle, d: 17, tx: 0, tz: 0, m: 1 };
  var view = "angle", dirty = true, focusOn = false;
  function fitDist() { var a = stage.clientWidth / Math.max(1, stage.clientHeight), base = a < 1 ? 14 / Math.max(a, 0.5) : 21 / Math.min(a, 1.9);
    // v33: the plate sits in a narrower frame than v32's; give it room so no residence is ever cut by the frame
    var room = stage.clientWidth < 760 ? 1.08 : stage.clientWidth < 1000 ? 1.3 : 1.12; return base * room; }
  function placeCamera() {
    var sinp = Math.sin(cam.ph), cosp = Math.cos(cam.ph), dd = cam.d * cam.m;
    camera.position.set(cam.tx + dd * sinp * Math.sin(cam.th), dd * cosp, cam.tz + dd * sinp * Math.cos(cam.th));
    camera.lookAt(cam.tx, 0, cam.tz);
  }
  function setView(v) {
    view = v; goal.ph = VIEWS[v]; goal.m = VIEW_D[v];
    // on a tall screen, seen from above, lay the long side of the plate along the screen
    if (v === "plan" && stage.clientWidth < stage.clientHeight) { var q = Math.PI / 2; goal.th = Math.round((goal.th - q) / Math.PI) * Math.PI + q; }
    $$("[data-fp-view]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-fp-view") === v ? "true" : "false"); });
    kick();
  }
  function focus(id) {
    var w = world(id); focusOn = true;
    var cf = stage.clientWidth < stage.clientHeight ? 0.8 : 0.45; goal.tx = w.x * cf; goal.tz = w.z * cf; goal.d = fitDist() * 0.9;
    kick();
  }
  function overview() { focusOn = false; goal.tx = 0; goal.tz = 0; goal.d = fitDist(); kick(); }

  // drag to turn (and, with a mouse, to tilt); a touch drag only turns, so the page still scrolls
  var drag = null;
  canvas.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, th: goal.th, ph: goal.ph, type: e.pointerType, moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} });
  canvas.addEventListener("pointermove", function (e) {
    if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) { drag.moved = true; hideHint(); }
    goal.th = drag.th - dx * 0.006;
    if (drag.type === "mouse") goal.ph = clamp(drag.ph - dy * 0.004, 0.06, 1.3);
    kick();
  });
  function endDrag(e) {
    if (!drag) return; var d = drag; drag = null;
    if (!d.moved) pickAt(e.clientX, e.clientY);
  }
  canvas.addEventListener("pointerup", endDrag); canvas.addEventListener("pointercancel", function () { drag = null; });
  var ray = new T.Raycaster(), ndc = new T.Vector2();
  function pickAt(x, y) {   // a tap on the plan chooses the nearest residence
    var r = canvas.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera); var hit = ray.intersectObject(plan)[0]; if (!hit) return;
    var p = model.worldToLocal(hit.point.clone()), best = -1, bd = 1e9;
    U.forEach(function (u, k) { var w = world(u.id), dd = w.distanceTo(new T.Vector3(p.x, 0, p.z)); if (dd < bd) { bd = dd; best = k; } });
    if (best >= 0) select(best, true);
  }
  $$("[data-fp-view]").forEach(function (b) { b.addEventListener("click", function () { setView(b.getAttribute("data-fp-view")); }); });
  $$("[data-fp-turn]").forEach(function (b) { b.addEventListener("click", function () { goal.th += +b.getAttribute("data-fp-turn") * Math.PI / 4; kick(); hideHint(); }); });
  $("[data-fp-reset]").addEventListener("click", function () { goal.th = -0.35; setView("angle"); overview(); });
  var hint = $("[data-fp-hint]"); function hideHint() { if (hint) hint.classList.add("is-gone"); }

  /* ---------- markers: crisp HTML jewels pinned to the model ---------- */
  var marks = U.map(function (u, k) {
    var b = document.createElement("button"); b.type = "button"; b.className = "fp-mark";
    b.innerHTML = "<i>" + two(k + 1) + "</i><span>" + (u.short || u.name) + "</span>";
    b.setAttribute("aria-label", "Choose " + u.name + ", " + u.sqm + " square metres");
    b.addEventListener("click", function () { select(k, true); });
    if (ALIAS[u.id]) { b.hidden = true; b.style.display = "none"; }
    marksBox.appendChild(b); return b;
  });
  var vtmp = new T.Vector3();
  function placeMarks() {
    var W = stage.clientWidth, H = stage.clientHeight;
    U.forEach(function (u, k) {
      vtmp.copy(world(u.id)); vtmp.y = 0.05; model.localToWorld(vtmp); vtmp.project(camera);
      var x = (vtmp.x * 0.5 + 0.5) * W, y = (-vtmp.y * 0.5 + 0.5) * H;
      marks[k].style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
    });
  }

  /* ---------- the console ---------- */
  var list = $("[data-fp-list]"), rows = U.map(function (u, k) {
    var li = document.createElement("li"); li.setAttribute("role", "option"); li.tabIndex = -1;
    li.innerHTML = '<span class="n">' + two(k + 1) + '</span><span class="t">' + u.name + '</span><span class="a">' + u.sqm + ' sqm</span><span class="p">' + usd(u.price) + '</span><span class="sz"><i style="width:' + (u.sqm / maxSqm * 100).toFixed(1) + '%"></i></span>';
    li.addEventListener("click", function () { select(k, true); });
    list.appendChild(li); return li;
  });
  list.addEventListener("keydown", function (e) {
    var d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return; e.preventDefault(); select(clamp(cur + d, 0, N - 1), true); rows[cur].focus();
  });
  var cur = 0, qty = 1, cmpA = -1;
  function figs(u, q) {
    var dep = u.price * D.depositPct;
    return {
      price: usd(u.price * q),
      dep: usd(D.deposit * q) + (dep > D.deposit ? " <small>or " + pct(D.depositPct) + "</small>" : ""),
      gb: "c. " + usd(r1k(u.price * (1 + D.riseAtGroundbreaking)) * q),
      rent: "up to " + usd(Math.round(u.price * D.yieldTarget / 100) * 100 * q) + " <small>a year</small>"
    };
  }
  function roll(el, html) { if (el.innerHTML === html) return; el.innerHTML = html; el.classList.toggle("is-long", el.textContent.length > 15); el.classList.remove("is-roll"); void el.offsetWidth; el.classList.add("is-roll"); }
  function render() {
    var u = U[cur], f = figs(u, qty);
    $("[data-fp-kicker]").textContent = "Your selection · " + u.sqm + " m²";
    $("[data-fp-name]").innerHTML = '<span class="rs-q">' + qty + "</span> × " + u.name.replace(/(\S+)$/, "<em>$1</em>");
    // the designer's card: the way to own, the suite, the tag (v33)
    var hotel = (u.group || (u.id === "studio" ? "hotel" : "residence")) === "hotel";
    sec.dispatchEvent(new CustomEvent("fp:select", { detail: { k: cur, id: u.id, name: u.name, price: usd(u.price), sqm: u.sqm, kind: KIND[u.id], hotel: hotel, qty: qty } }));
    Object.keys(f).forEach(function (k) { roll($('[data-fp-f="' + k + '"]'), f[k]); });
    $("[data-fp-qtyv]").textContent = qty;
    $('[data-fp-qty="-1"]').disabled = qty <= 1; $('[data-fp-qty="1"]').disabled = qty >= 10;
    rows.forEach(function (r, k) { r.setAttribute("aria-selected", k === cur ? "true" : "false"); r.tabIndex = k === cur ? 0 : -1; r.classList.toggle("is-a", k === cmpA); });
    marks.forEach(function (m, k) { m.classList.toggle("is-on", k === cur); m.classList.toggle("is-a", k === cmpA); m.setAttribute("aria-pressed", k === cur ? "true" : "false"); });
    var box = $("[data-fp-compare]");
    if (cmpA >= 0) {
      var A = U[cmpA], B = U[cur], fa = figs(A, 1), fb = figs(B, 1);
      var row = function (l, a, b) { return "<tr><th>" + l + "</th><td>" + a + "</td><td>" + b + "</td></tr>"; };
      box.innerHTML = "<table><thead><tr><th>Per unit</th><td><i>A</i>" + A.name + "</td><td><i>B</i>" + (cmpA === cur ? "Choose another" : B.name) + "</td></tr></thead><tbody>" +
        row("Floor area", A.sqm + " sqm", cmpA === cur ? "—" : B.sqm + " sqm") + row("Price today", fa.price, cmpA === cur ? "—" : fb.price) +
        row("Down payment", fa.dep, cmpA === cur ? "—" : fb.dep) + row("At groundbreaking", fa.gb, cmpA === cur ? "—" : fb.gb) +
        row("Rental target", fa.rent, cmpA === cur ? "—" : fb.rent) + "</tbody></table>";
      box.hidden = false;
    } else box.hidden = true;
    sec.classList.toggle("is-comparing", cmpA >= 0);
  }
  function select(k, fly) {
    cur = k; render();
    var w = world(U[k].id);
    halo.position.x = halo2.position.x = beam.position.x = w.x; halo.position.z = halo2.position.z = beam.position.z = w.z;
    spot.target.position.copy(w); spot.position.set(w.x - 1.5, 8, w.z + 2); spotGoal = 34;
    if (fly) focus(U[k].id); else kick();
    pulse = 0;
  }
  sec.addEventListener("fp:pick", function (e) { select(e.detail, true); });
  $$("[data-fp-qty]").forEach(function (b) { b.addEventListener("click", function () { qty = clamp(qty + +b.getAttribute("data-fp-qty"), 1, 10); render(); }); });
  var cmpBtn = $("[data-fp-cmp]");
  cmpBtn.addEventListener("click", function () {
    cmpA = cmpA >= 0 ? -1 : cur; cmpBtn.setAttribute("aria-pressed", cmpA >= 0 ? "true" : "false");
    $("span", cmpBtn).textContent = cmpA >= 0 ? "Done" : "Compare";
    render();
  });
  $("[data-fp-reserve]").addEventListener("click", function () {
    var f = document.getElementById("regForm"); if (!f) return;
    var sel = f.elements.interest, q = f.elements.quantity;
    if (sel) { sel.value = U[cur].id; sel.dispatchEvent(new Event("change", { bubbles: true })); }
    if (q) { q.value = qty; q.dispatchEvent(new Event("input", { bubbles: true })); }
  });
  // jewel buttons here behave like the ones in the release
  $$(".rl-btn").forEach(function (bt) {
    var o = $(".rl-btn-orb", bt); if (o && o.offsetWidth) bt.style.setProperty("--flood", (2.3 * bt.offsetWidth / o.offsetWidth).toFixed(2));
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    bt.addEventListener("pointermove", function (e) { var r = bt.getBoundingClientRect(); bt.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + "px"); bt.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px"); });
    bt.addEventListener("pointerleave", function () { bt.style.setProperty("--mx", "0px"); bt.style.setProperty("--my", "0px"); });
  });

  /* ---------- loop: only while the section is on screen ---------- */
  var visible = false, running = false, t0 = performance.now(), spotGoal = 0, pulse = 0, rise = reduced ? 1 : 0;
  function size() {
    var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    goal.d = focusOn ? fitDist() * 0.9 : fitDist(); if (!running) cam.d = goal.d; dirty = true;
  }
  function kick() { dirty = true; if (visible && !running) { running = true; requestAnimationFrame(loop); } }
  function loop(now) {
    if (!visible) { running = false; return; }
    var k = reduced ? 1 : 0.075, moving = false;
    ["th", "ph", "d", "tx", "tz", "m"].forEach(function (p) { var dlt = goal[p] - cam[p]; if (Math.abs(dlt) > 1e-4) { cam[p] += dlt * k; moving = true; } else cam[p] = goal[p]; });
    if (rise < 1) { rise = Math.min(1, rise + 0.012); moving = true; }
    var e = 1 - Math.pow(1 - rise, 3);
    model.position.y = -0.6 * (1 - e); model.rotation.y = -0.5 * (1 - e);
    planMat.opacity = e; sec.style.setProperty("--fp-rise", e.toFixed(3));
    spot.intensity += (spotGoal - spot.intensity) * 0.06; amb.intensity = 0.55 - 0.18 * Math.min(1, spot.intensity / 34);
    pulse = (now - t0) / 1000;
    var s1 = (pulse % 2) / 2, s2 = ((pulse + 1) % 2) / 2;
    halo.scale.setScalar(1 + s1 * 1.6); halo.material.opacity = 0.9 * (1 - s1);
    halo2.scale.setScalar(1 + s2 * 1.6); halo2.material.opacity = 0.9 * (1 - s2);
    beamMat.opacity = 0.35 + 0.15 * Math.sin(pulse * 2.4);
    placeCamera(); renderer.render(scene, camera); placeMarks();
    requestAnimationFrame(loop);   // halo keeps breathing while on screen
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { es.forEach(function (en) { visible = en.isIntersecting; if (visible) kick(); }); }, { rootMargin: "120px 0px" }).observe(stage);
  } else { visible = true; }
  window.addEventListener("resize", function () { size(); kick(); });
  size(); select(0, false); overview(); cam.d = goal.d; placeCamera(); kick();
})();
