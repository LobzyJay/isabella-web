/* ==========================================================================
   SCENE 03b (v38) — CHOOSE YOUR FLOOR: "THE TOWER TELLS YOU". The live tower at dusk in Victoria Island,
   drawn in its own canvas inside #choose. assets/choose.js owns the inventory, the state and every word on
   screen; this module only draws, and reports where the homes sit on screen.
     lit windows   every home still for sale glows behind its own stretch of glass; sold homes are dark glass;
                   a home you have claimed glows gold. A home's stretch of facade is its compass sector round
                   the core (from the floor plate), its storey from the model's own floor heights.
     the camera    the whole tower; at a floor, eye level with that storey, its slab edge traced in gold.
     the drawer    a typical floor's slab slides out of the tower carrying the rendered plan (built from the same
                   outline, so it fits the building); choose.js lays the homes' seals over it.
     turning       drag sideways to walk round the tower (overview only); left alone, it turns very slowly.
   Drawn only while on screen.
   ========================================================================== */
import * as THREE from "three";
import { loadTower, addLook, TOWER, createPipeline } from "./isabella-model.js?v=4";
import { buildWorld } from "./isabella-world.js?v=5";
// the preview host can't serve .glb from the site folder: it keeps the same two files as uploaded assets
TOWER.fallback.desktop = "/_blob/81a7ee75436b95f703d7111ea2a2a00f"; TOWER.fallback.mobile = "/_blob/07dfb3b258cd0cf5efe5f380ae118523";

