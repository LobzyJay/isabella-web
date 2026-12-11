/* ==========================================================================
   ISABELLA — THE WORLD AROUND THE TOWER (v37.12)
   Victoria Island at dusk, live, in the same three.js scene and through the same
   camera as the tower: a dusk sky with lit cloud banks, the Atlantic in front of
   the tower catching the afterglow and the tower's lights, the island behind it
   (instanced blocks with lit windows, street lights along the promenade and the
   grid) and evening haze. Everything is procedural: no extra download.
   Frame: the tower stands at the origin on y = 0; the camera looks at it from +z
   (the water). Units: metres.
   ========================================================================== */
import * as THREE from "three";

const rand = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

// the sun has just set behind the island, a little to the left of the tower as seen from the water
export const SUN = new THREE.Vector3(-0.42, 0.035, -1).normalize();

/* one dusk sky, shared by the dome and the water's reflection */
const SKY_GLSL = /* glsl */ `
uniform vec3 uSun; uniform float uTime;
// hash without sine (Dave Hoskins), kept precise on every GPU: the domain is wrapped first, so large sky
// coordinates near the horizon never run out of float precision (real GPUs showed blocky clouds with the old hash)
float h12(vec2 p){ p = mod(p, 1024.0); vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h12(i), h12(i + vec2(1,0)), f.x), mix(h12(i + vec2(0,1)), h12(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < OCT; i++) { s += a * vn(p); p = p * 2.03 + vec2(17.1, 3.7); a *= .5; } return s; }
vec3 skyCol(vec3 d){
  float h = d.y;
  float sd = max(dot(d, uSun), 0.0);
  // gradient: deep navy overhead, violet-rose, peach at the horizon, brightest toward the set sun
  vec3 zen = vec3(.012, .022, .06), mid = vec3(.06, .065, .15), rose = vec3(.36, .16, .2), hor = vec3(1.15, .5, .22);
  vec3 c = mix(hor, rose, smoothstep(.0, .09, h));
  c = mix(c, mid, smoothstep(.07, .3, h));
  c = mix(c, zen, smoothstep(.25, .85, h));
  float glow = pow(sd, 6.0) * smoothstep(.45, -.02, h);
  c += vec3(1.4, .62, .25) * glow * 1.4 + vec3(2.2, 1.1, .5) * pow(sd, 60.0) * smoothstep(.12, -.01, h);
  // cloud banks: a low streaky band and a broken mid layer, lit gold from below near the sun
  if (h > 0.0) {
    vec2 uv = d.xz / (h + .06);
    float lo = fbm(uv * vec2(.9, 3.2) + vec2(uTime * .004, 0.)) ;
    float mi = fbm(uv * 1.4 + vec2(7.3, 2.1));
    float band = smoothstep(.015, .07, h) * smoothstep(.26, .1, h);
    float cl = smoothstep(.5, .74, lo) * band + smoothstep(.57, .8, mi) * smoothstep(.06, .18, h) * smoothstep(.62, .3, h) * .85;
    vec3 lit = mix(vec3(.2, .11, .15), vec3(1.6, .62, .28), pow(sd, 2.0) * .85 + .15) * (.6 + .9 * smoothstep(.32, .0, h));
    vec3 dark = vec3(.05, .045, .08);
    vec3 cc = mix(dark, lit, .45 + .55 * smoothstep(.4, .9, mi));
    c = mix(c, cc, clamp(cl, 0., 1.) * .92);
  }
  // v38: evening haze along the horizon: the island and the water fade into the sky instead of ending on a line
  // (the same colour as the scene's fog, a touch warmer toward the set sun)
  float hz = 1.0 - smoothstep(-.03, .085, h);
  c = mix(c, vec3(.3, .17, .17) + vec3(.34, .13, .04) * pow(sd, 4.0) * smoothstep(.0, -.03, -h), hz);
  // stars, high up
  if (h > .42) { vec2 g = floor(d.xz / (h + .2) * 260.); float s = step(.9988, h12(g)); c += vec3(.8, .85, 1.) * s * smoothstep(.42, .75, h) * .7; }
  return c;
}`;

function skyDome(oct) {
  const m = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: SUN }, uTime: { value: 0 } },
    defines: { OCT: oct },
    vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w * .99999; }",
    fragmentShader: SKY_GLSL + "\nvarying vec3 vD; void main(){ gl_FragColor = vec4(skyCol(normalize(vD)), 1.0); }",
    side: THREE.BackSide, depthWrite: false, fog: false
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), m);
  s.frustumCulled = false; s.renderOrder = -10; s.name = "world_sky";
  return s;
}

