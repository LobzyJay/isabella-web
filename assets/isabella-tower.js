/* ==========================================================================
   ISABELLA — THE NEW TOWER, built in code (v37.3)
   Modelled on the official renders (brochure pp. 5, 6, 11–16; assets/renders/05, 03, 07):
     · an oval shaft that tapers and turns about 40° on its way up
     · every storey a white balcony band whose edge swells and recedes, so the bands ripple
     · blue-grey glass behind the bands, lit warm from within at dusk
     · gold ribbons that spiral round the shaft, cross one another, and rise into the crown
     · a crown of terraces under an open helipad disc, held by two gold arms
     · a wide podium of flowing cream bands with a warm patterned frieze, and a plaza
   It returns a THREE.Group whose meshes use the material names the scenes already style
   (Fascia_*, Glass, RailGlass, LED_Amber, Mullion_*, Soffit_*, Interior_*, Lobby_Interior,
   Plaza, Water, Leaf), so assets/tower3d.js and assets/choose3d.js light it as before.
   Units: metres. Ground at y = 0, the helipad deck at ~199 m, the shaft centred on the origin.
   ========================================================================== */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const SPEC = {
  storeys: 55, podium: 8, floorH: 3.55, podiumH: 3.55,
  a: 15.5, b: 11.5,            // the shaft's half-axes at its base (x, z)
  taper: .07,                // narrower by this much at the top
  twist: .72,                // radians turned from base to roof
  band: 2.9,                 // how far the balcony bands reach beyond the glass, at most
  slab: 1.05, rail: 1.0,
  ribbons: 4, segs: 120
};

const TAU = Math.PI * 2;

