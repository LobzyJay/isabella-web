/* ==========================================================================
   ISABELLA — THE 3D TOWER (v37.8). The creative director's model (assets/3d/web/
   tower_desktop.glb, tower_mobile.glb on phones; Draco, instanced roof garden,
   baked AO) with his material library and dusk look (assets/isabella-model.js,
   built from github.com/lobzyjay/isabella src/hero3d), rendered live inside
   SCENE 03 (#building). assets/building.js owns the choreography and publishes,
   every frame, where the tower stands on its frame (window.BD3D: box x/y/w/h in
   frame px, the orbit, the scan line); this module only draws it: same framing
   maths, the scan line in gold, a gold blueprint below it.
   ========================================================================== */
import * as THREE from "three";
import { loadTower, addLook, TOWER, createPipeline, LOOK } from "./isabella-model.js?v=4";
import { buildWorld } from "./isabella-world.js?v=5";
// the preview host can't serve .glb from the site folder: it keeps the same two files as uploaded assets
// v37.11: the master model (built from the creative director's Blender source, corrected to the official renders)
TOWER.fallback.desktop = "/_blob/81a7ee75436b95f703d7111ea2a2a00f"; TOWER.fallback.mobile = "/_blob/07dfb3b258cd0cf5efe5f380ae118523";

const CONF = Object.assign({
  model: "assets/models/isabella_v3.glb",
  lightmaps: "assets/models/lightmaps/lightmaps.json",
  lightmapBase: "assets/models/",
  draco: "assets/vendor/three/draco/"
}, window.ISA3D_CONF || {});

const T = {
  height: 196, fov: 34, frontRadius: 32, eye: .0225,
  // v34 (2 Dec): the new facade from the renders: ivory bands, gold ribbons, pale glass lit from within at dusk
  exposure: 1.0, envIntensity: 1.3, lmGain: .95, key: .8, fill: .3,
  emissive: { LED_Amber: .7, Soffit_Amber: 1.3, Interior_Ceiling: 4.2, Interior_Wall: 1.4, PartyWall: .25, Lobby_Interior: 2.6 },
  ledColor: [1, .72, .34], partyWallGlow: "#5a4636",
  glass: { opacity: .86, rail: .22, roughness: .03, color: "#3f5468" },
  fascia: { color: "#fff1dc", base: "#f6f1e8", intensity: .12, env: .9, clearcoat: .8 },
  baseFade: 10, ground: { from: .45, to: .9, below: 3 },
  floorH: 7.06, trace: "#F4B03E",
  // v75 (20 Dec): phones draw straight to the screen (see directPipeline): the pixel density they may use, and a ceiling
  // on the pixels drawn per frame (a 390 x 844 screen at 2.8x is 2.6 million)
  direct: { maxDpr: 3, budget: 2.7e6, minQ: .62 }
};
if (window.ISA3D_TUNE) { const t = window.ISA3D_TUNE; for (const k in t) T[k] = (t[k] && typeof t[k] === "object" && !Array.isArray(t[k])) ? Object.assign({}, T[k], t[k]) : t[k]; }