export const HOMES = ["A", "B", "C", "D", "E", "F"];
/* each home's compass sector round the core, one letter a degree (from the plate: 0 deg = south, the Atlantic) */
const SECT = "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEEEEEEEEEEEEEEEEEEEEEEEEEEEEEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC";
const SECT_CEN = [1.4, 0.7];
/* the model's storeys: the first tower floor sits on the podium and lobby, 3.5 m apart; site floor n = tower floor + 6 */
const BASE_Z = 34.2, FH = 3.5, OFF = 6;
const slabY = (n) => BASE_Z + (n - OFF) * FH;
/* the plate render's frame, in plan metres (u along the tower, north lobes at u < 0; w across, down the image) */
const PLATE = { u0: -24.85, u1: 28.11, w0: -17.07, w1: 18.75, typBelly: .926 };
const SLAB_RING = [[9.16,-16.27],[9.63,-16.22],[10.15,-16.12],[10.77,-15.88],[11.17,-15.7],[11.75,-15.44],[12.1,-15.31],[12.44,-15.25],[13.14,-15.21],[13.68,-15.17],[14.06,-15.13],[14.68,-15.05],[14.92,-15.01],[15.14,-14.97],[15.36,-14.93],[15.81,-14.84],[16.21,-14.74],[16.83,-14.56],[17.69,-14.26],[18.05,-14.1],[18.33,-13.98],[19.35,-13.5],[20.05,-13.1],[20.85,-12.56],[21.65,-11.96],[23.44,-10.27],[24.9,-8.31],[25.44,-7.39],[25.98,-6.31],[26.34,-5.45],[26.66,-4.49],[26.82,-3.93],[26.92,-3.45],[26.99,-3.16],[27.05,-2.86],[27.11,-2.5],[27.15,-2.24],[27.19,-1.96],[27.25,-1.42],[27.29,-0.98],[27.31,0.66],[27.27,1.22],[27.23,1.62],[27.13,2.38],[27.09,2.62],[27.05,2.86],[27.01,3.06],[26.9,3.59],[26.82,3.93],[26.62,4.63],[26.24,5.71],[25.88,6.51],[25.18,7.85],[24.56,8.85],[23.82,9.83],[22.17,11.52],[21.45,12.12],[19.85,13.22],[18.57,13.88],[18.21,14.04],[17.53,14.32],[16.57,14.64],[15.97,14.8],[15.47,14.9],[15.15,14.96],[14.69,15.04],[14.07,15.12],[13.45,15.18],[12.81,15.22],[12.23,15.26],[11.75,15.42],[11.31,15.64],[10.21,16.36],[9.29,16.98],[8.51,17.22],[8.22,17.29],[8.02,17.33],[7.8,17.37],[7.48,17.43],[7.24,17.47],[6.98,17.51],[6.58,17.57],[6.28,17.61],[5.96,17.65],[5.42,17.71],[5.02,17.75],[4.32,17.81],[3.72,17.85],[1.7,17.93],[-3.9,17.95],[-5.08,17.91],[-6.06,17.85],[-6.52,17.81],[-6.94,17.77],[-7.64,17.69],[-7.92,17.65],[-8.2,17.61],[-8.46,17.57],[-8.82,17.51],[-9.04,17.47],[-9.24,17.43],[-9.63,17.34],[-10.15,17.24],[-10.99,17.0],[-12.35,16.56],[-12.77,16.42],[-13.11,16.28],[-14.51,15.36],[-15.73,14.68],[-16.57,14.38],[-17.93,14.24],[-18.13,14.2],[-18.41,14.14],[-18.85,14.0],[-19.47,13.78],[-20.39,13.34],[-22.26,11.79],[-22.88,10.93],[-23.46,9.87],[-23.6,9.47],[-23.82,8.75],[-23.92,8.39],[-24.0,7.89],[-24.04,7.55],[-24.04,6.57],[-24.0,6.17],[-23.92,5.61],[-23.86,5.25],[-23.6,4.39],[-23.42,3.99],[-22.62,2.57],[-22.16,2.01],[-20.65,0.74],[-20.3,-0.19],[-20.99,-0.96],[-22.16,-2.03],[-22.66,-2.65],[-23.12,-3.35],[-23.48,-4.13],[-23.75,-4.86],[-23.85,-5.24],[-23.91,-5.52],[-23.97,-5.86],[-24.03,-6.36],[-24.05,-7.32],[-24.01,-7.74],[-23.97,-8.04],[-23.93,-8.28],[-23.86,-8.59],[-23.72,-9.17],[-23.54,-9.63],[-23.38,-10.03],[-22.96,-10.83],[-21.51,-12.54],[-20.29,-13.38],[-19.49,-13.78],[-18.91,-14.0],[-18.32,-14.15],[-18.04,-14.21],[-17.66,-14.27],[-17.08,-14.33],[-16.54,-14.37],[-16.26,-14.41],[-15.98,-14.39],[-15.47,-14.26],[-14.57,-13.82],[-13.49,-13.38],[-12.95,-13.38],[-12.67,-13.42],[-12.41,-13.46],[-12.17,-13.5],[-11.81,-13.56],[-11.57,-13.6],[-11.35,-13.64],[-10.89,-13.72],[-10.67,-13.76],[-10.33,-13.82],[-10.11,-13.86],[-9.89,-13.9],[-9.69,-13.94],[-9.47,-13.98],[-9.25,-14.02],[-9.03,-14.06],[-8.81,-14.1],[-8.61,-14.14],[-8.39,-14.18],[-8.07,-14.24],[-7.85,-14.28],[-7.63,-14.32],[-7.41,-14.36],[-7.19,-14.4],[-6.95,-14.44],[-6.49,-14.52],[-6.27,-14.56],[-5.77,-14.64],[-5.53,-14.68],[-5.27,-14.72],[-5.03,-14.76],[-4.75,-14.8],[-4.33,-14.86],[-4.05,-14.9],[-3.73,-14.94],[-3.43,-14.98],[-3.09,-15.02],[-2.73,-15.06],[-2.15,-15.12],[-1.71,-15.16],[-0.69,-15.22],[0.11,-15.26],[0.93,-15.3],[1.75,-15.34],[2.23,-15.38],[2.87,-15.44],[3.41,-15.5],[3.75,-15.54],[4.07,-15.58],[4.37,-15.62],[4.67,-15.66],[5.25,-15.74],[5.67,-15.8],[6.09,-15.86],[6.37,-15.9],[6.77,-15.96],[7.31,-16.04],[8.01,-16.14],[8.31,-16.18],[8.61,-16.22],[8.95,-16.26]];
/* where each home's seal sits on the plan (plan metres) */
export const TAGS = { A: [-5.8, -9.9], B: [4.6, -10.6], C: [21.6, 1.0], D: [4.6, 12.6], E: [-5.8, 11.9], F: [-15.2, 1.0] };
function belly(z) { z = Math.max(0, Math.min(1, z)); const top = .94 + .05 * Math.sin(Math.PI * .95) - .02; if (z <= .72) { const u = z / .72; return .8 + .2 * Math.pow(Math.sin(u * Math.PI / 2), 1.4); } const u = (z - .72) / .28; return 1 - (1 - top) * u * u; }
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;