export function buildIsabella(opts = {}) {
  const S = Object.assign({}, SPEC, opts);
  const PH = S.podium * S.podiumH, TOWER_F = S.storeys - S.podium, TOP = PH + TOWER_F * S.floorH;
  const M = materials();
  const geo = { fascia: [], podiumFascia: [], glass: [], rail: [], gold: [], soffit: [], interior: [], lobby: [], mullion: [], plaza: [], water: [], leaf: [], helipad: [] };

  // ---------- the shaft's plan at height y: an oval, tapered and turned ----------
  const k = (y) => Math.min(1, Math.max(0, (y - PH) / (TOP - PH)));
  const turn = (y) => S.twist * k(y) * k(y) * (3 - 2 * k(y)) * .85 + S.twist * .15 * k(y);
  const SKY = PH + (40 - S.podium) * S.floorH;
  const scale = (y) => 1 - S.taper * Math.pow(k(y), 1.4) - .09 * Math.exp(-Math.pow((y - SKY) / 7, 2)) - (k(y) > .95 ? (k(y) - .95) * 1.4 : 0);
  function core(th, y) {           // the glass line
    const s = scale(y), t = th - turn(y);
    const r = 1 / Math.sqrt(Math.pow(Math.cos(t) / (S.a * s), 2) + Math.pow(Math.sin(t) / (S.b * s), 2));
    return r;
  }
  // the ripple: each storey's band swells on alternate faces, the swell drifting round as the tower climbs
  function bandOut(th, f) {
    const t = th - turn(PH + f * S.floorH);
    // slow swells that travel up the facade: from afar the band edges read as wavy vertical lines
    const w = .5 + .5 * Math.sin(f * TAU / 9 + 2 * t) * (.75 + .25 * Math.cos(3 * t - f * .3));
    return 1.1 + (S.band + .9 - 1.1) * w;
  }
  const P = (r, th, y) => [Math.cos(th) * r, y, Math.sin(th) * r];

  // ---------- glass skin of the shaft ----------
  {
    const rows = TOWER_F * 2 + 1, cols = S.segs, pos = [], idx = [], nrm = [];
    for (let j = 0; j < rows; j++) {
      const y = PH + (j / (rows - 1)) * TOWER_F * S.floorH;
      for (let i = 0; i <= cols; i++) { const th = i / cols * TAU, r = core(th, y) - .35; pos.push(...P(r, th, y)); nrm.push(Math.cos(th), 0, Math.sin(th)); }
    }
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + cols + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3)); g.setIndex(idx);
    geo.glass.push(g);
    // the warm rooms behind the glass
    const gi = g.clone(), p = gi.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), l = Math.hypot(x, z) || 1; p.setXYZ(i, x * (l - 1.6) / l, p.getY(i), z * (l - 1.6) / l); }
    geo.interior.push(gi);
  }

  // ---------- the balcony bands, one per storey ----------
  function bandRing(y, f, out, thick, inset) {
    const cols = S.segs, pos = [], idx = [];
    const ring = (yy, outer) => { for (let i = 0; i <= cols; i++) { const th = i / cols * TAU, r = core(th, yy) - inset + (outer ? out(th, f) : 0); pos.push(...P(r, th, yy)); } };
    ring(y + thick, false); ring(y + thick, true); ring(y, true); ring(y, false);
    const n = cols + 1;
    for (let q = 0; q < 3; q++) for (let i = 0; i < cols; i++) { const a = q * n + i, b = a + n; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  for (let f = 0; f < TOWER_F; f++) {
    const y = PH + f * S.floorH;
    geo.fascia.push(bandRing(y, f, bandOut, S.slab, .5));
    // the glass balustrade on the band's lip
    const cols = S.segs, pos = [], idx = [];
    for (let i = 0; i <= cols; i++) { const th = i / cols * TAU, r = core(th, y) - .5 + bandOut(th, f) - .12; pos.push(...P(r, th, y + S.slab), ...P(r, th, y + S.slab + S.rail)); }
    for (let i = 0; i < cols; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    geo.rail.push(g);
  }
  // the roof slab
  geo.fascia.push(bandRing(TOP, TOWER_F, (th) => 1.4, 1.1, .5));

  // ---------- the sky level (floor 40): a band of greenery in a deeper recess ----------
  {
    const f = 40 - S.podium, y = PH + f * S.floorH;
    for (let i = 0; i < 46; i++) {
      const th = i / 46 * TAU + .07, r = core(th, y) - .5 + bandOut(th, f) - 1.2;
      const s = new THREE.IcosahedronGeometry(.9 + (i % 3) * .25, 0); s.translate(...P(r, th, y + S.slab + .8));
      geo.leaf.push(s);
    }
  }

  // the sky level's gold ring, glowing in the recess
  {
    const f = 40 - S.podium, y = PH + f * S.floorH + S.slab + 1.6, pts = [];
    for (let i = 0; i <= 160; i++) { const th = i / 160 * TAU; pts.push(new THREE.Vector3(...P(core(th, y) + 1.2, th, y))); }
    geo.gold.push(flatRibbon(pts, 1.4, .3));
  }
  // ---------- the gold ribbons ----------
  const ribbonR = (th, y) => { const f = Math.max(0, Math.min(TOWER_F - 1, (y - PH) / S.floorH)); return core(th, y) - .5 + bandOut(th, f) + .55; };
  const ribbons = [];
  for (let r = 0; r < S.ribbons; r++) {
    const th0 = r / S.ribbons * TAU + .3, dir = r % 2 ? -1 : 1, turns = .36 + (r % 2) * .1;
    const pts = [];
    const y0 = PH - 2 + (r % 2) * 5, y1 = TOP - 4;
    for (let i = 0; i <= 260; i++) {
      const t = i / 260, y = y0 + (y1 - y0) * t;
      const th = th0 + dir * turns * TAU * t + turn(y) + .35 * Math.sin(t * Math.PI * 2 + r);
      pts.push(new THREE.Vector3(...P(ribbonR(th, y), th, y)));
    }
    ribbons.push(pts);
    geo.gold.push(flatRibbon(pts, 1.1, .3));
  }

  // ---------- the crown: two terraces, two gold arms, the helipad ----------
  {
    const yT = TOP + 1.1;
    for (let q = 0; q < 2; q++) {
      const yy = yT + q * 4.2, sh = .82 - q * .16;
      const g = new THREE.CylinderGeometry(1, 1, 1.1, 96); g.scale(S.a * sh * (1 - S.taper), 1, S.b * sh * (1 - S.taper)); g.rotateY(-turn(TOP)); g.translate(0, yy + .55, 0);
      geo.fascia.push(g);
      const gl = new THREE.CylinderGeometry(1, 1, 3.1, 96, 1, true); gl.scale(S.a * sh * .92 * (1 - S.taper), 1, S.b * sh * .92 * (1 - S.taper)); gl.rotateY(-turn(TOP)); gl.translate(0, yy + 1.1 + 1.55, 0);
      geo.glass.push(gl); const gi = gl.clone(); gi.scale(.96, 1, .96); geo.interior.push(gi);
      for (let i = 0; i < 14; i++) { const th = i / 14 * TAU, s = new THREE.IcosahedronGeometry(.75, 0); const rr = S.a * sh * (1 - S.taper) * .98; s.translate(Math.cos(th) * rr, yy + 1.6, Math.sin(th) * rr * S.b / S.a); geo.leaf.push(s); }
    }
    const yH = yT + 11.5, R = 10;
    const deck = new THREE.CylinderGeometry(R, R * .94, 1.1, 96); deck.translate(0, yH, 0); geo.helipad.push(deck);
    const rim = new THREE.TorusGeometry(R + .1, .32, 8, 96); rim.rotateX(Math.PI / 2); rim.translate(0, yH + .55, 0); geo.gold.push(rim);
    const stem = new THREE.CylinderGeometry(3.4, 4.6, 6.4, 48); stem.translate(0, yH - 3.6, 0); geo.soffit.push(stem);
    // the two arms: from the shaft's flanks, curving up and in to hold the deck
    [1, -1].forEach((sd) => {
      const th = -turn(TOP) + (sd > 0 ? 0 : Math.PI);
      const base = new THREE.Vector3(...P(core(th, TOP - 24) + 2.6, th, TOP - 24));
      const mid = new THREE.Vector3(...P(core(th, TOP) + 4.2, th, TOP + 3));
      const top = new THREE.Vector3(Math.cos(th) * (R - .6), yH - .2, Math.sin(th) * (R - .6));
      const c = new THREE.CatmullRomCurve3([base, mid, top]);
      geo.gold.push(flatRibbon(c.getPoints(80), 1.6, .45));
    });
  }

  // ---------- the podium: flowing cream bands with a warm frieze between them ----------
  {
    const PA = 36, PB = 27, cols = 140;
    const pr = (th, f) => { const r = 1 / Math.sqrt(Math.pow(Math.cos(th) / PA, 2) + Math.pow(Math.sin(th) / PB, 2)); return r * (1 + .06 * Math.sin(2 * th + 1.2) - f * .006) + 1.6 * Math.sin(5 * th + f * .55); };
    for (let f = 0; f <= S.podium; f++) {
      const y = f * S.podiumH, pos = [], idx = [];
      const ring = (yy, d) => { for (let i = 0; i <= cols; i++) { const th = i / cols * TAU, r = pr(th, f) + d; pos.push(...P(r, th, yy)); } };
      const th_ = f === S.podium ? 1.2 : .85;
      ring(y + th_, -2); ring(y + th_, 0); ring(y, 0); ring(y, -2);
      const n = cols + 1;
      for (let q = 0; q < 3; q++) for (let i = 0; i < cols; i++) { const a = q * n + i, b = a + n; idx.push(a, a + 1, b, a + 1, b + 1, b); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      geo.podiumFascia.push(g);
      if (f < S.podium) {   // the frieze between the bands: warm, patterned, lit
        const fp = [], fi = [];
        for (let i = 0; i <= cols; i++) { const th = i / cols * TAU, r0 = pr(th, f) - 1.4, r1 = pr(th, f + 1) - 1.4; fp.push(...P(r0, th, y + th_), ...P(r1, th, y + S.podiumH)); }
        for (let i = 0; i < cols; i++) { const a = i * 2; fi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
        const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3)); fg.setIndex(fi); fg.computeVertexNormals();
        const uv = []; for (let i = 0; i <= cols; i++) { const u = i / cols * 46; uv.push(u, 0, u, 1); } fg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
        (f === 0 ? geo.lobby : geo.lobbyFrieze || (geo.lobbyFrieze = [])).push(fg);
      }
    }
    // the podium roof: a garden deck with the pool
    const deck = new THREE.CylinderGeometry(1, 1, .6, 140); deck.scale(PA - 2, 1, PB - 2); deck.translate(0, PH + 1.0, 0); geo.plaza.push(deck);
    const pool = new THREE.CylinderGeometry(1, 1, .2, 64); pool.scale(10, 1, 4.2); pool.rotateY(.5); pool.translate(15, PH + 1.35, 12); geo.water.push(pool);
    for (let i = 0; i < 34; i++) { const th = i / 34 * TAU, r = 1 / Math.sqrt(Math.pow(Math.cos(th) / (PA - 5), 2) + Math.pow(Math.sin(th) / (PB - 5), 2)); const s = new THREE.IcosahedronGeometry(1.1 + (i % 4) * .3, 0); s.translate(Math.cos(th) * r, PH + 2.2, Math.sin(th) * r); geo.leaf.push(s); }
    // the plaza
    const pl = new THREE.CylinderGeometry(1, 1, .4, 120); pl.scale(70, 1, 60); pl.translate(0, -.2, 0); geo.plaza.push(pl);
  }

  // ---------- assemble ----------
  const group = new THREE.Group(); group.name = "Isabella";
  const add = (list, mat, name) => { if (!list || !list.length) return; const g = mergeGeometries(list.map((x) => x.index ? x.toNonIndexed() : x).map(strip), false); if (!g) return; g.computeBoundingBox(); const m = new THREE.Mesh(g, mat); m.name = name; group.add(m); };
  add(geo.plaza, M.plaza, "Plaza"); add(geo.water, M.water, "Water");
  add(geo.podiumFascia, M.fasciaPodium, "Fascia_Podium"); add(geo.lobby, M.lobby, "Lobby_Interior"); add(geo.lobbyFrieze, M.frieze, "Interior_Frieze");
  add(geo.interior, M.interior, "Interior_Wall"); add(geo.fascia, M.fascia, "Fascia_Pearl"); add(geo.soffit, M.soffit, "Soffit_Amber");
  add(geo.helipad, M.helipad, "Mullion_Helipad"); add(geo.gold, M.gold, "LED_Amber"); add(geo.leaf, M.leaf, "Leaf");
  add(geo.glass, M.glass, "Glass"); add(geo.rail, M.rail, "RailGlass");
  group.userData = { top: TOP, storeys: S.storeys, floorH: S.floorH, podiumH: S.podiumH, ribbons };
  return group;
}

function strip(g) { const keep = ["position", "normal", "uv"]; Object.keys(g.attributes).forEach((n) => { if (!keep.includes(n)) g.deleteAttribute(n); }); if (!g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.uv) { const n = g.attributes.position.count; g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); } return g; }

// a flat gold band along a path, lying on the facade (its face looks outward)
function flatRibbon(pts, width, thick) {
  const pos = [], idx = [], up = new THREE.Vector3(), t = new THREE.Vector3(), out = new THREE.Vector3(), side = new THREE.Vector3();
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    t.subVectors(b, a).normalize(); out.set(p.x, 0, p.z).normalize(); side.crossVectors(t, out).normalize();
    const h = width / 2;
    for (const [s, o] of [[h, 0], [-h, 0], [-h, -thick], [h, -thick]]) pos.push(p.x + side.x * s + out.x * o, p.y + side.y * s + out.y * o, p.z + side.z * s + out.z * o);
  }
  for (let i = 0; i < pts.length - 1; i++) for (let q = 0; q < 4; q++) { const a = i * 4 + q, b = i * 4 + (q + 1) % 4, c = a + 4, d = b + 4; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

function materials() {
  const phys = (o) => new THREE.MeshPhysicalMaterial(o);
  const m = {
    fascia: phys({ name: "Fascia_Pearl", color: "#f6f1e8", roughness: .32, metalness: .02, clearcoat: .6, emissive: "#fff1dc", emissiveIntensity: .1 }),
    fasciaPodium: phys({ name: "Fascia_Podium", color: "#f2ead9", roughness: .36, metalness: .02, clearcoat: .5, emissive: "#fff1dc", emissiveIntensity: .1 }),
    glass: phys({ name: "Glass", color: "#3f5468", roughness: .04, metalness: .15, transparent: true, opacity: .88, depthWrite: false }),
    rail: phys({ name: "RailGlass", color: "#dfe6ea", roughness: .05, transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide }),
    gold: phys({ name: "LED_Amber", color: "#d9a24a", roughness: .24, metalness: .92, emissive: "#ffb54a", emissiveIntensity: .55, clearcoat: .4 }),
    interior: new THREE.MeshStandardMaterial({ name: "Interior_Wall", color: "#3a2a20", roughness: .9, emissive: "#ffcf8a", emissiveIntensity: .75 }),
    lobby: new THREE.MeshStandardMaterial({ name: "Lobby_Interior", color: "#4a3424", roughness: .8, emissive: "#ffd29a", emissiveIntensity: 2.2 }),
    frieze: new THREE.MeshStandardMaterial({ name: "Interior_Frieze", color: "#6a4a2c", roughness: .55, metalness: .4, emissive: "#ffc27a", emissiveIntensity: 1.0, map: friezeTex(), emissiveMap: friezeTex() }),
    soffit: new THREE.MeshStandardMaterial({ name: "Soffit_Amber", color: "#efe3cf", roughness: .5, emissive: "#ffd9a0", emissiveIntensity: .35 }),
    helipad: new THREE.MeshStandardMaterial({ name: "Mullion_Helipad", color: "#8a847c", roughness: .7, metalness: .2, map: helipadTex() }),
    plaza: new THREE.MeshStandardMaterial({ name: "Plaza", color: "#bfb4a3", roughness: .9 }),
    water: new THREE.MeshStandardMaterial({ name: "Water", color: "#2aa7b8", roughness: .08, metalness: .2, emissive: "#0b6f80", emissiveIntensity: .5 }),
    leaf: new THREE.MeshStandardMaterial({ name: "Leaf", color: "#3e6b3a", roughness: .8, flatShading: true })
  };
  m.gold.side = THREE.DoubleSide;
  return m;
}
// the podium frieze: arches and diamonds in warm light (after the brochure's mask-relief podium)
function friezeTex() {
  if (friezeTex.t) return friezeTex.t;
  const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d");
  g.fillStyle = "#2a1a10"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#ffd59a"; g.lineWidth = 5; g.beginPath(); g.ellipse(64, 70, 30, 40, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#e9b76a"; g.beginPath(); g.ellipse(64, 64, 13, 19, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffcf86"; [[10, 20], [118, 20], [10, 108], [118, 108]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 8, y); g.lineTo(x, y + 8); g.lineTo(x - 8, y); g.fill(); });
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; friezeTex.t = t; return t;
}
function helipadTex() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#2b2a2c"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#f2e6cf"; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 90, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#f2e6cf"; g.font = "bold 110px Georgia"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("H", 128, 134);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