/* the shore: water in front (+z), the island behind; a gentle bay around the tower's site */
function shoreZ(x) { return 135 + 0.00022 * x * x - 60 * Math.exp(-(x * x) / (2 * 260 * 260)); }

function water(oct, towerGlow) {
  const m = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: SUN }, uTime: { value: 0 }, uTower: { value: new THREE.Vector3(0, 0, 0) },
      fogColor: { value: new THREE.Color() }, fogDensity: { value: 0 }, uGlow: { value: towerGlow } },
    defines: { OCT: oct },
    vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: SKY_GLSL + `
      uniform vec3 uTower; uniform vec3 fogColor; uniform float fogDensity; uniform float uGlow;
      varying vec3 vW;
      void main(){
        vec3 V = normalize(vW - cameraPosition);
        // small waves: two scrolled noise fields make the normal
        vec2 q = vW.xz * .045;
        float e = .6;
        float n0 = vn(q + vec2(uTime * .05, 0.)) + .5 * vn(q * 2.7 - vec2(0., uTime * .07));
        float nx = vn(q + vec2(e, 0.) + vec2(uTime * .05, 0.)) + .5 * vn((q + vec2(e, 0.)) * 2.7 - vec2(0., uTime * .07));
        float nz = vn(q + vec2(0., e) + vec2(uTime * .05, 0.)) + .5 * vn((q + vec2(0., e)) * 2.7 - vec2(0., uTime * .07));
        vec3 N = normalize(vec3((n0 - nx) * .55, 1.0, (n0 - nz) * .55));
        vec3 R = reflect(V, N); R.y = abs(R.y);
        float fr = .02 + .98 * pow(1.0 - max(dot(-V, N), 0.0), 5.0);
        vec3 deep = vec3(.004, .012, .022);
        vec3 col = mix(deep, skyCol(R), clamp(fr * 1.15, 0., 1.));
        col += vec3(1.6, .7, .3) * pow(max(dot(R, uSun), 0.0), 220.0) * 2.5;
        // the tower's lights run down the water toward the viewer: a broken warm column under it
        vec2 toT = uTower.xz - cameraPosition.xz, toP = vW.xz - cameraPosition.xz;
        float ang = abs(atan(toP.x * toT.y - toP.y * toT.x, dot(toP, toT)));
        float near = smoothstep(length(toT) + 40., length(toT) - 140., length(toP));
        float streak = exp(-ang * ang * 900.0) * near * (.35 + .65 * smoothstep(.55, .85, vn(vW.xz * vec2(.02, .35) + uTime * .1)));
        col += vec3(1.0, .55, .25) * streak * uGlow;
        float f = 1.0 - exp(-fogDensity * fogDensity * dot(vW - cameraPosition, vW - cameraPosition));
        gl_FragColor = vec4(mix(col, fogColor, f), 1.0);
      }`
  });
  const g = new THREE.PlaneGeometry(14000, 14000, 1, 1); g.rotateX(-Math.PI / 2);
  const w = new THREE.Mesh(g, m); w.position.y = -0.6; w.name = "world_water"; w.renderOrder = -5;
  return w;
}

function land() {
  // the island: a dark plane whose front edge follows the shore
  const sh = new THREE.Shape(), X = 7000, steps = 140;
  sh.moveTo(-X, -X);
  for (let i = 0; i <= steps; i++) { const x = -X + 2 * X * i / steps; sh.lineTo(x, shoreZ(x)); }
  sh.lineTo(X, -X); sh.closePath();
  const g = new THREE.ShapeGeometry(sh, 2); g.rotateX(Math.PI / 2);   // shape y -> world z
  const m = new THREE.MeshStandardMaterial({ color: 0x07080a, roughness: .95, metalness: 0, side: THREE.DoubleSide });
  const l = new THREE.Mesh(g, m); l.position.y = -0.12; l.name = "world_land";
  // a pale promenade along the water
  const pts = [];
  for (let i = 0; i <= 160; i++) { const x = -2600 + 5200 * i / 160; pts.push(new THREE.Vector3(x, 0.05, shoreZ(x) - 4)); }
  const prom = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 3.2, 4, false),
    new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: .8, emissive: 0x3a2412, emissiveIntensity: .35 }));
  prom.scale.y = .08; prom.name = "world_promenade";
  const grp = new THREE.Group(); grp.add(l, prom); return grp;
}