const U = {
  uScanY: { value: 9999 }, uScanOn: { value: 0 }, uBand: { value: 10 }, uFeather: { value: 10 }, uLineW: { value: .4 },
  uBp: { value: 0 }, uBpBg: { value: new THREE.Color(.018, .02, .04) }, uFloorH: { value: T.floorH }, uFloorO: { value: 0 }, uTrace: { value: new THREE.Color(T.trace) },
  uBaseFade: { value: T.baseFade }, uGround: { value: 0 }, uGroundR0: { value: T.ground.from }, uGroundR1: { value: T.ground.to },
  uGroundE: { value: new THREE.Vector2(80, 80) }, uGroundBelow: { value: T.ground.below }, uFade: { value: 1 },
  // v75 (20 Dec): the explorer's highlight (phones): one amenity's floors lit in gold, between uHiY0 and uHiY1 (metres
  // from the base); the rest of the tower held at uHiDim. Off (uHiOn 0) everywhere else, so wide screens draw as before.
  uHiOn: { value: 0 }, uHiY0: { value: 0 }, uHiY1: { value: 0 }, uHiF: { value: 2 }, uHiDim: { value: .62 }
};
const PARS = `
varying vec3 vIsaW; varying vec3 vIsaO;
uniform float uScanY, uScanOn, uBand, uFeather, uLineW, uBp, uFloorH, uFloorO, uBaseFade, uGround, uGroundR0, uGroundR1, uGroundBelow, uFade;
uniform float uHiOn, uHiY0, uHiY1, uHiF, uHiDim;
uniform vec3 uTrace, uBpBg; uniform vec2 uGroundE;
float isaGrid(float v){ float w = fwidth(v); return 1.0 - smoothstep(0.0, 1.5 * w, abs(fract(v - 0.5) - 0.5)); }
`;
// after the lit colour: the gold line work just above the scan line (as designed), a gold blueprint below it,
// the base melting into the night
const POST = `
{
  float y = vIsaO.y;
  float floors = isaGrid((y - uFloorO) / uFloorH);   // his floor lines: from the lowest slab
  float a1 = atan(vIsaO.z, vIsaO.x) / 6.2831853 * 72.0;
  float a2 = atan(-vIsaO.z, -vIsaO.x) / 6.2831853 * 72.0;
  float mull = fwidth(a1) < 36.0 ? isaGrid(a1) : isaGrid(a2);
  float lines = max(floors, mull * 0.45);
  float band = smoothstep(uScanY, uScanY + uLineW * 2.0, y) * (1.0 - smoothstep(uScanY + uBand, uScanY + uBand + uFeather, y)) * uScanOn;
  if (band > 0.001) gl_FragColor.rgb = mix(gl_FragColor.rgb * mix(1.0, 0.85, band), uTrace * 1.6, lines * band * 0.65);
  float below = (1.0 - smoothstep(uScanY - uLineW * 3.0, uScanY, y)) * uBp;
  if (below > 0.001) {
    float a = max(lines * 0.95, 0.1);
    vec3 bp = uTrace * (0.25 + 1.25 * lines);
    // v37.12: opaque, so the world behind never shows through the tower: gold line work on a dark ghost of it
    gl_FragColor.rgb = mix(gl_FragColor.rgb, bp * a + uBpBg * (1.0 - a), below);
  }
  // v75 (20 Dec): phones, the explorer: the amenity's floors warm and gold-lined, a gold ring at each edge of them,
  // the rest of the tower held back a little so they read at a glance
  if (uHiOn > 0.001) {
    float hi = smoothstep(uHiY0 - uHiF, uHiY0, y) * (1.0 - smoothstep(uHiY1, uHiY1 + uHiF, y));
    float rw = fwidth(y) * 1.6 + 0.03;
    float ring = max(1.0 - smoothstep(0.0, rw, abs(y - uHiY0)), 1.0 - smoothstep(0.0, rw, abs(y - uHiY1)));
    vec3 c0 = gl_FragColor.rgb;
    gl_FragColor.rgb = c0 * mix(1.0, uHiDim, (1.0 - hi) * uHiOn);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, c0 * vec3(1.2, 1.02, .8) + uTrace * (0.1 + 1.3 * lines), hi * uHiOn * 0.85);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uTrace * 2.2, ring * uHiOn * 0.9);
  }
  float aTower = smoothstep(0.0, uBaseFade, y);
  float edge = 1.0 - smoothstep(uGroundR0, uGroundR1, length(vIsaO.xz / uGroundE));
  float aGround = max(edge, smoothstep(uGroundBelow, uGroundBelow * 2.0, y));
  gl_FragColor *= mix(aTower, aGround, uGround) * uFade;
}
`;
// v37.8: the creative director's model and material library (assets/isabella-model.js). His materials already
// carry shader hooks (lit rooms, caustics): ours run after his, and his cache key is kept in ours.
const patched = new WeakSet();
function patch(mat) {
  if (patched.has(mat)) return; patched.add(mat);
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => "";
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(mat, sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vIsaW; varying vec3 vIsaO;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 p = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n p = instanceMatrix * p;\n#endif\n vIsaW = (modelMatrix * p).xyz; vIsaO = vIsaW; }");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\n" + PARS).replace("#include <opaque_fragment>", "#include <opaque_fragment>\n" + POST);
  };
  mat.customProgramCacheKey = () => prevKey() + "|isa3d";
  mat.needsUpdate = true;
}
// v75 (20 Dec): phones. The composer (half-float, multisampled, bloom) capped them at 1.5x their screen's pixels, so on a
// 3x phone the tower was drawn at half its size and stretched: soft. Phones now draw straight to the screen at their own
// density (up to T.direct.maxDpr, within T.direct.budget pixels), with the browser's multisampled edges and the same ACES
// curve and exposure the composer used (three's ACESFilmicToneMapping, his .92). If a phone can't hold its frame rate the
// density steps down (tick). Wide screens keep the composer untouched.
function directPipeline(canvas, scene, camera) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  r.setClearColor(0, 0);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = TOWER.exposure || 1;
  r.outputColorSpace = THREE.SRGBColorSpace;
  let w0 = 0, h0 = 0, p0 = 0;
  return {
    renderer: r, composer: null, direct: true,
    setSize(w, h, q = 1) {
      const dpr = window.devicePixelRatio || 1;
      let p = Math.min(T.direct.maxDpr, dpr) * q;
      p = Math.max(1, Math.min(p, Math.sqrt(T.direct.budget / Math.max(1, w * h))));
      if (w === w0 && h === h0 && Math.abs(p - p0) < .01) return false;
      w0 = w; h0 = h; p0 = p; r.setPixelRatio(p); r.setSize(w, h, false); return true;
    },
    render() { r.render(scene, camera); }
  };
}
// drawn straight to the screen, every material takes the tone curve and the output encoding itself (the composer gave
// them to the whole frame): his unlit LEDs and the world's own sky and sea shaders included
function directLook(scene) {
  scene.traverse((o) => {
    (Array.isArray(o.material) ? o.material : o.material ? [o.material] : []).forEach((m) => {
      if (m.__isaDirect) return; m.__isaDirect = true;
      m.toneMapped = true;
      if (m.isShaderMaterial && !/tonemapping_fragment/.test(m.fragmentShader)) {
        m.fragmentShader = m.fragmentShader.replace(/\}\s*$/, "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}");
      }
      m.needsUpdate = true;
    });
  });
}
function frame(cam, o, W, H) {
  const h = T.height, span = Math.max(.05, o.bot - o.top), K = 2 * Math.tan(T.fov * Math.PI / 360);
  const dFront = h / (span * K), d = dFront + T.frontRadius, eyeY = T.eye * h, az = o.az * Math.PI / 180;
  cam.fov = T.fov; cam.aspect = W / H;
  cam.position.set(Math.sin(az) * d, eyeY, Math.cos(az) * d); cam.lookAt(0, eyeY, 0);
  cam.near = Math.max(.5, Math.min(dFront * .05, eyeY * 1.2));   // v136: on squarer screens the bottom edge looks steeply down at the water by the camera; the far near plane cut it off in a flat band
  cam.far = Math.max(d * 4, 9000); cam.updateProjectionMatrix();
  const e = cam.projectionMatrix.elements;
  e[8] = 1 - 2 * o.sx; e[9] = 2 * (o.top - .5 + (h - eyeY) / (dFront * K));
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
}