/*  opts.inv(n, letter)   -> [state, match]  state 0 none · 1 available · 2 sold · 3 yours; match 0/1 for "Show me"
    opts.onLayout(L)      each drawn frame: L = null, or { homes: {A:[x,y],…}, box:[x0,y0,x1,y1], ph:[x,y] }
    opts.onFirstFrame()   once the first frame is on screen
    opts.calm             reduced motion: no slow turn                                                       */
export async function mount(host, opts = {}) {
  const mobile = window.matchMedia("(max-width: 860px), (pointer: coarse)").matches;
  const canvas = document.createElement("canvas"); host.appendChild(canvas);
  const scene = new THREE.Scene();
  let W = 0, H = 0, dirty = true;
  addLook(scene, () => { dirty = true; });
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 9000);
  const pipe = createPipeline(canvas, scene, camera, mobile);
  pipe.exposure.value = .74;
  const world = buildWorld(scene, { mobile });
  const tw = await loadTower(mobile), tower = tw.root, model = tower.children[0];
  tower.traverse((m) => { if (m.isMesh && /^(web_(asphalt|pavement)|ground)/.test(m.name)) m.visible = false; });
  scene.add(tower);
  const yOff = model.position.y;
  const front = -TOWER.frontAz * Math.PI / 180;

  // the view: floor, cam 0..1 (overview -> at the floor), drawer 0..1, filter on/off, yaw
  const V = { floor: 26, cam: 0, drawer: 0, filter: false, yaw: 0, plate: false };

  /* ---------- the inventory texture: 64 floors x 8 homes ---------- */
  const inv = new Uint8Array(64 * 8 * 4);
  const invTex = new THREE.DataTexture(inv, 64, 8, THREE.RGBAFormat); invTex.magFilter = invTex.minFilter = THREE.NearestFilter;
  function paintInv() {
    inv.fill(0);
    for (let n = 0; n < 64; n++) HOMES.forEach((L, k) => {
      const i = (k * 64 + n) * 4, r = opts.inv ? opts.inv(n, L) : [0, 1];
      inv[i] = (r[0] || 0) * 60; inv[i + 1] = r[1] ? 255 : 0; inv[i + 2] = n === V.floor && V.cam > .5 ? 255 : 0; inv[i + 3] = 255;
    });
    invTex.needsUpdate = true; dirty = true;
  }
  const sec = new Uint8Array(360 * 4);
  for (let d = 0; d < 360; d++) { const k = Math.max(0, HOMES.indexOf(SECT[d])); sec[d * 4] = k * 40; sec[d * 4 + 3] = 255; }
  const secTex = new THREE.DataTexture(sec, 360, 1, THREE.RGBAFormat); secTex.magFilter = secTex.minFilter = THREE.NearestFilter; secTex.needsUpdate = true;

  /* ---------- lit windows: on the tower's glass, after his own shading ---------- */
  const U = {
    uInv: { value: invTex }, uSect: { value: secTex }, uFront: { value: front }, uCen: { value: new THREE.Vector2(SECT_CEN[0] + model.position.z, SECT_CEN[1] - model.position.x) },
    uY0: { value: BASE_Z + yOff }, uFH: { value: FH }, uOff: { value: OFF }, uT: { value: 0 }, uFilterOn: { value: 0 }
  };
  const PARS = `varying vec3 vPW; uniform sampler2D uInv, uSect; uniform float uFront, uY0, uFH, uOff, uT, uFilterOn; uniform vec2 uCen;
  float pHash(vec2 p){ p = mod(p, 512.0); vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`;
  const POST = `
  {
    vec3 p = vPW; float c = cos(uFront), s = sin(uFront);
    vec2 rl = vec2(p.x * c - p.z * s, p.x * s + p.z * c);          // undo the root's turn
    vec2 pl = vec2(rl.y, -rl.x) - uCen;                             // plan: u along, w across
    float deg = mod(degrees(atan(pl.y, pl.x)) + 360.0, 360.0);
    float k = floor(texture2D(uSect, vec2((deg + .5) / 360.0, .5)).r * 255.0 / 40.0 + .5);
    float fy = (p.y - uY0) / uFH, n = floor(fy) + uOff, v = fract(fy);
    vec4 iv = texture2D(uInv, vec2((n + .5) / 64.0, (k + .5) / 8.0));
    float st = floor(iv.r * 255.0 / 60.0 + .5), match = iv.g, selF = iv.b;
    if (st > .5 && n >= 0.0 && n < 64.0) {
      float room = smoothstep(.10, .30, v) * (1.0 - smoothstep(.70, .90, v));
      float along = deg * length(pl) * .01745;                      // metres along the facade
      float bay = floor(along / 1.45), bu = fract(along / 1.45);
      float mull = smoothstep(.0, .07, bu) * (1.0 - smoothstep(.93, 1.0, bu));   // the mullions stay dark
      float r1 = pHash(vec2(bay, n)), r2 = pHash(vec2(bay + 17.0, n * 1.7));
      float lamp = (.45 + .55 * r1) * (r2 < .14 ? .25 : 1.0);         // a few curtains drawn
      float dimf = mix(1.0, .06, uFilterOn * (1.0 - match));
      vec3 night = gl_FragColor.rgb * .30;
      if (st < 1.5) {          // available: warm rooms behind the glass
        vec3 warm = mix(vec3(1.0, .33, .07), vec3(1.0, .5, .17), r1);
        gl_FragColor.rgb = night + warm * 1.3 * room * mull * lamp * dimf;
      } else if (st < 2.5) {   // sold: dark glass
        gl_FragColor.rgb = gl_FragColor.rgb * .22;
      } else {                 // yours: gold
        gl_FragColor.rgb = night + vec3(1.0, .8, .45) * (5.0 + .6 * sin(uT * 2.2)) * (.35 + .65 * room) * mull;
      }
      gl_FragColor.rgb += vec3(1.0, .62, .25) * selF * .10 * room;
    }
  }`;
  const done = new WeakSet(), glass = [];
  tower.traverse((m) => {
    if (!m.isMesh || !/^web_glass_(navy|lit)$/.test(m.name)) return;
    glass.push(m);
    (Array.isArray(m.material) ? m.material : [m.material]).forEach((mat) => {
      if (done.has(mat)) return; done.add(mat);
      const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => "";
      mat.onBeforeCompile = (sh, r) => {
        if (prev) prev.call(mat, sh, r);
        Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPW;")
          .replace("#include <project_vertex>", "#include <project_vertex>\nvPW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\n" + PARS)
          .replace("#include <opaque_fragment>", "#include <opaque_fragment>\n" + POST);
      };
      mat.customProgramCacheKey = () => key() + "|isa-lit";
      mat.needsUpdate = true;
    });
  });
  // the slab noses read a touch softer at dusk, so the rooms carry the facade
  tower.traverse((m) => { if (m.isMesh && /slab_white/.test(m.name)) (Array.isArray(m.material) ? m.material : [m.material]).forEach((mt) => { if (mt.color) mt.color.multiplyScalar(.72); }); });

  /* ---------- the chosen storey: its own slab edge, traced in gold ---------- */
  const ring = new THREE.Group(); scene.add(ring);
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.15, .45), transparent: true, opacity: 0, toneMapped: false });
  ring.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(SLAB_RING.map((p) => new THREE.Vector3(p[0], 0, p[1])), true, "centripetal"), 600, .5, 8, true), ringMat));
  // each home's own stretch of the edge, lit gold once it is yours
  const arcs = {}, homeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.9, 1.5), toneMapped: false });
  HOMES.forEach((L) => {
    const pts = [];
    SLAB_RING.forEach((p) => { const d = (Math.atan2(p[1] - SECT_CEN[1], p[0] - SECT_CEN[0]) * 180 / Math.PI + 360) % 360; if (SECT[Math.floor(d)] === L) pts.push(new THREE.Vector3(p[0], .3, p[1])); });
    let cut = 0, best = 0; for (let i = 0; i < pts.length; i++) { const dd = pts[i].distanceTo(pts[(i + 1) % pts.length]); if (dd > best) { best = dd; cut = i + 1; } }
    const seq = pts.slice(cut).concat(pts.slice(0, cut));
    if (seq.length > 3) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seq, false, "centripetal"), 200, .75, 8, false), homeMat); m.visible = false; arcs[L] = m; ring.add(m); }
  });

  /* ---------- the drawer: the floor's own slab, with the rendered plan on it ---------- */
  const tex = await new THREE.TextureLoader().loadAsync("assets/floorplate/typical-" + (mobile ? 1500 : 2200) + ".webp");
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const Wm = PLATE.u1 - PLATE.u0, Hm = PLATE.w1 - PLATE.w0;
  const g = new THREE.PlaneGeometry(Wm, Hm); g.rotateX(-Math.PI / 2);
  g.translate((PLATE.u0 + PLATE.u1) / 2, 0, (PLATE.w0 + PLATE.w1) / 2);
  const plateMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, color: new THREE.Color(1.42, 1.38, 1.32) });
  const plate = new THREE.Mesh(g, plateMat); plate.renderOrder = 20;
  const drawer = new THREE.Group(); drawer.add(plate); drawer.visible = false; scene.add(drawer);
  const sc = document.createElement("canvas"); sc.width = sc.height = 128; const sg = sc.getContext("2d");
  const gr = sg.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,.75)"); gr.addColorStop(1, "rgba(0,0,0,0)"); sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(Wm * 1.05, Hm * 1.05).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, opacity: 0, depthWrite: false }));
  shadow.position.set((PLATE.u0 + PLATE.u1) / 2 + 1.5, -2.5, (PLATE.w0 + PLATE.w1) / 2 + 2.5); shadow.renderOrder = 19; drawer.add(shadow);

  /* ---------- camera ---------- */
  function size() {
    const r = host.getBoundingClientRect(); if (!r.width || !r.height) return;
    W = r.width; H = r.height; pipe.setSize(W, H); canvas.style.width = W + "px"; canvas.style.height = H + "px"; camera.aspect = W / H; dirty = true;
  }
  const tmp = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion();
  const ps = new THREE.Vector3(), ss = new THREE.Vector3(), pe = new THREE.Vector3(), se = new THREE.Vector3();
  let right = new THREE.Vector3(1, 0, 0), toCam = new THREE.Vector3(0, 0, 1);

  function frame() {
    const n = V.floor, yF = slabY(n) + yOff, Ht = tw.height;
    const c = ease(V.cam), dr = ease(V.drawer), narrow = W / Math.max(1, H) < .9;
    const lookY = lerp(Ht * .47, lerp(Ht * .47, yF, .55), c);
    const span = lerp(Ht * (narrow ? 1.18 : 1.12), Ht * (mobile || narrow ? .9 : .86), c);
    const fov = camera.fov * Math.PI / 180, d = span / (2 * Math.tan(fov / 2)) + tw.frontRadius;
    const az = (V.yaw - .18 * c) + .04 * Math.sin(V.cam * 3);
    camera.position.set(Math.sin(az) * d, lerp(lookY + Ht * .04, yF + 4, c), Math.cos(az) * d);
    camera.lookAt(0, lookY, 0); camera.near = 2; camera.far = 9000; camera.updateProjectionMatrix();
    // where the tower stands on screen: centre, then left to make room for the floor
    const side = mobile || narrow;
    const sx = side ? .5 : lerp(lerp(.5, .46, c), .31, dr);
    camera.projectionMatrix.elements[8] = 1 - 2 * sx; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    ringMat.opacity = Math.min(.85, c); ring.visible = c > .01;
    // the drawer: from inside the slab to a card facing the visitor beside the tower
    const k = belly((n - OFF) / 49) / PLATE.typBelly;
    const start = new THREE.Matrix4().makeRotationY(front).multiply(new THREE.Matrix4().makeTranslation(model.position.x, model.position.y + slabY(n) + .32, model.position.z))
      .multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(k, 1, k));
    right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
    toCam = new THREE.Vector3().subVectors(camera.position, new THREE.Vector3(0, yF, 0)).setY(0).normalize();
    start.decompose(ps, q0, ss);
    ring.position.copy(ps).y += .05; ring.quaternion.copy(q0); ring.scale.copy(ss).multiply(new THREE.Vector3(1.025, 1, 1.025));   // just proud of the slab nose, so it reads
    drawer.visible = V.plate && dr > .001;
    if (drawer.visible) {
      const tilt = side ? 1.0 : 1.02;
      const nrm = new THREE.Vector3(0, 1, 0).multiplyScalar(Math.cos(tilt)).addScaledVector(toCam, Math.sin(tilt)).normalize();
      const zAx = new THREE.Vector3().crossVectors(right, nrm).normalize();
      const basis = new THREE.Matrix4().makeBasis(right, nrm, zAx);
      const scale = side ? .95 : 1.8;
      const pT = new THREE.Vector3(0, yF - (side ? 30 : 4), 0).addScaledVector(right, side ? 0 : 92).addScaledVector(toCam, side ? 60 : 40);
      const cen = new THREE.Vector3((PLATE.u0 + PLATE.u1) / 2 * scale, 0, (PLATE.w0 + PLATE.w1) / 2 * scale).applyMatrix4(basis);
      const target = new THREE.Matrix4().compose(pT.clone().sub(cen), new THREE.Quaternion().setFromRotationMatrix(basis), new THREE.Vector3(scale, scale, scale));
      target.decompose(pe, q1, se);
      // the slide: first straight out of the facade, then up and round to face the visitor
      const out = Math.min(1, dr * 1.8), turn = Math.max(0, (dr - .25) / .75);
      const pMid = ps.clone().addScaledVector(right, 26 * out).addScaledVector(toCam, 8 * out);
      drawer.position.copy(pMid.lerp(pe, ease(turn)));
      drawer.quaternion.copy(q0).slerp(q1, ease(turn));
      drawer.scale.copy(ss.clone().lerp(se, ease(turn)));
      plateMat.opacity = Math.min(1, dr * 3);
      shadow.material.opacity = .55 * ease(turn);
    }
    HOMES.forEach((L) => { if (arcs[L]) arcs[L].visible = !!(V.mine && V.mine.indexOf(L) > -1); });
    dirty = true;
  }

  /* ---------- where things sit on screen, for the seals ---------- */
  const toScreen = (v) => [(v.x * .5 + .5) * W, (-v.y * .5 + .5) * H];
  function layout() {
    if (!opts.onLayout) return;
    const dr = ease(V.drawer), c = ease(V.cam);
    const out = { cam: c, drawer: dr, homes: null, box: null, ph: null };
    if (V.plate && dr > .7) {
      drawer.updateMatrixWorld(true);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      [[PLATE.u0, PLATE.w0], [PLATE.u1, PLATE.w0], [PLATE.u0, PLATE.w1], [PLATE.u1, PLATE.w1]].forEach((p) => {
        const s = toScreen(tmp.set(p[0], 0, p[1]).applyMatrix4(drawer.matrixWorld).project(camera));
        x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]); y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
      });
      out.box = [x0, y0, x1, y1]; out.homes = {};
      HOMES.forEach((L) => { const t = TAGS[L]; out.homes[L] = toScreen(tmp.set(t[0], .5, t[1]).applyMatrix4(drawer.matrixWorld).project(camera)); });
    }
    if (c > .5) {
      // the storey's edge facing the visitor, a little to the right of the shaft: where a single seal can sit
      const y = slabY(V.floor) + yOff + FH * .5, R = tw.frontRadius * belly((V.floor - OFF) / 49) * .92;
      out.ph = toScreen(tmp.set(0, y, 0).addScaledVector(right, R).addScaledVector(toCam, R * .25).project(camera));
    }
    opts.onLayout(out);
  }

  /* ---------- turning: drag sideways in the overview; left alone, a very slow walk round ---------- */
  let down = null, dragging = false, vel = 0, lastInteract = performance.now();
  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointerdown", (e) => { if (V.cam > .05) return; down = { x: e.clientX, y: e.clientY }; vel = 0; dragging = false; });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!dragging) { if (Math.abs(dx) < 6) { if (Math.abs(dy) > 10) down = null; return; } dragging = true; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} opts.onTurn && opts.onTurn(); }
    const dd = dx * .006; V.yaw += dd; vel = dd; down.x = e.clientX; down.y = e.clientY; lastInteract = performance.now(); dirty = true;
  });
  // a tap on the tower (not a drag): which storey and which home's stretch of glass is under it
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function homeAt(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(glass, false)[0]; if (!hit) return null;
    const p = hit.point, c = Math.cos(front), s = Math.sin(front);
    const rl = [p.x * c - p.z * s, p.x * s + p.z * c], pl = [rl[1] - U.uCen.value.x, -rl[0] - U.uCen.value.y];
    const deg = ((Math.atan2(pl[1], pl[0]) * 180 / Math.PI) + 360) % 360;
    return { floor: Math.floor((p.y - U.uY0.value) / FH) + OFF, home: SECT[Math.floor(deg)] };
  }
  const end = (e) => {
    const tap = down && !dragging && e && e.type === "pointerup" && e.target === canvas;
    down = null; dragging = false; lastInteract = performance.now();
    if (tap && opts.onPick) { const h = homeAt(e.clientX, e.clientY); if (h) opts.onPick(h.floor, h.home); }
  };
  addEventListener("pointerup", end); addEventListener("pointercancel", end);

  /* ---------- drawing: only while on screen ---------- */
  let visible = true;
  if ("IntersectionObserver" in window) new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { rootMargin: "80px" }).observe(host);
  if ("ResizeObserver" in window) new ResizeObserver(size).observe(host); else addEventListener("resize", size);
  size();
  const t0 = performance.now(), STEP = mobile ? 1000 / 31 : 0;
  let drawn = false, hold = false, lastT = 0, lastDraw = 0;
  function render(now) {
    U.uT.value = (now - t0) / 1000; U.uFilterOn.value = V.filter ? 1 : 0;
    world.update(camera, U.uT.value);
    pipe.render(); layout();
    if (!drawn) { drawn = true; opts.onFirstFrame && opts.onFirstFrame(); }
  }
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = lastT ? Math.min(.05, (now - lastT) / 1000) : 0; lastT = now;
    if (hold || !visible || !W) return;
    if (!dragging && V.cam < .02) {
      if (Math.abs(vel) > 1e-4) { V.yaw += vel; vel *= .92; }
      else if (!opts.calm && now - lastInteract > 4000) V.yaw += dt * .035;
    }
    if (STEP && now - lastDraw < STEP) return;   // phones: thirty frames a second is plenty
    lastDraw = now;
    frame(); render(now);
  }
  paintInv(); frame(); pipe.renderer.compile(scene, camera);
  requestAnimationFrame(tick);

  return {
    set(o) {
      const inv0 = o.floor !== undefined && o.floor !== V.floor || o.cam !== undefined && (o.cam > .5) !== (V.cam > .5);
      Object.assign(V, o);
      if (inv0 || o.refresh) paintInv();
      return V;
    },
    refresh() { paintInv(); },
    hold(v) { hold = v; if (v) { frame(); render(performance.now()); } },
    draw() { frame(); render(performance.now()); },
    view: V
  };
}