function city(count, seed) {
  const r = rand(seed), boxes = [];
  const SITE = 290, MAXR = 3600;
  for (let tries = 0; boxes.length < count && tries < count * 12; tries++) {
    // denser near the tower, thinning into the haze
    const ang = r() * Math.PI * 2, rr = SITE + Math.pow(r(), 1.7) * (MAXR - SITE);
    const x = Math.cos(ang) * rr, z = Math.sin(ang) * rr;
    if (z > shoreZ(x) - 40) continue;                          // on the island only
    const near = 1 - Math.min(1, (rr - SITE) / 1400);
    const w = 16 + r() * 26, d = 14 + r() * 22;
    // Victoria Island: mid-rises of 3-15 storeys; Isabella stands three to five times their height
    let h = 9 + r() * 24 + near * near * r() * 26;
    if (r() < .04) h += 25 + r() * 35;                           // the odd taller neighbour
    boxes.push([x, z, w, d, h, r() * Math.PI]);
  }
  const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, .5, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x24232a, roughness: .8, metalness: .15, emissive: 0xffffff, emissiveIntensity: 1 });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; varying vec3 vWn; varying float vId;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n vec4 wp4 = modelMatrix * instanceMatrix * vec4(transformed, 1.0); vWp = wp4.xyz; vWn = normalize(mat3(modelMatrix * instanceMatrix) * objectNormal); vId = float(gl_InstanceID);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vWp; varying vec3 vWn; varying float vId;
      float hh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`)
      .replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb *= .55 + 1.1 * hh(vec3(vId, 1.7, 3.1));")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      {
        // windows: 3.4 m floors, 3.2 m bays; a quarter of the rooms lit, warm, some cool; roofs dark
        float side = 1.0 - step(.5, abs(vWn.y));
        // along the wall (roofs have no along: guard the normalise, or some GPUs return NaN and the bloom spreads it)
        vec2 al = vec2(-vWn.z, vWn.x); al = dot(al, al) > 1e-6 ? normalize(al) : vec2(1.0, 0.0);
        vec2 f = vec2(dot(vWp.xz, al) / 2.6, vWp.y / 3.2);
        vec2 c = floor(f), u = fract(f);
        float win = step(.18, u.x) * step(u.x, .82) * step(.22, u.y) * step(u.y, .78);
        float k = hh(vec3(c, vId));
        float on = step(.84, k) * side * win * step(1.0, vWp.y);
        vec3 wc = mix(vec3(1.0, .55, .22), vec3(1.0, .78, .5), hh(vec3(c.yx, vId + 3.)));
        wc = mix(wc, vec3(.55, .7, 1.0), step(.93, hh(vec3(c, vId + 7.))));
        totalEmissiveRadiance = wc * on * (.35 + .75 * hh(vec3(c + 3., vId)));
      }`);
  };
  const im = new THREE.InstancedMesh(geo, mat, boxes.length);
  const o = new THREE.Object3D();
  boxes.forEach((b, i) => { o.position.set(b[0], 0, b[1]); o.rotation.set(0, b[5], 0); o.scale.set(b[2], b[4], b[3]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.name = "world_city"; im.frustumCulled = false;
  return im;
}

function lights(seed) {
  // street lights: the promenade, two avenues into the island, and scattered warm points in the grid
  const r = rand(seed), P = [];
  for (let x = -2600; x <= 2600; x += 16) P.push(x, 4.5, shoreZ(x) - 9);
  for (let z = -3000; z < shoreZ(0) - 60; z += 22) { P.push(-230, 4.5, z); P.push(240, 4.5, z); }
  for (let i = 0; i < 1600; i++) { const x = (r() - .5) * 6000, z = -r() * 3200; if (z < shoreZ(x) - 30 && Math.hypot(x, z) > 170) P.push(x, 3 + r() * 3, z); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,236,200,1)"); gr.addColorStop(.25, "rgba(255,170,80,.75)"); gr.addColorStop(1, "rgba(255,120,40,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const m = new THREE.PointsMaterial({ size: 9, map: new THREE.CanvasTexture(c), color: 0xffb46a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const p = new THREE.Points(g, m); p.name = "world_lights"; p.renderOrder = 2;
  return p;
}

export function buildWorld(scene, { mobile = false } = {}) {
  const oct = mobile ? 4 : 5;
  const grp = new THREE.Group(); grp.name = "world";
  const sky = skyDome(oct), sea = water(oct, 1.0);
  grp.add(sky, sea, land(), city(mobile ? 600 : 1100, 11), lights(5));
  scene.add(grp);
  scene.fog = new THREE.FogExp2(new THREE.Color(.3, .17, .17), .00078);
  sea.material.uniforms.fogColor.value.copy(scene.fog.color); sea.material.uniforms.fogDensity.value = scene.fog.density;
  return {
    group: grp,
    /** keep the sky centred on the eye and inside the far plane */
    update(camera, t = 0) {
      sky.position.copy(camera.position); sky.scale.setScalar(camera.far * .9);
      sky.material.uniforms.uTime.value = t; sea.material.uniforms.uTime.value = t;
    }
  };
}