export async function mount(host) {
  const canvas = document.createElement("canvas");
  canvas.className = "bd-3d"; canvas.setAttribute("aria-hidden", "true");
  // v37.12: full bleed. The canvas covers the whole pinned screen (not just the 1440 x 900 design stage), so the
  // world reaches every edge; the tower's box, published in stage units, is mapped through the stage's transform.
  const sec = host.closest("[data-bd]"), view = host.closest("[data-bd-view]"), stage = host.closest("[data-bd-stage]");
  view.insertBefore(canvas, view.firstChild);
  // v37.9: his render, step for step (src/hero3d/mount.ts): his dusk HDRI and key / rim, then his chain:
  // 4x multisampled half-float composer (2x on phones), exposure, a tight bloom on the hottest LEDs, ACES
  const mobile = window.matchMedia("(max-width: 860px), (pointer: coarse)").matches;
  // v75: the phone layout (assets/building.js phoneMQ) draws straight to the screen; ?isa3d=composer forces the old chain
  const direct = window.matchMedia("(max-width: 860px), (max-aspect-ratio: 4/5)").matches && !/[?&]isa3d=composer/.test(location.search);
  const scene = new THREE.Scene();
  let dirty = true;
  addLook(scene, () => { dirty = true; });
  const camera = new THREE.PerspectiveCamera(T.fov, 1, 1, 5000);
  const pipe = direct ? directPipeline(canvas, scene, camera) : createPipeline(canvas, scene, camera, mobile), renderer = pipe.renderer;
  const tw = await loadTower(mobile), tower = tw.root;
  T.height = tw.height; T.frontRadius = tw.frontRadius; T.floorH = LOOK.floorHeight; U.uFloorH.value = T.floorH; U.uFloorO.value = tw.floorBase;
  const seen = new Set();
  tower.traverse((m) => { if (!m.isMesh) return; (Array.isArray(m.material) ? m.material : [m.material]).forEach((mt) => { if (!seen.has(mt)) { seen.add(mt); patch(mt); } }); });
  // the site's ground melts into the night at its edges
  U.uGround.value = 1; U.uGroundE.value.copy(tw.groundHalf);
  // v37.12: the tower stands in Victoria Island at dusk (assets/isabella-world.js): its base is whole, the
  // site's own ground gives way to the island's
  U.uGround.value = 0; U.uBaseFade.value = 0.001;
  tower.traverse((m) => { if (m.isMesh && m.name === "ground") m.visible = false; });
  const world = buildWorld(scene, { mobile });
  const pivot = new THREE.Group(); pivot.add(tower); scene.add(pivot);
  // v75 (20 Dec): phones, the explorer. (1) The world can turn with the camera (BD3D.lockWorld), so as the camera walks
  // round, Victoria Island holds still behind the tower: the water stays in front and no block of the city ever comes
  // between the eye and the floor being shown. (2) The tower's outline: for 120 heights and 72 bearings, how far it reaches
  // to the camera's right, so the explorer's leader meets the tower's own edge at any turn (BD3D.edgeX).
  const skyM = world.group.getObjectByName("world_sky"), seaM = world.group.getObjectByName("world_water"), YAX = new THREE.Vector3(0, 1, 0);
  const SUN0 = seaM && direct ? seaM.material.uniforms.uSun.value.clone() : null, sunW = SUN0 ? SUN0.clone() : null;
  if (sunW) seaM.material.uniforms.uSun.value = sunW;   // the sea's own sun, so it can turn with the sky (phones only)
  let worldR = 0;
  const SB = 120, SA = 72, SIL = new Float32Array(SB * SA);
  if (direct) {
    const v = new THREE.Vector3(), cs = [], sn = [];
    for (let a = 0; a < SA; a++) { const r = a / SA * Math.PI * 2; cs.push(Math.cos(r)); sn.push(Math.sin(r)); }
    tower.updateMatrixWorld(true);
    tower.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || !m.visible || !m.geometry || !m.geometry.attributes.position) return;
      const pos = m.geometry.attributes.position, st = Math.max(1, Math.ceil(pos.count / 30000));
      for (let i = 0; i < pos.count; i += st) {
        v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
        const b = Math.floor(v.y / T.height * SB); if (b < 0 || b >= SB) continue;
        for (let a = 0, o = b * SA; a < SA; a++, o++) { const q = v.x * cs[a] - v.z * sn[a]; if (q > SIL[o]) SIL[o] = q; }
      }
    });
  }
  const eV = new THREE.Vector3();
  function edgeX(fy, azR) {   // where (frame px) the tower's right side stands at height fy (a fraction of its height)
    const c = Math.max(0, Math.min(SB - 1, Math.floor(fy * SB)));
    let u = (azR / (Math.PI * 2)) % 1; if (u < 0) u += 1; u *= SA;
    const a0 = Math.floor(u) % SA, a1 = (a0 + 1) % SA, w = u - Math.floor(u);
    let r = 0;
    for (let b = Math.max(0, c - 1); b <= Math.min(SB - 1, c + 1); b++) r = Math.max(r, SIL[b * SA + a0] * (1 - w) + SIL[b * SA + a1] * w);
    if (!(r > 0)) return NaN;
    eV.set(r * Math.cos(azR), fy * T.height, -r * Math.sin(azR)).project(camera);
    return (eV.x + 1) / 2 * W;
  }
  if (direct) directLook(scene);
  renderer.compile(scene, camera);
  sec.classList.add("bd-world");

  let W = 0, H = 0, R = 0, last = "", L = 0, Tp = 0, K = 1;
  // v75: phones, the density steps down (to T.direct.minQ of it) if the turning tower can't hold ~36 fps for a second and a half
  let Q = 1, lastDraw = 0, ema = 0, slowN = 0;
  function size() {
    const w = view.clientWidth, h = view.clientHeight;
    const vr = view.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    L = sr.left - vr.left; Tp = sr.top - vr.top; K = sr.width / (window.BD3D.W || 1440) || 1;
    if (!pipe.setSize(w, h, Q)) return;
    W = w; H = h;
    canvas.style.width = W + "px"; canvas.style.height = H + "px"; dirty = true;
  }
  function tick() {
    requestAnimationFrame(tick);
    const s = window.BD3D;
    if (!s || !s.live || !s.W) return;
    size();
    const sig = [s.x, s.y, s.w, s.h, s.az, s.spin, s.scanY, s.scanO, s.bp, s.op, L, Tp, K, W, H].map((v) => (+v || 0).toFixed(2)).join() +
      "|" + [s.hiOn, s.hi0, s.hi1, Q].map((v) => (+v || 0).toFixed(4)).join();   // v75: the explorer's (phones; constant elsewhere)
    if (sig === last && !dirty) return;
    last = sig; dirty = false;
    canvas.style.opacity = s.op;
    if (!(s.h > 0) || s.op <= 0) return;
    // the turn is the camera walking round (his lit rooms are fixed to the facade in world space)
    const bx = L + s.x * K, by = Tp + s.y * K, bw = s.w * K, bh = s.h * K;
    frame(camera, { top: by / H, bot: (by + bh) / H, sx: (bx + bw / 2) / W, az: (s.az || 0) - (s.spin || 0) }, W, H);
    // v75: phones, the explorer: the world turns with the camera (wide screens: lockWorld unset, the world never turns)
    const azR = s.lockWorld ? ((s.az || 0) - (s.spin || 0)) * Math.PI / 180 : 0;
    if (azR !== worldR) { worldR = azR; world.group.rotation.y = azR; if (sunW) sunW.copy(SUN0).applyAxisAngle(YAX, azR); }
    world.update(camera, performance.now() / 1000);
    if (azR && skyM) skyM.position.copy(camera.position).applyAxisAngle(YAX, -azR);
    const pxToM = T.height / s.h, scanning = isFinite(s.scanY) && s.scanO > .001;
    U.uScanOn.value = scanning ? s.scanO : 0;
    U.uScanY.value = isFinite(s.scanY) ? (s.y + s.h - s.scanY) * pxToM : -9999;
    U.uBp.value = s.bp || 0;
    U.uBand.value = (s.band || 70) * pxToM; U.uFeather.value = (s.feather || 90) * pxToM; U.uLineW.value = .8 * pxToM;
    // v75: the explorer's highlight (phones; building.js publishes hiOn and the amenity's floors as fractions of the height)
    const hiOn = +s.hiOn || 0; U.uHiOn.value = hiOn;
    if (hiOn > 0) {
      U.uHiY0.value = s.hi0 * T.height; U.uHiY1.value = s.hi1 * T.height; U.uHiF.value = T.height * .012;
      if (direct) { const ex = edgeX((s.hi0 + s.hi1) / 2, ((s.az || 0) - (s.spin || 0)) * Math.PI / 180); s.edgeX = isFinite(ex) ? (ex - L) / K : NaN; }
    }
    pipe.render();
    if (pipe.direct) {
      const now = performance.now(), dt = now - lastDraw; lastDraw = now;
      if (dt < 120) {
        ema = ema ? ema * .9 + dt * .1 : dt;
        if (ema > 28 && Q > T.direct.minQ) { if (++slowN > 45) { Q = Math.max(T.direct.minQ, Q - .14); slowN = 0; ema = 0; } }
        else slowN = 0;
      }
    }
  }
  tick();
  window.__isa3d = { renderer, composer: pipe.composer, scene, camera, T, U, direct, quality: () => Q, render: () => { dirty = true; } };
  return { canvas };
}
