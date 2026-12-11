import * as e from "three";
import { AlwaysDepth as t, BackSide as n, BasicDepthPacking as r, BufferAttribute as i, BufferGeometry as a, Color as o, DepthStencilFormat as s, DepthTexture as c, DoubleSide as l, EventDispatcher as u, FloatType as d, FrontSide as f, LinearFilter as p, LinearMipmapLinearFilter as m, LinearSRGBColorSpace as h, Material as g, Mesh as _, NearestFilter as v, NoBlending as y, NoColorSpace as b, OrthographicCamera as x, PerspectiveCamera as S, REVISION as C, SRGBColorSpace as w, Scene as T, ShaderMaterial as E, Texture as D, Uniform as O, UnsignedByteType as k, UnsignedInt248Type as A, Vector2 as j, Vector4 as ee, WebGLRenderTarget as M } from "three";
import { GLTFLoader as te } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader as ne } from "three/addons/loaders/DRACOLoader.js";
// src/materials.ts
var re = "./assets/3d/", ie = re + "hdri/kiara_9_dusk/kiara_9_dusk_1k.hdr";
function N(t, n, r, i = !1) {
	let a = t.load(re + n);
	return a.wrapS = a.wrapT = e.RepeatWrapping, a.repeat.set(r, r), a.anisotropy = 8, i && (a.colorSpace = e.SRGBColorSpace), a;
}
function ae() {
	let t = document.createElement("canvas");
	t.width = t.height = 256;
	let n = t.getContext("2d");
	n.fillStyle = "#000", n.fillRect(0, 0, 256, 256);
	let r = n.createRadialGradient(128, 128, 6, 128, 128, 110);
	r.addColorStop(0, "#fff"), r.addColorStop(.5, "#d8955a"), r.addColorStop(.9, "#4a2a12"), r.addColorStop(1, "#000"), n.fillStyle = r, n.beginPath(), n.arc(128, 128, 110, 0, Math.PI * 2), n.fill(), n.strokeStyle = "#000";
	for (let [e, t] of [
		[88, 6],
		[62, 4],
		[36, 4]
	]) n.lineWidth = t, n.beginPath(), n.arc(128, 128, e, 0, Math.PI * 2), n.stroke();
	for (let e = 0; e < 12; e++) {
		let t = e * Math.PI / 6;
		n.lineWidth = 3, n.beginPath(), n.moveTo(128 + Math.cos(t) * 36, 128 + Math.sin(t) * 36), n.lineTo(128 + Math.cos(t) * 88, 128 + Math.sin(t) * 88), n.stroke();
	}
	let i = new e.CanvasTexture(t);
	return i.wrapS = i.wrapT = e.RepeatWrapping, i.colorSpace = e.SRGBColorSpace, i;
}
var oe = { value: 0 }, P = { value: 1 }, se = "\n  uniform float uNight;\n  vec3 rooms(float minLevel) {\n    vec3 N = normalize(vWNrm);\n    vec3 V = normalize(cameraPosition - vWPos);\n    vec3 T = normalize(vec3(-vWPos.z, 0.0, vWPos.x) + 1e-4);\n    vec3 vt = vec3(dot(V, T), V.y, dot(V, N));\n    const float K = 6.0, H = 3.5, D = 4.5;\n    float W = max(length(vWPos.xz) / K, 1.5);\n    float ang = atan(vWPos.z, vWPos.x);\n    vec2 g = vec2(ang * K, vWPos.y / H);\n    vec2 cell = floor(g), f = fract(g);\n    vec3 ro = vec3(f.x * W, f.y * H, 0.0);\n    vec3 rd = normalize(vec3(-vt.x, -vt.y, max(vt.z, 0.08)));\n    rd.xy += sign(rd.xy + 1e-6) * 1e-4;\n    float tx = ((rd.x > 0.0 ? W : 0.0) - ro.x) / rd.x;\n    float ty = ((rd.y > 0.0 ? H : 0.0) - ro.y) / rd.y;\n    float tz = D / rd.z;\n    float t = min(min(tx, ty), tz);\n    vec3 q = (ro + rd * t) / vec3(W, H, D);\n    float r = h21(cell + 17.0), r2 = h21(cell + 5.3), r3 = h21(cell + 9.7);\n    float offCut = mix(0.93, 0.2, uNight);                      // dusk (f2): ~7 % lit, the shaft reads as navy glass; f7 night: ~80 % lit\n    float level = max(minLevel, r < offCut ? 0.0 : (r < 0.75 ? 0.16 + 0.12 * r2 : 0.8 + 0.5 * r3));\n    level *= mix(0.45, 1.0, uNight);\n    vec3 warm = mix(vec3(1.0, 0.42, 0.12), vec3(1.0, 0.8, 0.55), r2 * r2);\n    float shade;\n    if (t == ty && rd.y > 0.0) shade = 0.5 + 1.6 * exp(-4.0 * length(q.xz - vec2(0.5, 0.55)));   // ceiling + lamp\n    else if (t == ty) shade = 0.22 + 0.2 * q.z;                                                // floor\n    else if (t == tx) shade = 0.35 + 0.35 * q.y * (1.0 - 0.4 * q.z);                           // side walls\n    else {                                                                                     // back wall\n      shade = 0.45 + 0.35 * q.y;\n      float sofa = step(q.y, 0.22 + 0.1 * r3) * step(0.15 + 0.3 * r2, q.x) * step(q.x, 0.55 + 0.35 * r2);\n      float lampPost = step(abs(q.x - (0.1 + 0.8 * r3)), 0.03) * step(q.y, 0.55);\n      shade *= 1.0 - 0.8 * max(sofa, lampPost);\n    }\n    shade *= mix(1.0, 0.65, q.z);\n    vec3 col = warm * shade;\n    float cw = r3 * 0.5;                                                  // curtains drawn from the sides\n    float curtain = max(step(f.x, cw), step(1.0 - cw * 0.5, f.x));\n    col = mix(col, warm * (0.45 + 0.1 * sin(f.x * 90.0)) * (0.6 + 0.4 * f.y), curtain * 0.85);\n    col *= smoothstep(0.0, 0.03, f.x) * smoothstep(1.0, 0.97, f.x);      // mullion at the party wall\n    return col * level;\n  }\n";
function F(e, t, n = {}, r = "") {
	e.onBeforeCompile = (e) => {
		Object.assign(e.uniforms, n), e.vertexShader = e.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWNrm;\nvarying vec2 vUv0;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n        vec4 wp4 = vec4(transformed, 1.0); vec3 wn = objectNormal;\n        #ifdef USE_INSTANCING\n          wp4 = instanceMatrix * wp4; wn = mat3(instanceMatrix) * wn;\n        #endif\n        vWPos = (modelMatrix * wp4).xyz; vWNrm = normalize(mat3(modelMatrix) * wn); vUv0 = uv;"), e.fragmentShader = e.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWNrm;\nvarying vec2 vUv0;\nuniform float uTime;\nfloat h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }").replace("void main() {", r + "\nvoid main() {").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n" + t);
	}, e.customProgramCacheKey = () => e.name + "_fx";
}
function ce(e, t, n = 1e4) {
	let r = e.onBeforeCompile;
	e.onBeforeCompile = (i, a) => {
		r.call(e, i, a), i.fragmentShader = i.fragmentShader.replace("vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;", `vec3 totalSpecular = min(reflectedLight.directSpecular * ${t.toFixed(3)} + reflectedLight.indirectSpecular, vec3(${n.toFixed(2)}));`).replace("( clearcoatSpecularDirect + clearcoatSpecularIndirect )", `min( clearcoatSpecularDirect * ${t.toFixed(3)} + clearcoatSpecularIndirect, vec3(${n.toFixed(2)}) )`);
	};
}
function le() {
	let t = new e.TextureLoader(), n = new e.MeshPhysicalMaterial({
		color: "#b9aa90",
		roughness: .72,
		emissive: "#ffb36a",
		emissiveIntensity: 1,
		metalness: 0,
		envMapIntensity: .7,
		roughnessMap: N(t, "textures/white_plaster/white_plaster_02_rough_512.jpg", .5),
		normalMap: N(t, "textures/white_plaster/white_plaster_02_nor_gl_512.jpg", .5),
		normalScale: new e.Vector2(.15, .15)
	}), r = new e.MeshPhysicalMaterial({
		color: "#0a1a3e",
		roughness: .04,
		metalness: .1,
		ior: 1.75,
		specularIntensity: 1,
		specularColor: new e.Color("#8197d8"),
		envMapIntensity: 1.5,
		clearcoat: .5,
		clearcoatRoughness: .03,
		emissive: "#ffffff",
		emissiveIntensity: 1
	}), i = new e.MeshStandardMaterial({
		color: "#1a120a",
		roughness: .2,
		emissive: "#ffffff",
		emissiveIntensity: 1
	}), a = new e.MeshPhysicalMaterial({
		color: "#d08e58",
		metalness: 1,
		roughness: .28,
		roughnessMap: N(t, "textures/brushed_bronze/Metal009_Roughness_512.jpg", 2),
		normalMap: N(t, "textures/brushed_bronze/Metal009_NormalGL_512.jpg", 2),
		normalScale: new e.Vector2(.35, .35),
		anisotropy: 0,
		anisotropyRotation: 0,
		envMapIntensity: 1.25
	}), o = ae();
	o.repeat.set(1, 1);
	let s = new e.MeshStandardMaterial({
		color: "#8a5a34",
		metalness: .7,
		roughness: .45,
		emissive: "#ffa050",
		emissiveMap: o,
		emissiveIntensity: .9
	});
	F(s, "{\n    float slat = smoothstep(0.35, 0.5, abs(fract(vUv0.x * 16.0) - 0.5) * 2.0);\n    totalEmissiveRadiance = totalEmissiveRadiance * 0.6 + vec3(1.0, 0.55, 0.2) * slat * 0.35;\n  }");
	let c = new e.MeshPhysicalMaterial({
		color: "#120d08",
		roughness: .08,
		clearcoat: 1,
		emissive: "#ffa452",
		emissiveIntensity: 2
	}), l = new e.MeshStandardMaterial({
		color: "#140c06",
		roughness: .3,
		emissive: "#ffa24e",
		emissiveIntensity: 2.2
	}), u = new e.MeshBasicMaterial({ color: new e.Color("#ffb870").multiplyScalar(5) }), d = new e.MeshPhysicalMaterial({
		color: "#036a74",
		roughness: .04,
		metalness: 0,
		specularIntensity: .35,
		envMapIntensity: .35,
		normalMap: N(t, "textures/water_normal/waternormals.jpg", 3),
		normalScale: new e.Vector2(.25, .25),
		emissive: "#0aa6b4",
		emissiveIntensity: .75
	}), f = new e.MeshStandardMaterial({
		color: "#2a2420",
		metalness: .6,
		roughness: .5
	}), p = [
		"#1d2e17",
		"#25391b",
		"#2e4420",
		"#3a4f22",
		"#475a26",
		"#56642a",
		"#6a6e2e"
	].map((t, n) => new e.MeshStandardMaterial({
		color: t,
		roughness: .8,
		emissive: "#ffb050",
		emissiveIntensity: .02 + n * .01
	})), m = new e.MeshStandardMaterial({
		color: "#2b3d1c",
		roughness: .8,
		emissive: "#ffa040",
		emissiveIntensity: .04
	}), h = new e.MeshStandardMaterial({
		color: "#6b5440",
		roughness: .85,
		emissive: "#ff9a40",
		emissiveIntensity: .08
	}), g = new e.MeshBasicMaterial({ color: new e.Color("#ffb060").multiplyScalar(4) }), _ = new e.MeshStandardMaterial({
		color: "#4e4034",
		roughness: .75,
		emissive: "#ffa860",
		emissiveIntensity: 1
	});
	F(_, "{\n    vec2 p = vWPos.xz;\n    vec2 cell = floor(p / 9.0), f = fract(p / 9.0) - 0.5;\n    float bed = 0.0;   // planters are real geometry now (roof_planters)\n    float rr = length(f) * 9.0;\n    float inBed = bed * (1.0 - smoothstep(2.6, 2.8, rr));\n    float lip = bed * (1.0 - smoothstep(0.0, 0.18, abs(rr - 2.85)));\n    vec2 tile = abs(fract(p / 1.2) - 0.5);\n    float joint = smoothstep(0.47, 0.5, max(tile.x, tile.y));\n    diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - 0.25 * joint), vec3(0.06, 0.1, 0.04), inBed);\n    totalEmissiveRadiance *= 0.05 * (1.0 - inBed) + lip * 2.5 + inBed * 0.03;\n  }");
	let v = new e.MeshStandardMaterial({
		color: "#e0cdb0",
		roughness: .7,
		emissive: "#ffa860",
		emissiveIntensity: .45
	}), y = new e.MeshStandardMaterial({
		color: "#16171a",
		roughness: .75
	}), b = new e.MeshStandardMaterial({
		color: "#3a322b",
		roughness: .85,
		emissive: "#ff9a50",
		emissiveIntensity: .03
	}), x = new e.MeshStandardMaterial({
		color: "#2a2724",
		roughness: .6,
		metalness: .2,
		emissive: "#ffb060",
		emissiveIntensity: 1
	}), S = {
		uCenter: { value: new e.Vector3() },
		uRadius: { value: 10 }
	};
	x.userData.heli = S, F(x, "{\n    vec2 d = vWPos.xz - uCenter.xz;\n    float rr = length(d) / uRadius, a = atan(d.y, d.x);\n    float top = smoothstep(0.6, 0.9, normalize(vWNrm).y);\n    float dots = 0.0;   // edge LEDs are real geometry now (edge_light)\n    float ring = (1.0 - smoothstep(0.0, 0.015, abs(rr - 0.55))) * 0.8;\n    float side = (1.0 - top) * (0.15 + 0.6 * step(0.5, fract(vWPos.y * 2.0)));\n    totalEmissiveRadiance *= top * (dots + ring) + side * 0.3;\n  }", S, "uniform vec3 uCenter; uniform float uRadius;");
	let C = new e.MeshStandardMaterial({
		color: "#9a5f32",
		metalness: .85,
		roughness: .35,
		envMapIntensity: .6,
		emissive: "#ff8a3a",
		emissiveIntensity: .55
	}), w = new e.MeshBasicMaterial({ color: new e.Color("#ffc080").multiplyScalar(6) }), T = new e.MeshPhysicalMaterial({
		color: "#2a3d5c",
		roughness: .05,
		metalness: 0,
		transparent: !0,
		opacity: .12,
		envMapIntensity: .8,
		depthWrite: !1
	}), E = new e.MeshStandardMaterial({
		color: "#1d1f24",
		metalness: .8,
		roughness: .35
	}), D = new e.MeshStandardMaterial({
		color: "#d9c7a8",
		roughness: .8,
		emissive: "#ffb066",
		emissiveIntensity: 1
	});
	F(D, "{\n    float ang = atan(vWPos.z, vWPos.x);\n    vec2 cell = floor(vec2(ang * 6.0, vWPos.y / 3.5));\n    float r = h21(cell + 17.0);\n    float offCut = mix(0.93, 0.2, uNight);   // keep in step with ROOMS\n    totalEmissiveRadiance *= step(offCut, r) * mix(0.35, 1.4, step(0.7, r)) * mix(0.45, 1.0, uNight);\n  }", { uNight: P }, "uniform float uNight;");
	let O = new e.MeshStandardMaterial({
		color: "#d8c9b0",
		roughness: .6,
		emissive: "#ffb060",
		emissiveIntensity: 1
	});
	F(O, "{\n    float ny = normalize(vWNrm).y;\n    float top = smoothstep(0.6, 0.9, ny);\n    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.09, 0.03), top);\n    totalEmissiveRadiance *= (1.0 - top) * 0.08 + smoothstep(-0.3, -0.8, ny) * 0.8;\n  }");
	let k = new e.MeshStandardMaterial({
		color: "#141a12",
		roughness: .95
	}), A = n.clone();
	A.emissiveIntensity = .02, F(n, "{\n    // Modeller's slab UVs: U = metres along the edge, V = 0..1 across the nose profile\n    // (0.375-0.5 drip-groove underside, 0.5-0.625 outer nose). f7: a thin warm LED line tucked\n    // under the nose lip, faint amber spill on the soffit; no glow on top or on the nose face.\n    float v = vUv0.y;\n    float line = 1.0 - smoothstep(0.0, 0.025, abs(v - 0.47));\n    float soffit = step(0.0, v) * (1.0 - step(0.375, v)) * smoothstep(-0.4, -0.9, normalize(vWNrm).y);\n    // f7 from above: balcony decks read as shadowed warm stone between bright noses (f7 white-slab\n    // fraction 13 %); f2 from below: soffits read dark, so the glass carries the face (f2 glass 57 %).\n    float ny = normalize(vWNrm).y;\n    float top = smoothstep(0.6, 0.9, ny);\n    float under = smoothstep(-0.5, -0.9, ny);\n    diffuseColor.rgb *= mix(1.0, 0.34, top) * mix(vec3(1.0), vec3(1.0, 0.88, 0.74), top);\n    diffuseColor.rgb *= mix(1.0, 0.42, under);\n    totalEmissiveRadiance *= line * 1.6 + soffit * 0.1;\n  }"), F(r, "totalEmissiveRadiance = rooms(0.0) * mix(0.9, 2.4, uNight);", { uNight: P }, se), F(i, "totalEmissiveRadiance = rooms(0.55) * 1.8;", { uNight: P }, se), ce(r, .06, .6), ce(a, .4, 1.5), F(d, "{\n    vec2 p = vWPos.xz * 0.9;\n    float c = 0.0;\n    for (int i = 0; i < 3; i++) {\n      float fi = float(i);\n      p += vec2(sin(p.y * 1.3 + uTime * 0.7 + fi), cos(p.x * 1.1 - uTime * 0.6 + fi * 1.7)) * 0.45;\n      c += pow(1.0 - abs(sin(p.x + p.y * 0.5 + uTime * 0.3)), 6.0);\n    }\n    totalEmissiveRadiance *= 0.55 + c * 0.9;   // f7: darker water between caustics\n  }", { uTime: oe });
	let j = {
		lobby_band_lit: l,
		terrace_downlight: u,
		slab_white_plain: A,
		medallion: C,
		edge_light: w,
		glass_balustrade: T,
		mullion: E,
		interior: D,
		roof_planters: O,
		terrace_glass_lit: i,
		planting: m,
		palm_trunk: h,
		deck_light: g,
		roof_deck: _,
		terrace_soffit: v,
		asphalt: y,
		pavement: b,
		helipad: x,
		slab_white: n,
		glass_navy: r,
		glass_lit: i,
		bronze: a,
		podium_screen: s,
		lobby_glass: c,
		pool: d,
		ground: k,
		dark_fin: f,
		green_0: p[0],
		green_1: p[1],
		green_2: p[2],
		green_3: p[3],
		green_4: p[4],
		green_5: p[5],
		green_6: p[6]
	};
	for (let [e, t] of Object.entries(j)) t.name = e;
	return j;
}
var ue = {
	helipad_disc: "helipad",
	roof_deck_planting: "roof_deck",
	podium_deck_light: "roof_deck",
	roof_pavilion_roof: "roof_deck"
};
function de(t, n = le()) {
	return t.traverse((t) => {
		let r = t;
		if (!r.isMesh) return;
		let i = r.geometry;
		if (!i.attributes.uv) {
			let t = i.attributes.position, n = new Float32Array(t.count * 2);
			for (let e = 0; e < t.count; e++) n[e * 2] = (t.getX(e) + t.getZ(e)) * .25, n[e * 2 + 1] = t.getY(e) * .25;
			i.setAttribute("uv", new e.BufferAttribute(n, 2));
		}
		let a = ue[r.name.replace(/_\d+$/, "")] ?? ue[r.name];
		if (a && n[a]) {
			let e = n[a], t = e.userData.heli;
			if (t) {
				i.computeBoundingBox(), r.updateWorldMatrix(!0, !1);
				let e = i.boundingBox.clone().applyMatrix4(r.matrixWorld);
				e.getCenter(t.uCenter.value), t.uRadius.value = Math.max(e.max.x - e.min.x, e.max.z - e.min.z) / 2;
			}
			r.material = e;
			return;
		}
		let o = /^slab_\d+/.test(r.name), s = (e) => n[e.name.replace(/\.\d+$/, "")] ?? e, c = (e) => {
			let t = s(e);
			return t.name === "slab_white" && !o ? n.slab_white_plain : t;
		}, l = (e) => {
			let t = c(e), n = e.aoMap;
			if (!n || t === e || !("aoMap" in t)) return t;
			let r = t.clone();
			return r.name = t.name, r.onBeforeCompile = t.onBeforeCompile, r.customProgramCacheKey = t.customProgramCacheKey, r.aoMap = n, r.aoMapIntensity = fe.intensity, r;
		};
		r.material = Array.isArray(r.material) ? r.material.map(l) : l(r.material);
	}), n;
}
var fe = { intensity: 1 }, I = {
	desktop: "./assets/3d/web/tower_desktop.glb",
	mobile: "./assets/3d/web/tower_mobile.glb",
	fallback: {
		desktop: "",
		mobile: ""
	},
	frontAz: 230,
	night: 0,
	env: {
		intensity: .4,
		rotation: 2.2
	},
	key: {
		color: "#ffa860",
		intensity: 2.4,
		dir: [
			-20,
			6,
			14
		]
	},
	rim: {
		color: "#7f9cff",
		intensity: .6,
		dir: [
			15,
			20,
			-20
		]
	},
	exposure: .92
}, pe = {}, me = (e) => e.byteLength > 12 && new Uint32Array(e, 0, 1)[0] === 0x46546c67;
async function he(e) {
	let t = await fetch(e);
	if (!t.ok) throw Error(e + " " + t.status);
	let n = await t.arrayBuffer();
	if (!me(n)) throw Error(e + " is not a glTF binary");
	return n;
}
function ge(e) {
	let t = e ? I.mobile : I.desktop, n = e ? I.fallback.mobile : I.fallback.desktop;
	return pe[t] ??= he(t).catch((e) => {
		if (!n) throw e;
		return he(n);
	});
}
function _e(e) {
	ge(e).catch(() => {}), xe(ie.replace(/\.hdr$/, ".rgbe.png")).catch(() => {});
}
async function ve(t) {
	let n = new ne().setDecoderPath("./assets/vendor/three/draco/"), r = (await new te().setDRACOLoader(n).parseAsync(await ge(t), "")).scene;
	r.updateMatrixWorld(!0);
	let i = r.getObjectByName("slab_00") ?? r, a = new e.Box3().setFromObject(i).getCenter(new e.Vector3()), o = new e.Box3().setFromObject(r);
	r.position.set(-a.x, -o.min.y, -a.z);
	let s = new e.Group();
	s.name = "isabella", s.rotation.y = -I.frontAz * Math.PI / 180, s.add(r), s.updateMatrixWorld(!0), de(s, le()), P.value = I.night;
	let c = new e.Box3().setFromObject(s), l = new e.Box3();
	for (let t of [
		"slab_00",
		"web_bronze",
		"web_glass_navy"
	]) {
		let n = s.getObjectByName(t);
		n && l.union(new e.Box3().setFromObject(n));
	}
	let u = new e.Box3();
	return s.traverse((t) => {
		/^web_(asphalt|pavement)/.test(t.name) && u.union(new e.Box3().setFromObject(t));
	}), {
		root: s,
		height: c.max.y,
		floorBase: i === r ? 0 : new e.Box3().setFromObject(s.getObjectByName("slab_00")).min.y,
		frontRadius: l.isEmpty() ? 30 : l.max.z,
		groundHalf: u.isEmpty() ? new e.Vector2(80, 80) : new e.Vector2(Math.max(-u.min.x, u.max.x), Math.max(-u.min.z, u.max.z))
	};
}
function ye(t, n) {
	let r = -I.frontAz * Math.PI / 180, i = (t) => new e.Vector3(t[0], t[1], t[2]).applyAxisAngle(new e.Vector3(0, 1, 0), r).multiplyScalar(20), a = new e.DirectionalLight(I.key.color, I.key.intensity);
	a.position.copy(i(I.key.dir));
	let o = new e.DirectionalLight(I.rim.color, I.rim.intensity);
	return o.position.copy(i(I.rim.dir)), t.add(a, o), xe(ie.replace(/\.hdr$/, ".rgbe.png")).then((i) => {
		i.mapping = e.EquirectangularReflectionMapping, t.environment = i, t.environmentIntensity = I.env.intensity, t.environmentRotation.y = I.env.rotation + r, n?.();
	}), {
		key: a,
		rim: o
	};
}
var be = {};
function xe(t) {
	return be[t] ??= new Promise((n, r) => {
		let i = new Image();
		i.onload = () => {
			let t = i.naturalWidth, r = i.naturalHeight, a = r / 2, o = document.createElement("canvas");
			o.width = t, o.height = r;
			let s = o.getContext("2d", { willReadFrequently: !0 });
			s.drawImage(i, 0, 0);
			let c = s.getImageData(0, 0, t, r).data, l = new Uint16Array(t * a * 4), u = e.DataUtils.toHalfFloat;
			for (let e = 0, n = t * a; e < n; e++) {
				let t = c[(n + e) * 4], r = e * 4, i = e * 4, a = t === 0 ? 0 : 2 ** (t - 128) / 255;
				l[r] = u(Math.min(c[i] * a, 65504)), l[r + 1] = u(Math.min(c[i + 1] * a, 65504)), l[r + 2] = u(Math.min(c[i + 2] * a, 65504)), l[r + 3] = u(1);
			}
			let d = new e.DataTexture(l, t, a, e.RGBAFormat, e.HalfFloatType);
			d.colorSpace = e.LinearSRGBColorSpace, d.minFilter = d.magFilter = e.LinearFilter, d.generateMipmaps = !1, d.flipY = !0, d.needsUpdate = !0, n(d);
		}, i.onerror = r, i.src = t;
	});
}
// ../repo/node_modules/postprocessing/build/index.js
var Se = /* @__PURE__ */ (() => {
	let e = new Float32Array([
		-1,
		-1,
		0,
		3,
		-1,
		0,
		-1,
		3,
		0
	]), t = new Float32Array([
		0,
		0,
		2,
		0,
		0,
		2
	]), n = new a();
	return n.setAttribute("position", new i(e, 3)), n.setAttribute("uv", new i(t, 2)), n;
})(), L = class e {
	static get fullscreenGeometry() {
		return Se;
	}
	constructor(e = "Pass", t = new T(), n = new x()) {
		this.name = e, this.renderer = null, this.scene = t, this.camera = n, this.screen = null, this.rtt = !0, this.needsSwap = !0, this.needsDepthBlit = !1, this.needsDepthTexture = !1, this.enabled = !0;
	}
	get renderToScreen() {
		return !this.rtt;
	}
	set renderToScreen(e) {
		if (this.rtt === e) {
			let t = this.fullscreenMaterial;
			t !== null && (t.needsUpdate = !0), this.rtt = !e;
		}
	}
	set mainScene(e) {}
	set mainCamera(e) {}
	setRenderer(e) {
		this.renderer = e;
	}
	isEnabled() {
		return this.enabled;
	}
	setEnabled(e) {
		this.enabled = e;
	}
	get fullscreenMaterial() {
		return this.screen === null ? null : this.screen.material;
	}
	set fullscreenMaterial(t) {
		let n = this.screen;
		n === null ? (n = new _(e.fullscreenGeometry, t), n.frustumCulled = !1, this.scene === null && (this.scene = new T()), this.scene.add(n), this.screen = n) : n.material = t;
	}
	getFullscreenMaterial() {
		return this.fullscreenMaterial;
	}
	setFullscreenMaterial(e) {
		this.fullscreenMaterial = e;
	}
	getDepthTexture() {
		return null;
	}
	setDepthTexture(e, t = r) {}
	render(e, t, n, r, i) {
		throw Error("Render method not implemented!");
	}
	setSize(e, t) {}
	initialize(e, t, n) {}
	dispose() {
		for (let t of Object.keys(this)) {
			let n = this[t];
			(n instanceof M || n instanceof g || n instanceof D || n instanceof e) && this[t].dispose();
		}
		this.fullscreenMaterial !== null && this.fullscreenMaterial.dispose();
	}
}, Ce = class extends L {
	constructor() {
		super("ClearMaskPass", null, null), this.needsSwap = !1;
	}
	render(e, t, n, r, i) {
		let a = e.state.buffers.stencil;
		a.setLocked(!1), a.setTest(!1);
	}
}, we = "#ifdef COLOR_WRITE\n#include <common>\n#include <dithering_pars_fragment>\n#ifdef FRAMEBUFFER_PRECISION_HIGH\nuniform mediump sampler2D inputBuffer;\n#else\nuniform lowp sampler2D inputBuffer;\n#endif\n#endif\n#ifdef DEPTH_WRITE\n#include <packing>\n#ifdef GL_FRAGMENT_PRECISION_HIGH\nuniform highp sampler2D depthBuffer;\n#else\nuniform mediump sampler2D depthBuffer;\n#endif\nfloat readDepth(const in vec2 uv){\n#if DEPTH_PACKING == 3201\nreturn unpackRGBAToDepth(texture2D(depthBuffer,uv));\n#else\nreturn texture2D(depthBuffer,uv).r;\n#endif\n}\n#endif\n#ifdef USE_WEIGHTS\nuniform vec4 channelWeights;\n#endif\nuniform float opacity;varying vec2 vUv;void main(){\n#ifdef COLOR_WRITE\nvec4 texel=texture2D(inputBuffer,vUv);\n#ifdef USE_WEIGHTS\ntexel*=channelWeights;\n#endif\ngl_FragColor=opacity*texel;\n#ifdef COLOR_SPACE_CONVERSION\n#include <colorspace_fragment>\n#endif\n#include <dithering_fragment>\n#else\ngl_FragColor=vec4(0.0);\n#endif\n#ifdef DEPTH_WRITE\ngl_FragDepth=readDepth(vUv);\n#endif\n}", R = "varying vec2 vUv;void main(){vUv=position.xy*0.5+0.5;gl_Position=vec4(position.xy,1.0,1.0);}", Te = class extends E {
	constructor() {
		super({
			name: "CopyMaterial",
			defines: {
				COLOR_SPACE_CONVERSION: "1",
				DEPTH_PACKING: "0",
				COLOR_WRITE: "1"
			},
			uniforms: {
				inputBuffer: new O(null),
				depthBuffer: new O(null),
				channelWeights: new O(null),
				opacity: new O(1)
			},
			blending: y,
			toneMapped: !1,
			depthWrite: !1,
			depthTest: !1,
			fragmentShader: we,
			vertexShader: R
		}), this.depthFunc = t;
	}
	get inputBuffer() {
		return this.uniforms.inputBuffer.value;
	}
	set inputBuffer(e) {
		let t = e !== null;
		this.colorWrite !== t && (t ? this.defines.COLOR_WRITE = !0 : delete this.defines.COLOR_WRITE, this.colorWrite = t, this.needsUpdate = !0), this.uniforms.inputBuffer.value = e;
	}
	get depthBuffer() {
		return this.uniforms.depthBuffer.value;
	}
	set depthBuffer(e) {
		let t = e !== null;
		this.depthWrite !== t && (t ? this.defines.DEPTH_WRITE = !0 : delete this.defines.DEPTH_WRITE, this.depthTest = t, this.depthWrite = t, this.needsUpdate = !0), this.uniforms.depthBuffer.value = e;
	}
	set depthPacking(e) {
		this.defines.DEPTH_PACKING = e.toFixed(0), this.needsUpdate = !0;
	}
	get colorSpaceConversion() {
		return this.defines.COLOR_SPACE_CONVERSION !== void 0;
	}
	set colorSpaceConversion(e) {
		this.colorSpaceConversion !== e && (e ? this.defines.COLOR_SPACE_CONVERSION = !0 : delete this.defines.COLOR_SPACE_CONVERSION, this.needsUpdate = !0);
	}
	get channelWeights() {
		return this.uniforms.channelWeights.value;
	}
	set channelWeights(e) {
		e === null ? delete this.defines.USE_WEIGHTS : (this.defines.USE_WEIGHTS = "1", this.uniforms.channelWeights.value = e), this.needsUpdate = !0;
	}
	setInputBuffer(e) {
		this.uniforms.inputBuffer.value = e;
	}
	getOpacity(e) {
		return this.uniforms.opacity.value;
	}
	setOpacity(e) {
		this.uniforms.opacity.value = e;
	}
}, Ee = class extends L {
	constructor(e, t = !0) {
		super("CopyPass"), this.fullscreenMaterial = new Te(), this.needsSwap = !1, this.renderTarget = e, e === void 0 && (this.renderTarget = new M(1, 1, {
			minFilter: p,
			magFilter: p,
			stencilBuffer: !1,
			depthBuffer: !1
		}), this.renderTarget.texture.name = "CopyPass.Target"), this.autoResize = t;
	}
	get resize() {
		return this.autoResize;
	}
	set resize(e) {
		this.autoResize = e;
	}
	get texture() {
		return this.renderTarget.texture;
	}
	getTexture() {
		return this.renderTarget.texture;
	}
	setAutoResizeEnabled(e) {
		this.autoResize = e;
	}
	render(e, t, n, r, i) {
		this.fullscreenMaterial.inputBuffer = t.texture, e.setRenderTarget(this.renderToScreen ? null : this.renderTarget), e.render(this.scene, this.camera);
	}
	setSize(e, t) {
		this.autoResize && this.renderTarget.setSize(e, t);
	}
	initialize(e, t, n) {
		n !== void 0 && (this.renderTarget.texture.type = n, n === k ? e !== null && e.outputColorSpace === w && (this.renderTarget.texture.colorSpace = w) : this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH = "1");
	}
}, De = /* @__PURE__ */ new o(), z = class extends L {
	constructor(e = !0, t = !0, n = !1) {
		super("ClearPass", null, null), this.needsSwap = !1, this.color = e, this.depth = t, this.stencil = n, this.overrideClearColor = null, this.overrideClearAlpha = -1;
	}
	setClearFlags(e, t, n) {
		this.color = e, this.depth = t, this.stencil = n;
	}
	getOverrideClearColor() {
		return this.overrideClearColor;
	}
	setOverrideClearColor(e) {
		this.overrideClearColor = e;
	}
	getOverrideClearAlpha() {
		return this.overrideClearAlpha;
	}
	setOverrideClearAlpha(e) {
		this.overrideClearAlpha = e;
	}
	render(e, t, n, r, i) {
		let a = this.overrideClearColor, o = this.overrideClearAlpha, s = e.getClearAlpha(), c = a !== null, l = o >= 0;
		c ? (e.getClearColor(De), e.setClearColor(a, l ? o : s)) : l && e.setClearAlpha(o), e.setRenderTarget(this.renderToScreen ? null : t), e.clear(this.color, this.depth, this.stencil), c ? e.setClearColor(De, s) : l && e.setClearAlpha(s);
	}
}, Oe = class extends L {
	constructor(e, t) {
		super("MaskPass", e, t), this.needsSwap = !1, this.clearPass = new z(!1, !1, !0), this.inverse = !1;
	}
	set mainScene(e) {
		this.scene = e;
	}
	set mainCamera(e) {
		this.camera = e;
	}
	get inverted() {
		return this.inverse;
	}
	set inverted(e) {
		this.inverse = e;
	}
	get clear() {
		return this.clearPass.enabled;
	}
	set clear(e) {
		this.clearPass.enabled = e;
	}
	getClearPass() {
		return this.clearPass;
	}
	isInverted() {
		return this.inverted;
	}
	setInverted(e) {
		this.inverted = e;
	}
	render(e, t, n, r, i) {
		let a = e.getContext(), o = e.state.buffers, s = this.scene, c = this.camera, l = this.clearPass, u = +!this.inverted, d = 1 - u;
		o.color.setMask(!1), o.depth.setMask(!1), o.color.setLocked(!0), o.depth.setLocked(!0), o.stencil.setTest(!0), o.stencil.setOp(a.REPLACE, a.REPLACE, a.REPLACE), o.stencil.setFunc(a.ALWAYS, u, 0xffffffff), o.stencil.setClear(d), o.stencil.setLocked(!0), this.clearPass.enabled && (this.renderToScreen ? l.render(e, null) : (l.render(e, t), l.render(e, n))), this.renderToScreen ? (e.setRenderTarget(null), e.render(s, c)) : (e.setRenderTarget(t), e.render(s, c), e.setRenderTarget(n), e.render(s, c)), o.color.setLocked(!1), o.depth.setLocked(!1), o.stencil.setLocked(!1), o.stencil.setFunc(a.EQUAL, 1, 0xffffffff), o.stencil.setOp(a.KEEP, a.KEEP, a.KEEP), o.stencil.setLocked(!0);
	}
};
function ke(e, t) {
	let n = e.getContext();
	if (t <= 0 || typeof n.renderbufferStorageMultisample != "function") return 0;
	let r = n.getParameter(n.MAX_SAMPLES), i = Math.min(t, r);
	if (i <= 0) return 0;
	let a = n.getParameter(n.RENDERBUFFER_BINDING), o = n.createRenderbuffer();
	try {
		return n.bindRenderbuffer(n.RENDERBUFFER, o), n.renderbufferStorageMultisample(n.RENDERBUFFER, i, n.RGBA8, 1, 1), i;
	} catch {
		return 0;
	} finally {
		n.bindRenderbuffer(n.RENDERBUFFER, a), n.deleteRenderbuffer(o);
	}
}
var B = .001, Ae = 1e3, je = class {
	constructor() {
		this.startTime = performance.now(), this.previousTime = 0, this.currentTime = 0, this._delta = 0, this._elapsed = 0, this._fixedDelta = 1e3 / 60, this.timescale = 1, this.useFixedDelta = !1, this._autoReset = !1;
	}
	get autoReset() {
		return this._autoReset;
	}
	set autoReset(e) {
		typeof document < "u" && document.hidden !== void 0 && (e ? document.addEventListener("visibilitychange", this) : document.removeEventListener("visibilitychange", this), this._autoReset = e);
	}
	get delta() {
		return this._delta * B;
	}
	get fixedDelta() {
		return this._fixedDelta * B;
	}
	set fixedDelta(e) {
		this._fixedDelta = e * Ae;
	}
	get elapsed() {
		return this._elapsed * B;
	}
	update(e) {
		this.useFixedDelta ? this._delta = this.fixedDelta : (this.previousTime = this.currentTime, this.currentTime = (e === void 0 ? performance.now() : e) - this.startTime, this._delta = this.currentTime - this.previousTime), this._delta *= this.timescale, this._elapsed += this._delta;
	}
	reset() {
		this._delta = 0, this._elapsed = 0, this.currentTime = performance.now() - this.startTime;
	}
	getDelta() {
		return this.delta;
	}
	getElapsed() {
		return this.elapsed;
	}
	handleEvent(e) {
		document.hidden || (this.currentTime = performance.now() - this.startTime);
	}
	dispose() {
		this.autoReset = !1;
	}
}, Me = class {
	constructor(e = null, { depthBuffer: t = !0, stencilBuffer: n = !1, multisampling: r = 0, frameBufferType: i = k } = {}) {
		this.renderer = null, this.inputBuffer = this.createBuffer(t, n, i, r), this.outputBuffer = this.inputBuffer.clone(), this.copyPass = new Ee(), this.depthRenderTarget = null, this.passes = [], this.timer = new je(), this.autoRenderToScreen = !0, this.setRenderer(e);
	}
	get stableDepthTexture() {
		return this.depthRenderTarget === null ? null : this.depthRenderTarget.depthTexture;
	}
	get multisampling() {
		return this.inputBuffer.samples;
	}
	set multisampling(e) {
		let t = this.renderer === null ? e : ke(this.renderer, e);
		this.multisampling !== t && (this.inputBuffer.samples = t, this.outputBuffer.samples = t, this.inputBuffer.dispose(), this.outputBuffer.dispose());
	}
	getTimer() {
		return this.timer;
	}
	getRenderer() {
		return this.renderer;
	}
	setRenderer(e) {
		if (this.renderer = e, e !== null) {
			let t = e.getSize(new j()), n = e.getContext().getContextAttributes().alpha, r = this.inputBuffer.texture.type;
			r === k && e.outputColorSpace === w && (this.inputBuffer.texture.colorSpace = w, this.outputBuffer.texture.colorSpace = w, this.inputBuffer.dispose(), this.outputBuffer.dispose());
			let i = this.multisampling;
			this.multisampling = i, e.autoClear = !1, this.setSize(t.width, t.height);
			for (let t of this.passes) t.initialize(e, n, r);
		}
	}
	replaceRenderer(e, t = !0) {
		let n = this.renderer, r = n.domElement.parentNode;
		return this.setRenderer(e), t && r !== null && (r.removeChild(n.domElement), r.appendChild(e.domElement)), n;
	}
	createDepthTexture() {
		let e = new c();
		e.name = "EffectComposer.InputDepth", this.inputBuffer.stencilBuffer ? (e.format = s, e.type = A) : e.type = d;
		let t = new c();
		t.format = e.format, t.type = e.type, t.name = "EffectComposer.OutputDepth";
		let n = new c();
		n.format = e.format, n.type = e.type, n.name = "EffectComposer.StableDepth", this.inputBuffer.depthTexture = e, this.outputBuffer.depthTexture = t, this.inputBuffer.dispose(), this.outputBuffer.dispose();
		let { width: r, height: i } = this.inputBuffer;
		this.depthRenderTarget = new M(r, i, {
			depthBuffer: !0,
			stencilBuffer: this.inputBuffer.stencilBuffer,
			depthTexture: n
		});
	}
	blitDepthBuffer(e) {
		let t = this.renderer, n = this.depthRenderTarget, r = t.properties, i = t.getContext();
		t.setRenderTarget(n);
		let a = r.get(e).__webglFramebuffer, o = r.get(n).__webglFramebuffer, s = e.stencilBuffer ? i.DEPTH_BUFFER_BIT | i.STENCIL_BUFFER_BIT : i.DEPTH_BUFFER_BIT;
		i.bindFramebuffer(i.READ_FRAMEBUFFER, a), i.bindFramebuffer(i.DRAW_FRAMEBUFFER, o), i.blitFramebuffer(0, 0, e.width, e.height, 0, 0, n.width, n.height, s, i.NEAREST), i.bindFramebuffer(i.READ_FRAMEBUFFER, null), i.bindFramebuffer(i.DRAW_FRAMEBUFFER, null), t.setRenderTarget(null);
	}
	deleteDepthTexture() {
		let e = this.stableDepthTexture;
		for (let t of this.passes) t.getDepthTexture() === e && t.setDepthTexture(null);
		this.depthRenderTarget !== null && (this.depthRenderTarget.dispose(), this.depthRenderTarget = null), this.inputBuffer.depthTexture !== null && (this.inputBuffer.depthTexture.dispose(), this.inputBuffer.depthTexture = null), this.outputBuffer.depthTexture !== null && (this.outputBuffer.depthTexture.dispose(), this.outputBuffer.depthTexture = null);
	}
	createBuffer(e, t, n, r) {
		let i = this.renderer, a = i === null ? new j() : i.getDrawingBufferSize(new j()), o = new M(a.width, a.height, {
			minFilter: p,
			magFilter: p,
			samples: r,
			stencilBuffer: t,
			depthBuffer: e,
			type: n
		});
		return n === k && i !== null && i.outputColorSpace === w && (o.texture.colorSpace = w), o.texture.name = "EffectComposer.Buffer", o.texture.generateMipmaps = !1, o;
	}
	setMainScene(e) {
		for (let t of this.passes) t.mainScene = e;
	}
	setMainCamera(e) {
		for (let t of this.passes) t.mainCamera = e;
	}
	addPass(e, t) {
		let n = this.passes, r = this.renderer, i = r.getDrawingBufferSize(new j()), a = r.getContext().getContextAttributes().alpha, o = this.inputBuffer.texture.type;
		if (e.renderer = r, e.setSize(i.width, i.height), e.initialize(r, a, o), this.autoRenderToScreen && (n.length > 0 && (n[n.length - 1].renderToScreen = !1), e.renderToScreen && (this.autoRenderToScreen = !1)), t === void 0 ? n.push(e) : n.splice(t, 0, e), this.autoRenderToScreen && (n[n.length - 1].renderToScreen = !0), e.needsDepthTexture || this.depthRenderTarget !== null) {
			if (this.depthRenderTarget === null) {
				this.createDepthTexture();
				for (let e of n) e.setDepthTexture(this.stableDepthTexture);
			} else e.setDepthTexture(this.stableDepthTexture);
		}
	}
	removePass(e) {
		let t = this.passes, n = t.indexOf(e);
		if (n !== -1 && t.splice(n, 1).length > 0) {
			let r = this.stableDepthTexture;
			r !== null && (t.reduce((e, t) => e || t.needsDepthTexture, !1) || (e.getDepthTexture() === r && e.setDepthTexture(null), this.deleteDepthTexture())), this.autoRenderToScreen && n === t.length && (e.renderToScreen = !1, t.length > 0 && (t[t.length - 1].renderToScreen = !0));
		}
	}
	removeAllPasses() {
		let e = this.passes;
		this.deleteDepthTexture(), e.length > 0 && (this.autoRenderToScreen && (e[e.length - 1].renderToScreen = !1), this.passes = []);
	}
	render(e) {
		let t = this.renderer, n = this.copyPass, r = this.inputBuffer, i = this.outputBuffer, a, o = !1;
		e === void 0 && (this.timer.update(), e = this.timer.getDelta());
		for (let s of this.passes) if (s.enabled) {
			if (s.render(t, r, i, e, o), s.needsDepthBlit && this.depthRenderTarget !== null && this.blitDepthBuffer(r), s.needsSwap) {
				if (o) {
					n.renderToScreen = s.renderToScreen;
					let a = t.getContext(), c = t.state.buffers.stencil;
					c.setFunc(a.NOTEQUAL, 1, 0xffffffff), n.render(t, r, i, e, o), c.setFunc(a.EQUAL, 1, 0xffffffff);
				}
				a = r, r = i, i = a;
			}
			s instanceof Oe ? o = !0 : s instanceof Ce && (o = !1);
		}
	}
	setSize(e, t, n) {
		let r = this.renderer, i = r.getSize(new j());
		(e === void 0 || t === void 0) && (e = i.width, t = i.height), (i.width !== e || i.height !== t) && r.setSize(e, t, n);
		let a = r.getDrawingBufferSize(new j());
		this.inputBuffer.setSize(a.width, a.height), this.outputBuffer.setSize(a.width, a.height), this.depthRenderTarget !== null && this.depthRenderTarget.setSize(a.width, a.height);
		for (let e of this.passes) e.setSize(a.width, a.height);
	}
	reset() {
		this.dispose(), this.autoRenderToScreen = !0;
	}
	dispose() {
		for (let e of this.passes) e.dispose();
		this.deleteDepthTexture(), this.inputBuffer.dispose(), this.outputBuffer.dispose(), this.copyPass.dispose(), this.timer.dispose(), this.passes = [], L.fullscreenGeometry.dispose();
	}
}, V = {
	NONE: 0,
	DEPTH: 1,
	CONVOLUTION: 2
}, H = {
	FRAGMENT_HEAD: "FRAGMENT_HEAD",
	FRAGMENT_MAIN_UV: "FRAGMENT_MAIN_UV",
	FRAGMENT_MAIN_IMAGE: "FRAGMENT_MAIN_IMAGE",
	VERTEX_HEAD: "VERTEX_HEAD",
	VERTEX_MAIN_SUPPORT: "VERTEX_MAIN_SUPPORT"
}, Ne = class {
	constructor() {
		this.shaderParts = /* @__PURE__ */ new Map([
			[H.FRAGMENT_HEAD, null],
			[H.FRAGMENT_MAIN_UV, null],
			[H.FRAGMENT_MAIN_IMAGE, null],
			[H.VERTEX_HEAD, null],
			[H.VERTEX_MAIN_SUPPORT, null]
		]), this.defines = /* @__PURE__ */ new Map(), this.uniforms = /* @__PURE__ */ new Map(), this.blendModes = /* @__PURE__ */ new Map(), this.extensions = /* @__PURE__ */ new Set(), this.attributes = V.NONE, this.varyings = /* @__PURE__ */ new Set(), this.uvTransformation = !1, this.readDepth = !1, this.colorSpace = h;
	}
}, U = !1, Pe = class {
	constructor(e = null) {
		this.originalMaterials = /* @__PURE__ */ new Map(), this.material = null, this.materials = null, this.materialsBackSide = null, this.materialsDoubleSide = null, this.materialsFlatShaded = null, this.materialsFlatShadedBackSide = null, this.materialsFlatShadedDoubleSide = null, this.setMaterial(e), this.meshCount = 0, this.replaceMaterial = (e) => {
			if (e.isMesh) {
				let t;
				if (e.material.flatShading) switch (e.material.side) {
					case l:
						t = this.materialsFlatShadedDoubleSide;
						break;
					case n:
						t = this.materialsFlatShadedBackSide;
						break;
					default: t = this.materialsFlatShaded;
				}
				else switch (e.material.side) {
					case l:
						t = this.materialsDoubleSide;
						break;
					case n:
						t = this.materialsBackSide;
						break;
					default: t = this.materials;
				}
				this.originalMaterials.set(e, e.material), e.material = e.isSkinnedMesh ? t[2] : e.isInstancedMesh ? t[1] : t[0], ++this.meshCount;
			}
		};
	}
	cloneMaterial(e) {
		if (!(e instanceof E)) return e.clone();
		let t = e.uniforms, n = /* @__PURE__ */ new Map();
		for (let e in t) {
			let r = t[e].value;
			r.isRenderTargetTexture && (t[e].value = null, n.set(e, r));
		}
		let r = e.clone();
		for (let e of n) t[e[0]].value = e[1], r.uniforms[e[0]].value = e[1];
		return r;
	}
	setMaterial(e) {
		if (this.disposeMaterials(), this.material = e, e !== null) {
			let t = this.materials = [
				this.cloneMaterial(e),
				this.cloneMaterial(e),
				this.cloneMaterial(e)
			];
			for (let n of t) n.uniforms = Object.assign({}, e.uniforms), n.side = f;
			t[2].skinning = !0, this.materialsBackSide = t.map((t) => {
				let r = this.cloneMaterial(t);
				return r.uniforms = Object.assign({}, e.uniforms), r.side = n, r;
			}), this.materialsDoubleSide = t.map((t) => {
				let n = this.cloneMaterial(t);
				return n.uniforms = Object.assign({}, e.uniforms), n.side = l, n;
			}), this.materialsFlatShaded = t.map((t) => {
				let n = this.cloneMaterial(t);
				return n.uniforms = Object.assign({}, e.uniforms), n.flatShading = !0, n;
			}), this.materialsFlatShadedBackSide = t.map((t) => {
				let r = this.cloneMaterial(t);
				return r.uniforms = Object.assign({}, e.uniforms), r.flatShading = !0, r.side = n, r;
			}), this.materialsFlatShadedDoubleSide = t.map((t) => {
				let n = this.cloneMaterial(t);
				return n.uniforms = Object.assign({}, e.uniforms), n.flatShading = !0, n.side = l, n;
			});
		}
	}
	render(e, t, n) {
		let r = e.shadowMap.enabled;
		if (e.shadowMap.enabled = !1, U) {
			let r = this.originalMaterials;
			this.meshCount = 0, t.traverse(this.replaceMaterial), e.render(t, n);
			for (let e of r) e[0].material = e[1];
			this.meshCount !== r.size && r.clear();
		} else {
			let r = t.overrideMaterial;
			t.overrideMaterial = this.material, e.render(t, n), t.overrideMaterial = r;
		}
		e.shadowMap.enabled = r;
	}
	disposeMaterials() {
		if (this.material !== null) {
			let e = this.materials.concat(this.materialsBackSide).concat(this.materialsDoubleSide).concat(this.materialsFlatShaded).concat(this.materialsFlatShadedBackSide).concat(this.materialsFlatShadedDoubleSide);
			for (let t of e) t.dispose();
		}
	}
	dispose() {
		this.originalMaterials.clear(), this.disposeMaterials();
	}
	static get workaroundEnabled() {
		return U;
	}
	static set workaroundEnabled(e) {
		U = e;
	}
}, W = -1, G = class extends u {
	constructor(e = null, t = W, n = W, r = 1) {
		super(), e !== null && this.addEventListener("change", () => e.setSize(this.baseSize.width, this.baseSize.height)), this.baseSize = new j(1, 1), this.preferredSize = new j(t, n), this.target = this.preferredSize, this.s = r, this.effectiveSize = new j(), this.addEventListener("change", () => this.updateEffectiveSize()), this.updateEffectiveSize();
	}
	updateEffectiveSize() {
		let e = this.baseSize, t = this.preferredSize, n = this.effectiveSize, r = this.scale;
		n.width = t.width === W ? t.height === W ? Math.round(e.width * r) : Math.round(t.height * (e.width / Math.max(e.height, 1))) : t.width, n.height = t.height === W ? t.width === W ? Math.round(e.height * r) : Math.round(t.width / Math.max(e.width / Math.max(e.height, 1), 1)) : t.height;
	}
	get width() {
		return this.effectiveSize.width;
	}
	set width(e) {
		this.preferredWidth = e;
	}
	get height() {
		return this.effectiveSize.height;
	}
	set height(e) {
		this.preferredHeight = e;
	}
	getWidth() {
		return this.width;
	}
	getHeight() {
		return this.height;
	}
	get scale() {
		return this.s;
	}
	set scale(e) {
		this.s !== e && (this.s = e, this.preferredSize.setScalar(W), this.dispatchEvent({ type: "change" }));
	}
	getScale() {
		return this.scale;
	}
	setScale(e) {
		this.scale = e;
	}
	get baseWidth() {
		return this.baseSize.width;
	}
	set baseWidth(e) {
		this.baseSize.width !== e && (this.baseSize.width = e, this.dispatchEvent({ type: "change" }));
	}
	getBaseWidth() {
		return this.baseWidth;
	}
	setBaseWidth(e) {
		this.baseWidth = e;
	}
	get baseHeight() {
		return this.baseSize.height;
	}
	set baseHeight(e) {
		this.baseSize.height !== e && (this.baseSize.height = e, this.dispatchEvent({ type: "change" }));
	}
	getBaseHeight() {
		return this.baseHeight;
	}
	setBaseHeight(e) {
		this.baseHeight = e;
	}
	setBaseSize(e, t) {
		(this.baseSize.width !== e || this.baseSize.height !== t) && (this.baseSize.set(e, t), this.dispatchEvent({ type: "change" }));
	}
	get preferredWidth() {
		return this.preferredSize.width;
	}
	set preferredWidth(e) {
		this.preferredSize.width !== e && (this.preferredSize.width = e, this.dispatchEvent({ type: "change" }));
	}
	getPreferredWidth() {
		return this.preferredWidth;
	}
	setPreferredWidth(e) {
		this.preferredWidth = e;
	}
	get preferredHeight() {
		return this.preferredSize.height;
	}
	set preferredHeight(e) {
		this.preferredSize.height !== e && (this.preferredSize.height = e, this.dispatchEvent({ type: "change" }));
	}
	getPreferredHeight() {
		return this.preferredHeight;
	}
	setPreferredHeight(e) {
		this.preferredHeight = e;
	}
	setPreferredSize(e, t) {
		(this.preferredSize.width !== e || this.preferredSize.height !== t) && (this.preferredSize.set(e, t), this.dispatchEvent({ type: "change" }));
	}
	copy(e) {
		this.s = e.scale, this.baseSize.set(e.baseWidth, e.baseHeight), this.preferredSize.set(e.preferredWidth, e.preferredHeight), this.dispatchEvent({ type: "change" });
	}
	static get AUTO_SIZE() {
		return W;
	}
}, K = {
	SKIP: 9,
	SET: 30,
	ADD: 0,
	ALPHA: 1,
	AVERAGE: 2,
	COLOR: 3,
	COLOR_BURN: 4,
	COLOR_DODGE: 5,
	DARKEN: 6,
	DIFFERENCE: 7,
	DIVIDE: 8,
	DST: 9,
	EXCLUSION: 10,
	HARD_LIGHT: 11,
	HARD_MIX: 12,
	HUE: 13,
	INVERT: 14,
	INVERT_RGB: 15,
	LIGHTEN: 16,
	LINEAR_BURN: 17,
	LINEAR_DODGE: 18,
	LINEAR_LIGHT: 19,
	LUMINOSITY: 20,
	MULTIPLY: 21,
	NEGATION: 22,
	NORMAL: 23,
	OVERLAY: 24,
	PIN_LIGHT: 25,
	REFLECT: 26,
	SATURATION: 27,
	SCREEN: 28,
	SOFT_LIGHT: 29,
	SRC: 30,
	SUBTRACT: 31,
	VIVID_LIGHT: 32
}, Fe = /* @__PURE__ */ new Map([
	[K.ADD, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb+src.rgb;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.ALPHA, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){return mix(dst,src,src.a*opacity);}"],
	[K.AVERAGE, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=(dst.rgb+src.rgb)*0.5;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.COLOR, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(b.xy,a.z));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.COLOR_BURN, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=dst.rgb,b=src.rgb;vec3 c=mix(step(0.0,b)*(1.0-min(vec3(1.0),(1.0-a)/max(b,1e-9))),vec3(1.0),step(1.0,a));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.COLOR_DODGE, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=dst.rgb,b=src.rgb;vec3 c=step(0.0,a)*mix(min(vec3(1.0),a/max(1.0-b,1e-9)),vec3(1.0),step(1.0,b));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.DARKEN, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=min(dst.rgb,src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.DIFFERENCE, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=abs(dst.rgb-src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.DIVIDE, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb/max(src.rgb,1e-9);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.DST, null],
	[K.EXCLUSION, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb+src.rgb-2.0*dst.rgb*src.rgb;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.HARD_LIGHT, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=min(dst.rgb,1.0);vec3 b=min(src.rgb,1.0);vec3 c=mix(2.0*a*b,1.0-2.0*(1.0-a)*(1.0-b),step(0.5,b));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.HARD_MIX, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=step(1.0,dst.rgb+src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.HUE, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(b.x,a.yz));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.INVERT, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(1.0-src.rgb,0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.INVERT_RGB, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=src.rgb*max(1.0-dst.rgb,0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.LIGHTEN, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(dst.rgb,src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.LINEAR_BURN, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=clamp(src.rgb+dst.rgb-1.0,0.0,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.LINEAR_DODGE, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=min(dst.rgb+src.rgb,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.LINEAR_LIGHT, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=clamp(2.0*src.rgb+dst.rgb-1.0,0.0,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.LUMINOSITY, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(a.xy,b.z));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.MULTIPLY, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb*src.rgb;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.NEGATION, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(1.0-abs(1.0-dst.rgb-src.rgb),0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.NORMAL, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){return mix(dst,src,opacity);}"],
	[K.OVERLAY, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=2.0*src.rgb*dst.rgb;vec3 b=1.0-2.0*(1.0-src.rgb)*(1.0-dst.rgb);vec3 c=mix(a,b,step(0.5,dst.rgb));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.PIN_LIGHT, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 src2=2.0*src.rgb;vec3 c=mix(mix(src2,dst.rgb,step(0.5*dst.rgb,src.rgb)),max(src2-1.0,vec3(0.0)),step(dst.rgb,src2-1.0));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.REFLECT, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=min(dst.rgb*dst.rgb/max(1.0-src.rgb,1e-9),1.0);vec3 c=mix(a,src.rgb,step(1.0,src.rgb));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.SATURATION, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(a.x,b.y,a.z));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.SCREEN, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb+src.rgb-min(dst.rgb*src.rgb,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.SOFT_LIGHT, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 src2=2.0*src.rgb;vec3 d=dst.rgb+(src2-1.0);vec3 w=step(0.5,src.rgb);vec3 a=dst.rgb-(1.0-src2)*dst.rgb*(1.0-dst.rgb);vec3 b=mix(d*(sqrt(dst.rgb)-dst.rgb),d*dst.rgb*((16.0*dst.rgb-12.0)*dst.rgb+3.0),w*(1.0-step(0.25,dst.rgb)));vec3 c=mix(a,b,w);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.SRC, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){return src;}"],
	[K.SUBTRACT, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(dst.rgb-src.rgb,0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],
	[K.VIVID_LIGHT, "vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=mix(max(1.0-min((1.0-dst.rgb)/(2.0*src.rgb),1.0),0.0),min(dst.rgb/(2.0*(1.0-src.rgb)),1.0),step(0.5,src.rgb));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"]
]), Ie = class extends u {
	constructor(e, t = 1) {
		super(), this._blendFunction = e, this.opacity = new O(t);
	}
	getOpacity() {
		return this.opacity.value;
	}
	setOpacity(e) {
		this.opacity.value = e;
	}
	get blendFunction() {
		return this._blendFunction;
	}
	set blendFunction(e) {
		this._blendFunction = e, this.dispatchEvent({ type: "change" });
	}
	getBlendFunction() {
		return this.blendFunction;
	}
	setBlendFunction(e) {
		this.blendFunction = e;
	}
	getShaderCode() {
		return Fe.get(this.blendFunction);
	}
}, q = class extends u {
	constructor(e, t, { attributes: n = V.NONE, blendFunction: r = K.NORMAL, defines: i = /* @__PURE__ */ new Map(), uniforms: a = /* @__PURE__ */ new Map(), extensions: o = null, vertexShader: s = null } = {}) {
		super(), this.name = e, this.renderer = null, this.attributes = n, this.fragmentShader = t, this.vertexShader = s, this.defines = i, this.uniforms = a, this.extensions = o, this.blendMode = new Ie(r), this.blendMode.addEventListener("change", (e) => this.setChanged()), this._inputColorSpace = h, this._outputColorSpace = b;
	}
	get inputColorSpace() {
		return this._inputColorSpace;
	}
	set inputColorSpace(e) {
		this._inputColorSpace = e, this.setChanged();
	}
	get outputColorSpace() {
		return this._outputColorSpace;
	}
	set outputColorSpace(e) {
		this._outputColorSpace = e, this.setChanged();
	}
	set mainScene(e) {}
	set mainCamera(e) {}
	getName() {
		return this.name;
	}
	setRenderer(e) {
		this.renderer = e;
	}
	getDefines() {
		return this.defines;
	}
	getUniforms() {
		return this.uniforms;
	}
	getExtensions() {
		return this.extensions;
	}
	getBlendMode() {
		return this.blendMode;
	}
	getAttributes() {
		return this.attributes;
	}
	setAttributes(e) {
		this.attributes = e, this.setChanged();
	}
	getFragmentShader() {
		return this.fragmentShader;
	}
	setFragmentShader(e) {
		this.fragmentShader = e, this.setChanged();
	}
	getVertexShader() {
		return this.vertexShader;
	}
	setVertexShader(e) {
		this.vertexShader = e, this.setChanged();
	}
	setChanged() {
		this.dispatchEvent({ type: "change" });
	}
	setDepthTexture(e, t = r) {}
	update(e, t, n) {}
	setSize(e, t) {}
	initialize(e, t, n) {}
	dispose() {
		for (let e of Object.keys(this)) {
			let t = this[e];
			(t instanceof M || t instanceof g || t instanceof D || t instanceof L) && this[e].dispose();
		}
	}
}, J = {
	VERY_SMALL: 0,
	SMALL: 1,
	MEDIUM: 2,
	LARGE: 3,
	VERY_LARGE: 4,
	HUGE: 5
}, Le = "#ifdef FRAMEBUFFER_PRECISION_HIGH\nuniform mediump sampler2D inputBuffer;\n#else\nuniform lowp sampler2D inputBuffer;\n#endif\nvarying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;void main(){vec4 sum=texture2D(inputBuffer,vUv0);sum+=texture2D(inputBuffer,vUv1);sum+=texture2D(inputBuffer,vUv2);sum+=texture2D(inputBuffer,vUv3);gl_FragColor=sum*0.25;\n#include <colorspace_fragment>\n}", Re = "uniform vec4 texelSize;uniform float kernel;uniform float scale;varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;void main(){vec2 uv=position.xy*0.5+0.5;vec2 dUv=(texelSize.xy*vec2(kernel)+texelSize.zw)*scale;vUv0=vec2(uv.x-dUv.x,uv.y+dUv.y);vUv1=vec2(uv.x+dUv.x,uv.y+dUv.y);vUv2=vec2(uv.x+dUv.x,uv.y-dUv.y);vUv3=vec2(uv.x-dUv.x,uv.y-dUv.y);gl_Position=vec4(position.xy,1.0,1.0);}", ze = [
	new Float32Array([0, 0]),
	new Float32Array([
		0,
		1,
		1
	]),
	new Float32Array([
		0,
		1,
		1,
		2
	]),
	new Float32Array([
		0,
		1,
		2,
		2,
		3
	]),
	new Float32Array([
		0,
		1,
		2,
		3,
		4,
		4,
		5
	]),
	new Float32Array([
		0,
		1,
		2,
		3,
		4,
		5,
		7,
		8,
		9,
		10
	])
], Be = class extends E {
	constructor(e = new ee()) {
		super({
			name: "KawaseBlurMaterial",
			uniforms: {
				inputBuffer: new O(null),
				texelSize: new O(new ee()),
				scale: new O(1),
				kernel: new O(0)
			},
			blending: y,
			toneMapped: !1,
			depthWrite: !1,
			depthTest: !1,
			fragmentShader: Le,
			vertexShader: Re
		}), this.setTexelSize(e.x, e.y), this.kernelSize = J.MEDIUM;
	}
	set inputBuffer(e) {
		this.uniforms.inputBuffer.value = e;
	}
	setInputBuffer(e) {
		this.inputBuffer = e;
	}
	get kernelSequence() {
		return ze[this.kernelSize];
	}
	get scale() {
		return this.uniforms.scale.value;
	}
	set scale(e) {
		this.uniforms.scale.value = e;
	}
	getScale() {
		return this.uniforms.scale.value;
	}
	setScale(e) {
		this.uniforms.scale.value = e;
	}
	getKernel() {
		return null;
	}
	get kernel() {
		return this.uniforms.kernel.value;
	}
	set kernel(e) {
		this.uniforms.kernel.value = e;
	}
	setKernel(e) {
		this.kernel = e;
	}
	setTexelSize(e, t) {
		this.uniforms.texelSize.value.set(e, t, e * .5, t * .5);
	}
	setSize(e, t) {
		let n = 1 / e, r = 1 / t;
		this.uniforms.texelSize.value.set(n, r, n * .5, r * .5);
	}
}, Ve = class extends L {
	constructor({ kernelSize: e = J.MEDIUM, resolutionScale: t = .5, width: n = G.AUTO_SIZE, height: r = G.AUTO_SIZE, resolutionX: i = n, resolutionY: a = r } = {}) {
		super("KawaseBlurPass"), this.renderTargetA = new M(1, 1, { depthBuffer: !1 }), this.renderTargetA.texture.name = "Blur.Target.A", this.renderTargetB = this.renderTargetA.clone(), this.renderTargetB.texture.name = "Blur.Target.B";
		let o = this.resolution = new G(this, i, a, t);
		o.addEventListener("change", (e) => this.setSize(o.baseWidth, o.baseHeight)), this._blurMaterial = new Be(), this._blurMaterial.kernelSize = e, this.copyMaterial = new Te();
	}
	getResolution() {
		return this.resolution;
	}
	get blurMaterial() {
		return this._blurMaterial;
	}
	set blurMaterial(e) {
		this._blurMaterial = e;
	}
	get dithering() {
		return this.copyMaterial.dithering;
	}
	set dithering(e) {
		this.copyMaterial.dithering = e;
	}
	get kernelSize() {
		return this.blurMaterial.kernelSize;
	}
	set kernelSize(e) {
		this.blurMaterial.kernelSize = e;
	}
	get width() {
		return this.resolution.width;
	}
	set width(e) {
		this.resolution.preferredWidth = e;
	}
	get height() {
		return this.resolution.height;
	}
	set height(e) {
		this.resolution.preferredHeight = e;
	}
	get scale() {
		return this.blurMaterial.scale;
	}
	set scale(e) {
		this.blurMaterial.scale = e;
	}
	getScale() {
		return this.blurMaterial.scale;
	}
	setScale(e) {
		this.blurMaterial.scale = e;
	}
	getKernelSize() {
		return this.kernelSize;
	}
	setKernelSize(e) {
		this.kernelSize = e;
	}
	getResolutionScale() {
		return this.resolution.scale;
	}
	setResolutionScale(e) {
		this.resolution.scale = e;
	}
	render(e, t, n, r, i) {
		let a = this.scene, o = this.camera, s = this.renderTargetA, c = this.renderTargetB, l = this.blurMaterial, u = l.kernelSequence, d = t;
		this.fullscreenMaterial = l;
		for (let t = 0, n = u.length; t < n; ++t) {
			let n = t & 1 ? c : s;
			l.kernel = u[t], l.inputBuffer = d.texture, e.setRenderTarget(n), e.render(a, o), d = n;
		}
		this.fullscreenMaterial = this.copyMaterial, this.copyMaterial.inputBuffer = d.texture, e.setRenderTarget(this.renderToScreen ? null : n), e.render(a, o);
	}
	setSize(e, t) {
		let n = this.resolution;
		n.setBaseSize(e, t);
		let r = n.width, i = n.height;
		this.renderTargetA.setSize(r, i), this.renderTargetB.setSize(r, i), this.blurMaterial.setSize(e, t);
	}
	initialize(e, t, n) {
		n !== void 0 && (this.renderTargetA.texture.type = n, this.renderTargetB.texture.type = n, n === k ? e !== null && e.outputColorSpace === w && (this.renderTargetA.texture.colorSpace = w, this.renderTargetB.texture.colorSpace = w) : (this.blurMaterial.defines.FRAMEBUFFER_PRECISION_HIGH = "1", this.copyMaterial.defines.FRAMEBUFFER_PRECISION_HIGH = "1"));
	}
	static get AUTO_SIZE() {
		return G.AUTO_SIZE;
	}
}, He = "#include <common>\n#ifdef FRAMEBUFFER_PRECISION_HIGH\nuniform mediump sampler2D inputBuffer;\n#else\nuniform lowp sampler2D inputBuffer;\n#endif\n#ifdef RANGE\nuniform vec2 range;\n#elif defined(THRESHOLD)\nuniform float threshold;uniform float smoothing;\n#endif\nvarying vec2 vUv;void main(){vec4 texel=texture2D(inputBuffer,vUv);float l=luminance(texel.rgb);float mask=1.0;\n#ifdef RANGE\nfloat low=step(range.x,l);float high=step(l,range.y);mask=low*high;\n#elif defined(THRESHOLD)\nmask=smoothstep(threshold,threshold+smoothing,l);\n#endif\n#ifdef COLOR\ngl_FragColor=texel*mask;\n#else\ngl_FragColor=vec4(l*mask);\n#endif\n}", Ue = class extends E {
	constructor(e = !1, t = null) {
		super({
			name: "LuminanceMaterial",
			defines: { THREE_REVISION: C.replace(/\D+/g, "") },
			uniforms: {
				inputBuffer: new O(null),
				threshold: new O(0),
				smoothing: new O(1),
				range: new O(null)
			},
			blending: y,
			toneMapped: !1,
			depthWrite: !1,
			depthTest: !1,
			fragmentShader: He,
			vertexShader: R
		}), this.colorOutput = e, this.luminanceRange = t;
	}
	set inputBuffer(e) {
		this.uniforms.inputBuffer.value = e;
	}
	setInputBuffer(e) {
		this.uniforms.inputBuffer.value = e;
	}
	get threshold() {
		return this.uniforms.threshold.value;
	}
	set threshold(e) {
		this.smoothing > 0 || e > 0 ? this.defines.THRESHOLD = "1" : delete this.defines.THRESHOLD, this.uniforms.threshold.value = e;
	}
	getThreshold() {
		return this.threshold;
	}
	setThreshold(e) {
		this.threshold = e;
	}
	get smoothing() {
		return this.uniforms.smoothing.value;
	}
	set smoothing(e) {
		this.threshold > 0 || e > 0 ? this.defines.THRESHOLD = "1" : delete this.defines.THRESHOLD, this.uniforms.smoothing.value = e;
	}
	getSmoothingFactor() {
		return this.smoothing;
	}
	setSmoothingFactor(e) {
		this.smoothing = e;
	}
	get useThreshold() {
		return this.threshold > 0 || this.smoothing > 0;
	}
	set useThreshold(e) {}
	get colorOutput() {
		return this.defines.COLOR !== void 0;
	}
	set colorOutput(e) {
		e ? this.defines.COLOR = "1" : delete this.defines.COLOR, this.needsUpdate = !0;
	}
	isColorOutputEnabled(e) {
		return this.colorOutput;
	}
	setColorOutputEnabled(e) {
		this.colorOutput = e;
	}
	get useRange() {
		return this.luminanceRange !== null;
	}
	set useRange(e) {
		this.luminanceRange = null;
	}
	get luminanceRange() {
		return this.uniforms.range.value;
	}
	set luminanceRange(e) {
		e === null ? delete this.defines.RANGE : this.defines.RANGE = "1", this.uniforms.range.value = e, this.needsUpdate = !0;
	}
	getLuminanceRange() {
		return this.luminanceRange;
	}
	setLuminanceRange(e) {
		this.luminanceRange = e;
	}
}, We = class extends L {
	constructor({ renderTarget: e, luminanceRange: t, colorOutput: n, resolutionScale: r = 1, width: i = G.AUTO_SIZE, height: a = G.AUTO_SIZE, resolutionX: o = i, resolutionY: s = a } = {}) {
		super("LuminancePass"), this.fullscreenMaterial = new Ue(n, t), this.needsSwap = !1, this.renderTarget = e, this.renderTarget === void 0 && (this.renderTarget = new M(1, 1, { depthBuffer: !1 }), this.renderTarget.texture.name = "LuminancePass.Target");
		let c = this.resolution = new G(this, o, s, r);
		c.addEventListener("change", (e) => this.setSize(c.baseWidth, c.baseHeight));
	}
	get texture() {
		return this.renderTarget.texture;
	}
	getTexture() {
		return this.renderTarget.texture;
	}
	getResolution() {
		return this.resolution;
	}
	render(e, t, n, r, i) {
		let a = this.fullscreenMaterial;
		a.inputBuffer = t.texture, e.setRenderTarget(this.renderToScreen ? null : this.renderTarget), e.render(this.scene, this.camera);
	}
	setSize(e, t) {
		let n = this.resolution;
		n.setBaseSize(e, t), this.renderTarget.setSize(n.width, n.height);
	}
	initialize(e, t, n) {
		n !== void 0 && n !== k && (this.renderTarget.texture.type = n, this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH = "1");
	}
}, Ge = "#ifdef FRAMEBUFFER_PRECISION_HIGH\nuniform mediump sampler2D inputBuffer;\n#else\nuniform lowp sampler2D inputBuffer;\n#endif\n#define WEIGHT_INNER 0.125\n#define WEIGHT_OUTER 0.05556\nvarying vec2 vUv;varying vec2 vUv00;varying vec2 vUv01;varying vec2 vUv02;varying vec2 vUv03;varying vec2 vUv04;varying vec2 vUv05;varying vec2 vUv06;varying vec2 vUv07;varying vec2 vUv08;varying vec2 vUv09;varying vec2 vUv10;varying vec2 vUv11;float clampToBorder(const in vec2 uv){return float(uv.s>=0.0&&uv.s<=1.0&&uv.t>=0.0&&uv.t<=1.0);}void main(){vec4 c=vec4(0.0);vec4 w=WEIGHT_INNER*vec4(clampToBorder(vUv00),clampToBorder(vUv01),clampToBorder(vUv02),clampToBorder(vUv03));c+=w.x*texture2D(inputBuffer,vUv00);c+=w.y*texture2D(inputBuffer,vUv01);c+=w.z*texture2D(inputBuffer,vUv02);c+=w.w*texture2D(inputBuffer,vUv03);w=WEIGHT_OUTER*vec4(clampToBorder(vUv04),clampToBorder(vUv05),clampToBorder(vUv06),clampToBorder(vUv07));c+=w.x*texture2D(inputBuffer,vUv04);c+=w.y*texture2D(inputBuffer,vUv05);c+=w.z*texture2D(inputBuffer,vUv06);c+=w.w*texture2D(inputBuffer,vUv07);w=WEIGHT_OUTER*vec4(clampToBorder(vUv08),clampToBorder(vUv09),clampToBorder(vUv10),clampToBorder(vUv11));c+=w.x*texture2D(inputBuffer,vUv08);c+=w.y*texture2D(inputBuffer,vUv09);c+=w.z*texture2D(inputBuffer,vUv10);c+=w.w*texture2D(inputBuffer,vUv11);c+=WEIGHT_OUTER*texture2D(inputBuffer,vUv);gl_FragColor=c;\n#include <colorspace_fragment>\n}", Ke = "uniform vec2 texelSize;varying vec2 vUv;varying vec2 vUv00;varying vec2 vUv01;varying vec2 vUv02;varying vec2 vUv03;varying vec2 vUv04;varying vec2 vUv05;varying vec2 vUv06;varying vec2 vUv07;varying vec2 vUv08;varying vec2 vUv09;varying vec2 vUv10;varying vec2 vUv11;void main(){vUv=position.xy*0.5+0.5;vUv00=vUv+texelSize*vec2(-1.0,1.0);vUv01=vUv+texelSize*vec2(1.0,1.0);vUv02=vUv+texelSize*vec2(-1.0,-1.0);vUv03=vUv+texelSize*vec2(1.0,-1.0);vUv04=vUv+texelSize*vec2(-2.0,2.0);vUv05=vUv+texelSize*vec2(0.0,2.0);vUv06=vUv+texelSize*vec2(2.0,2.0);vUv07=vUv+texelSize*vec2(-2.0,0.0);vUv08=vUv+texelSize*vec2(2.0,0.0);vUv09=vUv+texelSize*vec2(-2.0,-2.0);vUv10=vUv+texelSize*vec2(0.0,-2.0);vUv11=vUv+texelSize*vec2(2.0,-2.0);gl_Position=vec4(position.xy,1.0,1.0);}", qe = class extends E {
	constructor() {
		super({
			name: "DownsamplingMaterial",
			uniforms: {
				inputBuffer: new O(null),
				texelSize: new O(new j())
			},
			blending: y,
			toneMapped: !1,
			depthWrite: !1,
			depthTest: !1,
			fragmentShader: Ge,
			vertexShader: Ke
		});
	}
	set inputBuffer(e) {
		this.uniforms.inputBuffer.value = e;
	}
	setSize(e, t) {
		this.uniforms.texelSize.value.set(1 / e, 1 / t);
	}
}, Je = "#ifdef FRAMEBUFFER_PRECISION_HIGH\nuniform mediump sampler2D inputBuffer;uniform mediump sampler2D supportBuffer;\n#else\nuniform lowp sampler2D inputBuffer;uniform lowp sampler2D supportBuffer;\n#endif\nuniform float radius;varying vec2 vUv;varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;varying vec2 vUv4;varying vec2 vUv5;varying vec2 vUv6;varying vec2 vUv7;void main(){vec4 c=vec4(0.0);c+=texture2D(inputBuffer,vUv0)*0.0625;c+=texture2D(inputBuffer,vUv1)*0.125;c+=texture2D(inputBuffer,vUv2)*0.0625;c+=texture2D(inputBuffer,vUv3)*0.125;c+=texture2D(inputBuffer,vUv)*0.25;c+=texture2D(inputBuffer,vUv4)*0.125;c+=texture2D(inputBuffer,vUv5)*0.0625;c+=texture2D(inputBuffer,vUv6)*0.125;c+=texture2D(inputBuffer,vUv7)*0.0625;vec4 baseColor=texture2D(supportBuffer,vUv);gl_FragColor=mix(baseColor,c,radius);\n#include <colorspace_fragment>\n}", Ye = "uniform vec2 texelSize;varying vec2 vUv;varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;varying vec2 vUv4;varying vec2 vUv5;varying vec2 vUv6;varying vec2 vUv7;void main(){vUv=position.xy*0.5+0.5;vUv0=vUv+texelSize*vec2(-1.0,1.0);vUv1=vUv+texelSize*vec2(0.0,1.0);vUv2=vUv+texelSize*vec2(1.0,1.0);vUv3=vUv+texelSize*vec2(-1.0,0.0);vUv4=vUv+texelSize*vec2(1.0,0.0);vUv5=vUv+texelSize*vec2(-1.0,-1.0);vUv6=vUv+texelSize*vec2(0.0,-1.0);vUv7=vUv+texelSize*vec2(1.0,-1.0);gl_Position=vec4(position.xy,1.0,1.0);}", Xe = class extends E {
	constructor() {
		super({
			name: "UpsamplingMaterial",
			uniforms: {
				inputBuffer: new O(null),
				supportBuffer: new O(null),
				texelSize: new O(new j()),
				radius: new O(.85)
			},
			blending: y,
			toneMapped: !1,
			depthWrite: !1,
			depthTest: !1,
			fragmentShader: Je,
			vertexShader: Ye
		});
	}
	set inputBuffer(e) {
		this.uniforms.inputBuffer.value = e;
	}
	set supportBuffer(e) {
		this.uniforms.supportBuffer.value = e;
	}
	get radius() {
		return this.uniforms.radius.value;
	}
	set radius(e) {
		this.uniforms.radius.value = e;
	}
	setSize(e, t) {
		this.uniforms.texelSize.value.set(1 / e, 1 / t);
	}
}, Ze = class extends L {
	constructor() {
		super("MipmapBlurPass"), this.needsSwap = !1, this.renderTarget = new M(1, 1, { depthBuffer: !1 }), this.renderTarget.texture.name = "Upsampling.Mipmap0", this.downsamplingMipmaps = [], this.upsamplingMipmaps = [], this.downsamplingMaterial = new qe(), this.upsamplingMaterial = new Xe(), this.resolution = new j();
	}
	get texture() {
		return this.renderTarget.texture;
	}
	get levels() {
		return this.downsamplingMipmaps.length;
	}
	set levels(e) {
		if (this.levels !== e) {
			let t = this.renderTarget;
			this.dispose(), this.downsamplingMipmaps = [], this.upsamplingMipmaps = [];
			for (let n = 0; n < e; ++n) {
				let e = t.clone();
				e.texture.name = "Downsampling.Mipmap" + n, this.downsamplingMipmaps.push(e);
			}
			this.upsamplingMipmaps.push(t);
			for (let n = 1, r = e - 1; n < r; ++n) {
				let e = t.clone();
				e.texture.name = "Upsampling.Mipmap" + n, this.upsamplingMipmaps.push(e);
			}
			this.setSize(this.resolution.x, this.resolution.y);
		}
	}
	get radius() {
		return this.upsamplingMaterial.radius;
	}
	set radius(e) {
		this.upsamplingMaterial.radius = e;
	}
	render(e, t, n, r, i) {
		let { scene: a, camera: o } = this, { downsamplingMaterial: s, upsamplingMaterial: c } = this, { downsamplingMipmaps: l, upsamplingMipmaps: u } = this, d = t;
		this.fullscreenMaterial = s;
		for (let t = 0, n = l.length; t < n; ++t) {
			let n = l[t];
			s.setSize(d.width, d.height), s.inputBuffer = d.texture, e.setRenderTarget(n), e.render(a, o), d = n;
		}
		this.fullscreenMaterial = c;
		for (let t = u.length - 1; t >= 0; --t) {
			let n = u[t];
			c.setSize(d.width, d.height), c.inputBuffer = d.texture, c.supportBuffer = l[t].texture, e.setRenderTarget(n), e.render(a, o), d = n;
		}
	}
	setSize(e, t) {
		let n = this.resolution;
		n.set(e, t);
		let r = n.width, i = n.height;
		for (let e = 0, t = this.downsamplingMipmaps.length; e < t; ++e) r = Math.round(r * .5), i = Math.round(i * .5), this.downsamplingMipmaps[e].setSize(r, i), e < this.upsamplingMipmaps.length && this.upsamplingMipmaps[e].setSize(r, i);
	}
	initialize(e, t, n) {
		if (n !== void 0) {
			let t = this.downsamplingMipmaps.concat(this.upsamplingMipmaps);
			for (let e of t) e.texture.type = n;
			if (n !== k) this.downsamplingMaterial.defines.FRAMEBUFFER_PRECISION_HIGH = "1", this.upsamplingMaterial.defines.FRAMEBUFFER_PRECISION_HIGH = "1";
			else if (e !== null && e.outputColorSpace === w) for (let e of t) e.texture.colorSpace = w;
		}
	}
	dispose() {
		super.dispose();
		for (let e of this.downsamplingMipmaps.concat(this.upsamplingMipmaps)) e.dispose();
	}
}, Qe = "#ifdef FRAMEBUFFER_PRECISION_HIGH\nuniform mediump sampler2D map;\n#else\nuniform lowp sampler2D map;\n#endif\nuniform float intensity;void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){outputColor=texture2D(map,uv)*intensity;}", $e = class extends q {
	constructor({ blendFunction: e = K.SCREEN, luminanceThreshold: t = 1, luminanceSmoothing: n = .03, mipmapBlur: r = !0, intensity: i = 1, radius: a = .85, levels: o = 8, kernelSize: s = J.LARGE, resolutionScale: c = .5, width: l = G.AUTO_SIZE, height: u = G.AUTO_SIZE, resolutionX: d = l, resolutionY: f = u } = {}) {
		super("BloomEffect", Qe, {
			blendFunction: e,
			uniforms: /* @__PURE__ */ new Map([["map", new O(null)], ["intensity", new O(i)]])
		}), this.renderTarget = new M(1, 1, { depthBuffer: !1 }), this.renderTarget.texture.name = "Bloom.Target", this.blurPass = new Ve({ kernelSize: s }), this.luminancePass = new We({ colorOutput: !0 }), this.luminanceMaterial.threshold = t, this.luminanceMaterial.smoothing = n, this.mipmapBlurPass = new Ze(), this.mipmapBlurPass.enabled = r, this.mipmapBlurPass.radius = a, this.mipmapBlurPass.levels = o, this.uniforms.get("map").value = r ? this.mipmapBlurPass.texture : this.renderTarget.texture;
		let p = this.resolution = new G(this, d, f, c);
		p.addEventListener("change", (e) => this.setSize(p.baseWidth, p.baseHeight));
	}
	get texture() {
		return this.mipmapBlurPass.enabled ? this.mipmapBlurPass.texture : this.renderTarget.texture;
	}
	getTexture() {
		return this.texture;
	}
	getResolution() {
		return this.resolution;
	}
	getBlurPass() {
		return this.blurPass;
	}
	getLuminancePass() {
		return this.luminancePass;
	}
	get luminanceMaterial() {
		return this.luminancePass.fullscreenMaterial;
	}
	getLuminanceMaterial() {
		return this.luminancePass.fullscreenMaterial;
	}
	get width() {
		return this.resolution.width;
	}
	set width(e) {
		this.resolution.preferredWidth = e;
	}
	get height() {
		return this.resolution.height;
	}
	set height(e) {
		this.resolution.preferredHeight = e;
	}
	get dithering() {
		return this.blurPass.dithering;
	}
	set dithering(e) {
		this.blurPass.dithering = e;
	}
	get kernelSize() {
		return this.blurPass.kernelSize;
	}
	set kernelSize(e) {
		this.blurPass.kernelSize = e;
	}
	get distinction() {
		return console.warn(this.name, "distinction was removed"), 1;
	}
	set distinction(e) {
		console.warn(this.name, "distinction was removed");
	}
	get intensity() {
		return this.uniforms.get("intensity").value;
	}
	set intensity(e) {
		this.uniforms.get("intensity").value = e;
	}
	getIntensity() {
		return this.intensity;
	}
	setIntensity(e) {
		this.intensity = e;
	}
	getResolutionScale() {
		return this.resolution.scale;
	}
	setResolutionScale(e) {
		this.resolution.scale = e;
	}
	update(e, t, n) {
		let r = this.renderTarget, i = this.luminancePass;
		i.enabled ? (i.render(e, t), this.mipmapBlurPass.enabled ? this.mipmapBlurPass.render(e, i.renderTarget) : this.blurPass.render(e, i.renderTarget, r)) : this.mipmapBlurPass.enabled ? this.mipmapBlurPass.render(e, t) : this.blurPass.render(e, t, r);
	}
	setSize(e, t) {
		let n = this.resolution;
		n.setBaseSize(e, t), this.renderTarget.setSize(n.width, n.height), this.blurPass.resolution.copy(n), this.luminancePass.setSize(e, t), this.mipmapBlurPass.setSize(e, t);
	}
	initialize(e, t, n) {
		this.blurPass.initialize(e, t, n), this.luminancePass.initialize(e, t, n), this.mipmapBlurPass.initialize(e, t, n), n !== void 0 && (this.renderTarget.texture.type = n, e !== null && e.outputColorSpace === w && (this.renderTarget.texture.colorSpace = w));
	}
}, et = class extends L {
	constructor(e, t, n = null) {
		super("RenderPass", e, t), this.needsSwap = !1, this.needsDepthBlit = !0, this.clearPass = new z(), this.overrideMaterialManager = n === null ? null : new Pe(n), this.ignoreBackground = !1, this.skipShadowMapUpdate = !1, this.selection = null;
	}
	set mainScene(e) {
		this.scene = e;
	}
	set mainCamera(e) {
		this.camera = e;
	}
	get renderToScreen() {
		return super.renderToScreen;
	}
	set renderToScreen(e) {
		super.renderToScreen = e, this.clearPass.renderToScreen = e;
	}
	get overrideMaterial() {
		let e = this.overrideMaterialManager;
		return e === null ? null : e.material;
	}
	set overrideMaterial(e) {
		let t = this.overrideMaterialManager;
		e === null ? t !== null && (t.dispose(), this.overrideMaterialManager = null) : t === null ? this.overrideMaterialManager = new Pe(e) : t.setMaterial(e);
	}
	getOverrideMaterial() {
		return this.overrideMaterial;
	}
	setOverrideMaterial(e) {
		this.overrideMaterial = e;
	}
	get clear() {
		return this.clearPass.enabled;
	}
	set clear(e) {
		this.clearPass.enabled = e;
	}
	getSelection() {
		return this.selection;
	}
	setSelection(e) {
		this.selection = e;
	}
	isBackgroundDisabled() {
		return this.ignoreBackground;
	}
	setBackgroundDisabled(e) {
		this.ignoreBackground = e;
	}
	isShadowMapDisabled() {
		return this.skipShadowMapUpdate;
	}
	setShadowMapDisabled(e) {
		this.skipShadowMapUpdate = e;
	}
	getClearPass() {
		return this.clearPass;
	}
	render(e, t, n, r, i) {
		let a = this.scene, o = this.camera, s = this.selection, c = o.layers.mask, l = a.background, u = e.shadowMap.autoUpdate, d = this.renderToScreen ? null : t;
		s !== null && o.layers.set(s.getLayer()), this.skipShadowMapUpdate && (e.shadowMap.autoUpdate = !1), (this.ignoreBackground || this.clearPass.overrideClearColor !== null) && (a.background = null), this.clearPass.enabled && this.clearPass.render(e, t), e.setRenderTarget(d), this.overrideMaterialManager === null ? e.render(a, o) : this.overrideMaterialManager.render(e, a, o), o.layers.mask = c, a.background = l, e.shadowMap.autoUpdate = u;
	}
}, Y = {
	LINEAR: 0,
	REINHARD: 1,
	REINHARD2: 2,
	REINHARD2_ADAPTIVE: 3,
	UNCHARTED2: 4,
	OPTIMIZED_CINEON: 5,
	CINEON: 5,
	ACES_FILMIC: 6,
	AGX: 7,
	NEUTRAL: 8
}, tt = "#include <packing>\n#define packFloatToRGBA(v) packDepthToRGBA(v)\n#define unpackRGBAToFloat(v) unpackRGBAToDepth(v)\nuniform lowp sampler2D luminanceBuffer0;uniform lowp sampler2D luminanceBuffer1;uniform float minLuminance;uniform float deltaTime;uniform float tau;varying vec2 vUv;void main(){float l0=unpackRGBAToFloat(texture2D(luminanceBuffer0,vUv));\n#if __VERSION__ < 300\nfloat l1=texture2DLodEXT(luminanceBuffer1,vUv,MIP_LEVEL_1X1).r;\n#else\nfloat l1=textureLod(luminanceBuffer1,vUv,MIP_LEVEL_1X1).r;\n#endif\nl0=max(minLuminance,l0);l1=max(minLuminance,l1);float adaptedLum=l0+(l1-l0)*(1.0-exp(-deltaTime*tau));gl_FragColor=(adaptedLum==1.0)?vec4(1.0):packFloatToRGBA(adaptedLum);}", nt = class extends E {
	constructor() {
		super({
			name: "AdaptiveLuminanceMaterial",
			defines: { MIP_LEVEL_1X1: "0.0" },
			uniforms: {
				luminanceBuffer0: new O(null),
				luminanceBuffer1: new O(null),
				minLuminance: new O(.01),
				deltaTime: new O(0),
				tau: new O(1)
			},
			extensions: { shaderTextureLOD: !0 },
			blending: y,
			toneMapped: !1,
			depthWrite: !1,
			depthTest: !1,
			fragmentShader: tt,
			vertexShader: R
		});
	}
	set luminanceBuffer0(e) {
		this.uniforms.luminanceBuffer0.value = e;
	}
	setLuminanceBuffer0(e) {
		this.uniforms.luminanceBuffer0.value = e;
	}
	set luminanceBuffer1(e) {
		this.uniforms.luminanceBuffer1.value = e;
	}
	setLuminanceBuffer1(e) {
		this.uniforms.luminanceBuffer1.value = e;
	}
	set mipLevel1x1(e) {
		this.defines.MIP_LEVEL_1X1 = e.toFixed(1), this.needsUpdate = !0;
	}
	setMipLevel1x1(e) {
		this.mipLevel1x1 = e;
	}
	set deltaTime(e) {
		this.uniforms.deltaTime.value = e;
	}
	setDeltaTime(e) {
		this.uniforms.deltaTime.value = e;
	}
	get minLuminance() {
		return this.uniforms.minLuminance.value;
	}
	set minLuminance(e) {
		this.uniforms.minLuminance.value = e;
	}
	getMinLuminance() {
		return this.uniforms.minLuminance.value;
	}
	setMinLuminance(e) {
		this.uniforms.minLuminance.value = e;
	}
	get adaptationRate() {
		return this.uniforms.tau.value;
	}
	set adaptationRate(e) {
		this.uniforms.tau.value = e;
	}
	getAdaptationRate() {
		return this.uniforms.tau.value;
	}
	setAdaptationRate(e) {
		this.uniforms.tau.value = e;
	}
}, rt = class extends L {
	constructor(e, { minLuminance: t = .01, adaptationRate: n = 1 } = {}) {
		super("AdaptiveLuminancePass"), this.fullscreenMaterial = new nt(), this.needsSwap = !1, this.renderTargetPrevious = new M(1, 1, {
			minFilter: v,
			magFilter: v,
			depthBuffer: !1
		}), this.renderTargetPrevious.texture.name = "Luminance.Previous";
		let r = this.fullscreenMaterial;
		r.luminanceBuffer0 = this.renderTargetPrevious.texture, r.luminanceBuffer1 = e, r.minLuminance = t, r.adaptationRate = n, this.renderTargetAdapted = this.renderTargetPrevious.clone(), this.renderTargetAdapted.texture.name = "Luminance.Adapted", this.copyPass = new Ee(this.renderTargetPrevious, !1);
	}
	get texture() {
		return this.renderTargetAdapted.texture;
	}
	getTexture() {
		return this.renderTargetAdapted.texture;
	}
	set mipLevel1x1(e) {
		this.fullscreenMaterial.mipLevel1x1 = e;
	}
	get adaptationRate() {
		return this.fullscreenMaterial.adaptationRate;
	}
	set adaptationRate(e) {
		this.fullscreenMaterial.adaptationRate = e;
	}
	render(e, t, n, r, i) {
		this.fullscreenMaterial.deltaTime = r, e.setRenderTarget(this.renderToScreen ? null : this.renderTargetAdapted), e.render(this.scene, this.camera), this.copyPass.render(e, this.renderTargetAdapted);
	}
}, it = "#include <tonemapping_pars_fragment>\nuniform float whitePoint;\n#if TONE_MAPPING_MODE == 2 || TONE_MAPPING_MODE == 3\nuniform float middleGrey;\n#if TONE_MAPPING_MODE == 3\nuniform lowp sampler2D luminanceBuffer;\n#else\nuniform float averageLuminance;\n#endif\nvec3 Reinhard2ToneMapping(vec3 color){color*=toneMappingExposure;float l=luminance(color);\n#if TONE_MAPPING_MODE == 3\nfloat lumAvg=unpackRGBAToFloat(texture2D(luminanceBuffer,vec2(0.5)));\n#else\nfloat lumAvg=averageLuminance;\n#endif\nfloat lumScaled=(l*middleGrey)/max(lumAvg,1e-6);float lumCompressed=lumScaled*(1.0+lumScaled/(whitePoint*whitePoint));lumCompressed/=(1.0+lumScaled);return clamp(lumCompressed*color,0.0,1.0);}\n#elif TONE_MAPPING_MODE == 4\n#define A 0.15\n#define B 0.50\n#define C 0.10\n#define D 0.20\n#define E 0.02\n#define F 0.30\nvec3 Uncharted2Helper(const in vec3 x){return((x*(A*x+C*B)+D*E)/(x*(A*x+B)+D*F))-E/F;}vec3 Uncharted2ToneMapping(vec3 color){color*=toneMappingExposure;return clamp(Uncharted2Helper(color)/Uncharted2Helper(vec3(whitePoint)),0.0,1.0);}\n#endif\nvoid mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){\n#if TONE_MAPPING_MODE == 2 || TONE_MAPPING_MODE == 3\noutputColor=vec4(Reinhard2ToneMapping(inputColor.rgb),inputColor.a);\n#elif TONE_MAPPING_MODE == 4\noutputColor=vec4(Uncharted2ToneMapping(inputColor.rgb),inputColor.a);\n#else\noutputColor=vec4(toneMapping(inputColor.rgb),inputColor.a);\n#endif\n}", at = class extends q {
	constructor({ blendFunction: e = K.SRC, adaptive: t = !1, mode: n = t ? Y.REINHARD2_ADAPTIVE : Y.AGX, resolution: r = 256, maxLuminance: i = 4, whitePoint: a = i, middleGrey: o = .6, minLuminance: s = .01, averageLuminance: c = 1, adaptationRate: l = 1 } = {}) {
		super("ToneMappingEffect", it, {
			blendFunction: e,
			uniforms: /* @__PURE__ */ new Map([
				["luminanceBuffer", new O(null)],
				["maxLuminance", new O(i)],
				["whitePoint", new O(a)],
				["middleGrey", new O(o)],
				["averageLuminance", new O(c)]
			])
		}), this.renderTargetLuminance = new M(1, 1, {
			minFilter: m,
			depthBuffer: !1
		}), this.renderTargetLuminance.texture.generateMipmaps = !0, this.renderTargetLuminance.texture.name = "Luminance", this.luminancePass = new We({ renderTarget: this.renderTargetLuminance }), this.adaptiveLuminancePass = new rt(this.luminancePass.texture, {
			minLuminance: s,
			adaptationRate: l
		}), this.uniforms.get("luminanceBuffer").value = this.adaptiveLuminancePass.texture, this.resolution = r, this.mode = n;
	}
	get mode() {
		return Number(this.defines.get("TONE_MAPPING_MODE"));
	}
	set mode(e) {
		if (this.mode === e) return;
		let t = C.replace(/\D+/g, "") >= 168 ? "CineonToneMapping(texel)" : "OptimizedCineonToneMapping(texel)";
		switch (this.defines.clear(), this.defines.set("TONE_MAPPING_MODE", e.toFixed(0)), e) {
			case Y.LINEAR:
				this.defines.set("toneMapping(texel)", "LinearToneMapping(texel)");
				break;
			case Y.REINHARD:
				this.defines.set("toneMapping(texel)", "ReinhardToneMapping(texel)");
				break;
			case Y.CINEON:
			case Y.OPTIMIZED_CINEON:
				this.defines.set("toneMapping(texel)", t);
				break;
			case Y.ACES_FILMIC:
				this.defines.set("toneMapping(texel)", "ACESFilmicToneMapping(texel)");
				break;
			case Y.AGX:
				this.defines.set("toneMapping(texel)", "AgXToneMapping(texel)");
				break;
			case Y.NEUTRAL:
				this.defines.set("toneMapping(texel)", "NeutralToneMapping(texel)");
				break;
			default: this.defines.set("toneMapping(texel)", "texel");
		}
		this.adaptiveLuminancePass.enabled = e === Y.REINHARD2_ADAPTIVE, this.setChanged();
	}
	getMode() {
		return this.mode;
	}
	setMode(e) {
		this.mode = e;
	}
	get whitePoint() {
		return this.uniforms.get("whitePoint").value;
	}
	set whitePoint(e) {
		this.uniforms.get("whitePoint").value = e;
	}
	get middleGrey() {
		return this.uniforms.get("middleGrey").value;
	}
	set middleGrey(e) {
		this.uniforms.get("middleGrey").value = e;
	}
	get averageLuminance() {
		return this.uniforms.get("averageLuminance").value;
	}
	set averageLuminance(e) {
		this.uniforms.get("averageLuminance").value = e;
	}
	get adaptiveLuminanceMaterial() {
		return this.adaptiveLuminancePass.fullscreenMaterial;
	}
	getAdaptiveLuminanceMaterial() {
		return this.adaptiveLuminanceMaterial;
	}
	get resolution() {
		return this.luminancePass.resolution.width;
	}
	set resolution(e) {
		let t = Math.max(0, Math.ceil(Math.log2(e))), n = 2 ** t;
		this.luminancePass.resolution.setPreferredSize(n, n), this.adaptiveLuminanceMaterial.mipLevel1x1 = t;
	}
	getResolution() {
		return this.resolution;
	}
	setResolution(e) {
		this.resolution = e;
	}
	get adaptive() {
		return this.mode === Y.REINHARD2_ADAPTIVE;
	}
	set adaptive(e) {
		this.mode = e ? Y.REINHARD2_ADAPTIVE : Y.REINHARD2;
	}
	get adaptationRate() {
		return this.adaptiveLuminanceMaterial.adaptationRate;
	}
	set adaptationRate(e) {
		this.adaptiveLuminanceMaterial.adaptationRate = e;
	}
	get distinction() {
		return console.warn(this.name, "distinction was removed."), 1;
	}
	set distinction(e) {
		console.warn(this.name, "distinction was removed.");
	}
	update(e, t, n) {
		this.adaptiveLuminancePass.enabled && (this.luminancePass.render(e, t), this.adaptiveLuminancePass.render(e, null, null, n));
	}
	initialize(e, t, n) {
		this.adaptiveLuminancePass.initialize(e, t, n);
	}
}, ot = "#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#define packFloatToRGBA(v) packDepthToRGBA(v)\n#define unpackRGBAToFloat(v) unpackRGBAToDepth(v)\n#ifdef FRAMEBUFFER_PRECISION_HIGH\nuniform mediump sampler2D inputBuffer;\n#else\nuniform lowp sampler2D inputBuffer;\n#endif\n#if DEPTH_PACKING == 3201\nuniform lowp sampler2D depthBuffer;\n#elif defined(GL_FRAGMENT_PRECISION_HIGH)\nuniform highp sampler2D depthBuffer;\n#else\nuniform mediump sampler2D depthBuffer;\n#endif\nuniform vec2 resolution;uniform vec2 texelSize;uniform float cameraNear;uniform float cameraFar;uniform float aspect;uniform float time;varying vec2 vUv;vec4 sRGBToLinear(const in vec4 value){return vec4(mix(pow(value.rgb*0.9478672986+vec3(0.0521327014),vec3(2.4)),value.rgb*0.0773993808,vec3(lessThanEqual(value.rgb,vec3(0.04045)))),value.a);}float readDepth(const in vec2 uv){\n#if DEPTH_PACKING == 3201\nfloat depth=unpackRGBAToDepth(texture2D(depthBuffer,uv));\n#else\nfloat depth=texture2D(depthBuffer,uv).r;\n#endif\n#if defined(USE_LOGARITHMIC_DEPTH_BUFFER) || defined(LOG_DEPTH)\nfloat d=pow(2.0,depth*log2(cameraFar+1.0))-1.0;float a=cameraFar/(cameraFar-cameraNear);float b=cameraFar*cameraNear/(cameraNear-cameraFar);depth=a+b/d;\n#elif defined(USE_REVERSED_DEPTH_BUFFER)\ndepth=1.0-depth;\n#endif\nreturn depth;}float getViewZ(const in float depth){\n#ifdef PERSPECTIVE_CAMERA\nreturn perspectiveDepthToViewZ(depth,cameraNear,cameraFar);\n#else\nreturn orthographicDepthToViewZ(depth,cameraNear,cameraFar);\n#endif\n}vec3 RGBToHCV(const in vec3 RGB){vec4 P=mix(vec4(RGB.bg,-1.0,2.0/3.0),vec4(RGB.gb,0.0,-1.0/3.0),step(RGB.b,RGB.g));vec4 Q=mix(vec4(P.xyw,RGB.r),vec4(RGB.r,P.yzx),step(P.x,RGB.r));float C=Q.x-min(Q.w,Q.y);float H=abs((Q.w-Q.y)/(6.0*C+EPSILON)+Q.z);return vec3(H,C,Q.x);}vec3 RGBToHSL(const in vec3 RGB){vec3 HCV=RGBToHCV(RGB);float L=HCV.z-HCV.y*0.5;float S=HCV.y/(1.0-abs(L*2.0-1.0)+EPSILON);return vec3(HCV.x,S,L);}vec3 HueToRGB(const in float H){float R=abs(H*6.0-3.0)-1.0;float G=2.0-abs(H*6.0-2.0);float B=2.0-abs(H*6.0-4.0);return clamp(vec3(R,G,B),0.0,1.0);}vec3 HSLToRGB(const in vec3 HSL){vec3 RGB=HueToRGB(HSL.x);float C=(1.0-abs(2.0*HSL.z-1.0))*HSL.y;return(RGB-0.5)*C+HSL.z;}FRAGMENT_HEAD void main(){FRAGMENT_MAIN_UV vec4 color0=texture2D(inputBuffer,UV);vec4 color1=vec4(0.0);FRAGMENT_MAIN_IMAGE color0.a=clamp(color0.a,0.0,1.0);gl_FragColor=color0;\n#ifdef ENCODE_OUTPUT\n#include <colorspace_fragment>\n#endif\n#include <dithering_fragment>\n}", st = "uniform vec2 resolution;uniform vec2 texelSize;uniform float cameraNear;uniform float cameraFar;uniform float aspect;uniform float time;varying vec2 vUv;VERTEX_HEAD void main(){vUv=position.xy*0.5+0.5;VERTEX_MAIN_SUPPORT gl_Position=vec4(position.xy,1.0,1.0);}", ct = class extends E {
	constructor(e, t, n, r, i = !1) {
		super({
			name: "EffectMaterial",
			defines: {
				THREE_REVISION: C.replace(/\D+/g, ""),
				DEPTH_PACKING: "0",
				ENCODE_OUTPUT: "1"
			},
			uniforms: {
				inputBuffer: new O(null),
				depthBuffer: new O(null),
				resolution: new O(new j()),
				texelSize: new O(new j()),
				cameraNear: new O(.3),
				cameraFar: new O(1e3),
				aspect: new O(1),
				time: new O(0)
			},
			blending: y,
			toneMapped: !1,
			depthWrite: !1,
			depthTest: !1,
			dithering: i
		}), e && this.setShaderParts(e), t && this.setDefines(t), n && this.setUniforms(n), this.copyCameraSettings(r);
	}
	set inputBuffer(e) {
		this.uniforms.inputBuffer.value = e;
	}
	setInputBuffer(e) {
		this.uniforms.inputBuffer.value = e;
	}
	get depthBuffer() {
		return this.uniforms.depthBuffer.value;
	}
	set depthBuffer(e) {
		this.uniforms.depthBuffer.value = e;
	}
	get depthPacking() {
		return Number(this.defines.DEPTH_PACKING);
	}
	set depthPacking(e) {
		this.defines.DEPTH_PACKING = e.toFixed(0), this.needsUpdate = !0;
	}
	setDepthBuffer(e, t = r) {
		this.depthBuffer = e, this.depthPacking = t;
	}
	setShaderData(e) {
		this.setShaderParts(e.shaderParts), this.setDefines(e.defines), this.setUniforms(e.uniforms), this.setExtensions(e.extensions);
	}
	setShaderParts(e) {
		return this.fragmentShader = ot.replace(H.FRAGMENT_HEAD, e.get(H.FRAGMENT_HEAD) || "").replace(H.FRAGMENT_MAIN_UV, e.get(H.FRAGMENT_MAIN_UV) || "").replace(H.FRAGMENT_MAIN_IMAGE, e.get(H.FRAGMENT_MAIN_IMAGE) || ""), this.vertexShader = st.replace(H.VERTEX_HEAD, e.get(H.VERTEX_HEAD) || "").replace(H.VERTEX_MAIN_SUPPORT, e.get(H.VERTEX_MAIN_SUPPORT) || ""), this.needsUpdate = !0, this;
	}
	setDefines(e) {
		for (let t of e.entries()) this.defines[t[0]] = t[1];
		return this.needsUpdate = !0, this;
	}
	setUniforms(e) {
		for (let t of e.entries()) this.uniforms[t[0]] = t[1];
		return this;
	}
	setExtensions(e) {
		this.extensions = {};
		for (let t of e) this.extensions[t] = !0;
		return this;
	}
	get encodeOutput() {
		return this.defines.ENCODE_OUTPUT !== void 0;
	}
	set encodeOutput(e) {
		this.encodeOutput !== e && (e ? this.defines.ENCODE_OUTPUT = "1" : delete this.defines.ENCODE_OUTPUT, this.needsUpdate = !0);
	}
	isOutputEncodingEnabled(e) {
		return this.encodeOutput;
	}
	setOutputEncodingEnabled(e) {
		this.encodeOutput = e;
	}
	get time() {
		return this.uniforms.time.value;
	}
	set time(e) {
		this.uniforms.time.value = e;
	}
	setDeltaTime(e) {
		this.uniforms.time.value += e;
	}
	adoptCameraSettings(e) {
		this.copyCameraSettings(e);
	}
	copyCameraSettings(e) {
		e && (this.uniforms.cameraNear.value = e.near, this.uniforms.cameraFar.value = e.far, e instanceof S ? this.defines.PERSPECTIVE_CAMERA = "1" : delete this.defines.PERSPECTIVE_CAMERA, this.needsUpdate = !0);
	}
	setSize(e, t) {
		let n = this.uniforms;
		n.resolution.value.set(e, t), n.texelSize.value.set(1 / e, 1 / t), n.aspect.value = e / t;
	}
	static get Section() {
		return H;
	}
};
Number(C.replace(/\D+/g, ""));
var X = 255 / 256;
new Float32Array([
	X / 256 ** 3,
	X / 256 ** 2,
	X / 256,
	X
]), new Float32Array([
	X,
	X / 256,
	X / 256 ** 2,
	1 / 256 ** 3
]);
function lt(e, t, n) {
	for (let r of t) {
		let t = "$1" + e + r.charAt(0).toUpperCase() + r.slice(1), i = RegExp("([^\\.])(\\b" + r + "\\b)", "g");
		for (let e of n.entries()) e[1] !== null && n.set(e[0], e[1].replace(i, t));
	}
}
function ut(e, t, n) {
	let r = t.getFragmentShader(), i = t.getVertexShader(), a = r !== void 0 && /mainImage/.test(r), o = r !== void 0 && /mainUv/.test(r);
	if (n.attributes |= t.getAttributes(), r === void 0) throw Error(`Missing fragment shader (${t.name})`);
	if (o && (n.attributes & V.CONVOLUTION) !== 0) throw Error(`Effects that transform UVs are incompatible with convolution effects (${t.name})`);
	if (!a && !o) throw Error(`Could not find mainImage or mainUv function (${t.name})`);
	{
		let s = /\w+\s+(\w+)\([\w\s,]*\)\s*{/g, c = n.shaderParts, l = c.get(H.FRAGMENT_HEAD) || "", u = c.get(H.FRAGMENT_MAIN_UV) || "", d = c.get(H.FRAGMENT_MAIN_IMAGE) || "", f = c.get(H.VERTEX_HEAD) || "", p = c.get(H.VERTEX_MAIN_SUPPORT) || "", m = /* @__PURE__ */ new Set(), h = /* @__PURE__ */ new Set();
		if (o && (u += `	${e}MainUv(UV);
`, n.uvTransformation = !0), i !== null && /mainSupport/.test(i)) {
			let t = /mainSupport *\([\w\s]*?uv\s*?\)/.test(i);
			p += `	${e}MainSupport(`, p += t ? "vUv);\n" : ");\n";
			for (let e of i.matchAll(/(?:varying\s+\w+\s+([\S\s]*?);)/g)) for (let t of e[1].split(/\s*,\s*/)) n.varyings.add(t), m.add(t), h.add(t);
			for (let e of i.matchAll(s)) h.add(e[1]);
		}
		for (let e of r.matchAll(s)) h.add(e[1]);
		for (let e of t.defines.keys()) h.add(e.replace(/\([\w\s,]*\)/g, ""));
		for (let e of t.uniforms.keys()) h.add(e);
		h.delete("while"), h.delete("for"), h.delete("if"), t.uniforms.forEach((t, r) => n.uniforms.set(e + r.charAt(0).toUpperCase() + r.slice(1), t)), t.defines.forEach((t, r) => n.defines.set(e + r.charAt(0).toUpperCase() + r.slice(1), t));
		let g = /* @__PURE__ */ new Map([["fragment", r], ["vertex", i]]);
		lt(e, h, n.defines), lt(e, h, g), r = g.get("fragment"), i = g.get("vertex");
		let _ = t.blendMode;
		if (n.blendModes.set(_.blendFunction, _), a) {
			t.inputColorSpace !== null && t.inputColorSpace !== n.colorSpace && (d += t.inputColorSpace === w ? "color0 = sRGBTransferOETF(color0);\n	" : "color0 = sRGBToLinear(color0);\n	"), t.outputColorSpace === b ? t.inputColorSpace !== null && (n.colorSpace = t.inputColorSpace) : n.colorSpace = t.outputColorSpace, d += `${e}MainImage(color0, UV, `, (n.attributes & V.DEPTH) !== 0 && /MainImage *\([\w\s,]*?depth[\w\s,]*?\)/.test(r) && (d += "depth, ", n.readDepth = !0), d += "color1);\n	";
			let i = e + "BlendOpacity";
			n.uniforms.set(i, _.opacity), d += `color0 = blend${_.blendFunction}(color0, color1, ${i});

	`, l += `uniform float ${i};

`;
		}
		if (l += r + "\n", i !== null && (f += i + "\n"), c.set(H.FRAGMENT_HEAD, l), c.set(H.FRAGMENT_MAIN_UV, u), c.set(H.FRAGMENT_MAIN_IMAGE, d), c.set(H.VERTEX_HEAD, f), c.set(H.VERTEX_MAIN_SUPPORT, p), t.extensions !== null) for (let e of t.extensions) n.extensions.add(e);
	}
}
var dt = class extends L {
	constructor(e, ...t) {
		super("EffectPass"), this.fullscreenMaterial = new ct(null, null, null, e), this.listener = (e) => this.handleEvent(e), this.effects = [], this.setEffects(t), this.skipRendering = !1, this.minTime = 1, this.maxTime = 1e400, this.timeScale = 1;
	}
	set mainScene(e) {
		for (let t of this.effects) t.mainScene = e;
	}
	set mainCamera(e) {
		this.fullscreenMaterial.copyCameraSettings(e);
		for (let t of this.effects) t.mainCamera = e;
	}
	get encodeOutput() {
		return this.fullscreenMaterial.encodeOutput;
	}
	set encodeOutput(e) {
		this.fullscreenMaterial.encodeOutput = e;
	}
	get dithering() {
		return this.fullscreenMaterial.dithering;
	}
	set dithering(e) {
		let t = this.fullscreenMaterial;
		t.dithering = e, t.needsUpdate = !0;
	}
	setEffects(e) {
		for (let e of this.effects) e.removeEventListener("change", this.listener);
		this.effects = e.sort((e, t) => t.attributes - e.attributes);
		for (let e of this.effects) e.addEventListener("change", this.listener);
	}
	updateMaterial() {
		let e = new Ne(), t = 0;
		for (let n of this.effects) if (n.blendMode.blendFunction === K.DST) e.attributes |= n.getAttributes() & V.DEPTH;
		else if ((e.attributes & n.getAttributes() & V.CONVOLUTION) !== 0) throw Error(`Convolution effects cannot be merged (${n.name})`);
		else ut("e" + t++, n, e);
		let n = e.shaderParts.get(H.FRAGMENT_HEAD), r = e.shaderParts.get(H.FRAGMENT_MAIN_IMAGE), i = e.shaderParts.get(H.FRAGMENT_MAIN_UV), a = /\bblend\b/g;
		for (let t of e.blendModes.values()) n += t.getShaderCode().replace(a, `blend${t.blendFunction}`) + "\n";
		(e.attributes & V.DEPTH) === 0 ? this.needsDepthTexture = !1 : (e.readDepth && (r = "float depth = readDepth(UV);\n\n	" + r), this.needsDepthTexture = this.getDepthTexture() === null), e.colorSpace === w && (r += "color0 = sRGBToLinear(color0);\n	"), e.uvTransformation ? (i = "vec2 transformedUv = vUv;\n" + i, e.defines.set("UV", "transformedUv")) : e.defines.set("UV", "vUv"), e.shaderParts.set(H.FRAGMENT_HEAD, n), e.shaderParts.set(H.FRAGMENT_MAIN_IMAGE, r), e.shaderParts.set(H.FRAGMENT_MAIN_UV, i);
		for (let [t, n] of e.shaderParts) n !== null && e.shaderParts.set(t, n.trim().replace(/^#/, "\n#"));
		this.skipRendering = t === 0, this.needsSwap = !this.skipRendering, this.fullscreenMaterial.setShaderData(e);
	}
	recompile() {
		this.updateMaterial();
	}
	getDepthTexture() {
		return this.fullscreenMaterial.depthBuffer;
	}
	setDepthTexture(e, t = r) {
		this.fullscreenMaterial.depthBuffer = e, this.fullscreenMaterial.depthPacking = t;
		for (let n of this.effects) n.setDepthTexture(e, t);
	}
	render(e, t, n, r, i) {
		for (let n of this.effects) n.update(e, t, r);
		if (!this.skipRendering || this.renderToScreen) {
			let i = this.fullscreenMaterial;
			i.inputBuffer = t.texture, i.time += r * this.timeScale, e.setRenderTarget(this.renderToScreen ? null : n), e.render(this.scene, this.camera);
		}
	}
	setSize(e, t) {
		this.fullscreenMaterial.setSize(e, t);
		for (let n of this.effects) n.setSize(e, t);
	}
	initialize(e, t, n) {
		this.renderer = e;
		for (let r of this.effects) r.initialize(e, t, n);
		this.updateMaterial(), n !== void 0 && n !== k && (this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH = "1");
	}
	dispose() {
		super.dispose();
		for (let e of this.effects) e.removeEventListener("change", this.listener), e.dispose();
	}
	handleEvent(e) {
		e.type === "change" && this.recompile();
	}
};
new Float32Array([
	0,
	0,
	0
]), new Float32Array([
	1,
	0,
	0
]), new Float32Array([
	1,
	1,
	0
]), new Float32Array([
	1,
	1,
	1
]), new Float32Array([
	0,
	0,
	0
]), new Float32Array([
	1,
	0,
	0
]), new Float32Array([
	1,
	0,
	1
]), new Float32Array([
	1,
	1,
	1
]), new Float32Array([
	0,
	0,
	0
]), new Float32Array([
	0,
	0,
	1
]), new Float32Array([
	1,
	0,
	1
]), new Float32Array([
	1,
	1,
	1
]), new Float32Array([
	0,
	0,
	0
]), new Float32Array([
	0,
	1,
	0
]), new Float32Array([
	1,
	1,
	0
]), new Float32Array([
	1,
	1,
	1
]), new Float32Array([
	0,
	0,
	0
]), new Float32Array([
	0,
	1,
	0
]), new Float32Array([
	0,
	1,
	1
]), new Float32Array([
	1,
	1,
	1
]), new Float32Array([
	0,
	0,
	0
]), new Float32Array([
	0,
	0,
	1
]), new Float32Array([
	0,
	1,
	1
]), new Float32Array([
	1,
	1,
	1
]), new Float32Array([
	0,
	-.25,
	.25,
	-.125,
	.125,
	-.375,
	.375
]), new Float32Array([0, 0]), new Float32Array([.25, -.25]), new Float32Array([-.25, .25]), new Float32Array([.125, -.125]), new Float32Array([-.125, .125]), new Uint8Array([0, 0]), new Uint8Array([3, 0]), new Uint8Array([0, 3]), new Uint8Array([3, 3]), new Uint8Array([1, 0]), new Uint8Array([4, 0]), new Uint8Array([1, 3]), new Uint8Array([4, 3]), new Uint8Array([0, 1]), new Uint8Array([3, 1]), new Uint8Array([0, 4]), new Uint8Array([3, 4]), new Uint8Array([1, 1]), new Uint8Array([4, 1]), new Uint8Array([1, 4]), new Uint8Array([4, 4]), new Uint8Array([0, 0]), new Uint8Array([1, 0]), new Uint8Array([0, 2]), new Uint8Array([1, 2]), new Uint8Array([2, 0]), new Uint8Array([3, 0]), new Uint8Array([2, 2]), new Uint8Array([3, 2]), new Uint8Array([0, 1]), new Uint8Array([1, 1]), new Uint8Array([0, 3]), new Uint8Array([1, 3]), new Uint8Array([2, 1]), new Uint8Array([3, 1]), new Uint8Array([2, 3]), new Uint8Array([3, 3]), Q(0, 0, 0, 0), new Float32Array([
	0,
	0,
	0,
	0
]), Q(0, 0, 0, 1), new Float32Array([
	0,
	0,
	0,
	1
]), Q(0, 0, 1, 0), new Float32Array([
	0,
	0,
	1,
	0
]), Q(0, 0, 1, 1), new Float32Array([
	0,
	0,
	1,
	1
]), Q(0, 1, 0, 0), new Float32Array([
	0,
	1,
	0,
	0
]), Q(0, 1, 0, 1), new Float32Array([
	0,
	1,
	0,
	1
]), Q(0, 1, 1, 0), new Float32Array([
	0,
	1,
	1,
	0
]), Q(0, 1, 1, 1), new Float32Array([
	0,
	1,
	1,
	1
]), Q(1, 0, 0, 0), new Float32Array([
	1,
	0,
	0,
	0
]), Q(1, 0, 0, 1), new Float32Array([
	1,
	0,
	0,
	1
]), Q(1, 0, 1, 0), new Float32Array([
	1,
	0,
	1,
	0
]), Q(1, 0, 1, 1), new Float32Array([
	1,
	0,
	1,
	1
]), Q(1, 1, 0, 0), new Float32Array([
	1,
	1,
	0,
	0
]), Q(1, 1, 0, 1), new Float32Array([
	1,
	1,
	0,
	1
]), Q(1, 1, 1, 0), new Float32Array([
	1,
	1,
	1,
	0
]), Q(1, 1, 1, 1), new Float32Array([
	1,
	1,
	1,
	1
]);
function Z(e, t, n) {
	return e + (t - e) * n;
}
function Q(e, t, n, r) {
	return Z(Z(e, t, .75), Z(n, r, .75), .875);
}
// src/pipeline.ts
var $ = {
	bloom: {
		intensity: .06,
		threshold: 2.2,
		smoothing: .1
	},
	maxDpr: {
		desktop: 2,
		mobile: 1.5
	},
	multisampling: {
		desktop: 4,
		mobile: 2
	},
	floorHeight: 3.5
};
function ft(t, n, r, i) {
	let a = new e.WebGLRenderer({
		canvas: t,
		alpha: !0,
		antialias: !1,
		premultipliedAlpha: !0,
		powerPreference: "high-performance"
	});
	a.setClearColor(0, 0);
	let o = i ? $.maxDpr.mobile : $.maxDpr.desktop, s = new Me(a, {
		frameBufferType: e.HalfFloatType,
		alpha: !0,
		multisampling: i ? $.multisampling.mobile : $.multisampling.desktop
	});
	s.addPass(new et(n, r));
	let c = new $e({
		mipmapBlur: !0,
		intensity: $.bloom.intensity,
		luminanceThreshold: $.bloom.threshold,
		luminanceSmoothing: $.bloom.smoothing
	}), l = new e.Uniform(I.exposure), u = new q("Exposure", "uniform float exposure;\nvoid mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) { outputColor = vec4(inputColor.rgb * exposure, inputColor.a); }", { uniforms: /* @__PURE__ */ new Map([["exposure", l]]) });
	s.addPass(new dt(r, u, c, new at({ mode: Y.ACES_FILMIC })));
	let d = 0, f = 0, p = 0;
	return {
		renderer: a,
		composer: s,
		exposure: l,
		setSize(e, t, n = 1) {
			let r = Math.min(o, window.devicePixelRatio || 1) * n;
			return e === d && t === f && Math.abs(r - p) < .01 ? !1 : (d = e, f = t, p = r, a.setPixelRatio(r), a.setSize(e, t, !1), s.setSize(e, t, !1), !0);
		},
		render() {
			s.render();
		}
	};
}
export { fe as AO, $ as LOOK, I as TOWER, ye as addLook, ft as createPipeline, ve as loadTower, P as lookNight, oe as lookTime, _e as prefetchTower };
