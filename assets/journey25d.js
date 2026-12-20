import * as e from "three";
// src/journey25d/parallax.ts
var t = "\nvarying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }\n", n = "\nprecision highp float;\nvarying vec2 vUv;\nuniform sampler2D tImg, tDepth;\nuniform vec2 uScreen, uImg;           // pixel sizes\nuniform vec2 uShift, uPan;\nuniform float uZoom, uDolly, uHeight, uFocus, uTime, uWater, uAlpha, uMix, uGrade, uWarm;\nuniform vec2 uMaskC;      // screen point the reveal grows from\nuniform float uMaskOn;\nuniform float uVfx;      // finishing pass: progressive blur, highlight glow, edge fringe, grain (0 = off)\nuniform float uMobilePanX; uniform float uMobileDropY; uniform float uDeskDrop; // this shot's own recentring (the source picture isn't centred on the building)\n\nfloat D(vec2 s) { return texture2D(tDepth, s).r; }\n\n// screen uv → picture uv for a surface at depth h\nvec2 project(vec2 p, float h) {\n  float sa = uScreen.x / uScreen.y, ia = uImg.x / uImg.y;\n  vec2 cover = sa > ia ? vec2(1.0, ia / sa) : vec2(sa / ia, 1.0);   // fraction of the picture visible\n  float rel = h - uFocus;\n  float z = uZoom * (1.0 + uDolly * rel);\n  vec2 q = (p - 0.5 - uShift * rel * uHeight * 4.0) / z;            // centred, shifted, zoomed\n  vec2 room = (1.0 - cover / uZoom) * 0.5;                          // spare picture around the frame\n  // on a narrow phone screen there's much more spare picture than on desktop, and the authored pan\n  // was tuned for a wide screen; fade it out for a per-shot mobile recentring instead, as the screen\n  // narrows, so the building itself stays centred rather than the picture's own midpoint\n  float mobileT = 1.0 - smoothstep(0.5, 1.0, sa);\n  vec2 pan = mix(uPan, vec2(uMobilePanX, uPan.y), mobileT);\n  return 0.5 + q * cover + pan * room + vec2(0.0, uMobileDropY * mobileT + uDeskDrop);\n}\n\nvec2 march(vec2 p) {\n  const int N = 48;\n  vec2 s = project(p, 1.0);\n  float prevH = 1.0, prevD = D(s) - 1.0;\n  for (int i = 1; i <= N; i++) {\n    float h = 1.0 - float(i) / float(N);\n    vec2 si = project(p, h);\n    float d = D(si) - h;\n    if (d >= 0.0) {\n      // refine between the last two steps\n      float k = prevD / (prevD - d);\n      return project(p, mix(prevH, h, clamp(k, 0.0, 1.0)));\n    }\n    prevH = h; prevD = d; s = si;\n  }\n  return s;\n}\n\nvec3 rgb2hsv(vec3 c) {\n  vec4 K = vec4(0.0, -1.0/3.0, 2.0/3.0, -1.0);\n  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));\n  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));\n  float d = q.x - min(q.w, q.y);\n  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + 1e-10)), d / (q.x + 1e-10), q.x);\n}\nfloat hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);\n  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }\n\nvec2 gS;\nvec3 shade(vec2 p) {\n  vec2 s = march(p);\n  gS = s;\n  vec3 col = texture2D(tImg, s).rgb;\n  if (uVfx > 0.0) {\n    // edge colour fringe: red and blue split a touch toward the corners only\n    vec2 v = p - 0.5;\n    vec2 off = v * dot(v, v) * 2.2 / uImg * uImg.x / 900.0 * uVfx;\n    col.r = texture2D(tImg, s + off).r;\n    col.b = texture2D(tImg, s - off).b;\n  }\n  if (uWater > 0.0) {\n    vec3 hsv = rgb2hsv(col);\n    float m = smoothstep(0.06, 0.02, abs(hsv.x - 0.5)) * smoothstep(0.28, 0.45, hsv.y) * smoothstep(0.3, 0.5, hsv.z) * uWater;\n    if (m > 0.001) {\n      vec2 w = s * uImg / 18.0;\n      vec2 off = vec2(noise(w + uTime * 0.35) - 0.5, noise(w * 1.3 - uTime * 0.3 + 7.0) - 0.5) * 0.004;\n      vec3 rip = texture2D(tImg, s + off).rgb;\n      float glint = pow(noise(s * uImg / 6.0 + vec2(uTime * 0.6, -uTime * 0.4)), 14.0) * 1.6;\n      col = mix(col, rip + glint * vec3(1.0, 0.95, 0.85), m);\n    }\n  }\n  return col;\n}\n\nvoid main() {\n  vec3 col = shade(vUv);\n  if (uVfx > 0.0) {\n    float sa = uScreen.x / uScreen.y, ia = uImg.x / uImg.y;\n    vec2 cover = sa > ia ? vec2(1.0, ia / sa) : vec2(sa / ia, 1.0);\n    vec2 px = cover / (uZoom * uScreen);   // one screen pixel, in picture uv\n    // progressive blur: sharp in the middle, softening toward the top and bottom edges\n    float pb = (smoothstep(0.84, 1.0, vUv.y) * 5.0 + smoothstep(0.24, 0.0, vUv.y) * 5.0) * uVfx;\n    if (pb > 0.4) {\n      vec3 acc = col;\n      for (int i = 0; i < 6; i++) {\n        float a = float(i) * 1.0472 + 0.3;\n        float rr = (i < 3 ? 0.5 : 1.0) * pb;\n        acc += texture2D(tImg, gS + vec2(cos(a), sin(a)) * rr * px).rgb;\n      }\n      col = mix(col, acc / 7.0, smoothstep(0.4, 2.5, pb));\n    }\n    // highlight glow: only the bright lights bloom, midtones stay clean\n    vec3 glow = vec3(0.0);\n    for (int i = 0; i < 4; i++) {\n      float a = float(i) * 1.5708;\n      vec3 c = texture2D(tImg, gS + vec2(cos(a), sin(a)) * 9.0 * px).rgb;\n      glow += max(c - 0.72, 0.0);\n    }\n    col += glow / 4.0 * 0.9 * uVfx;\n  }\n  // optional light grade (uGrade 0 = the render exactly as delivered)\n  float l = dot(col, vec3(0.299, 0.587, 0.114));\n  vec3 graded = mix(col * vec3(0.97, 0.99, 1.03), col * vec3(1.03, 1.0, 0.96), smoothstep(0.2, 0.8, l));\n  col = mix(col, graded, uGrade);\n  // \"relight\" toward sunset for daytime renders: warm the whole frame, deepen it a touch\n  col = mix(col, col * vec3(1.1, 0.97, 0.8) * 0.94 + vec3(0.025, 0.01, 0.0), uWarm);\n  // dust specks drifting up\n  vec2 g = vUv * vec2(uScreen.x / uScreen.y, 1.0) * 7.0 + vec2(0.0, -uTime * 0.05);\n  vec2 cell = floor(g); vec2 f = fract(g) - 0.5;\n  float r = hash(cell);\n  vec2 c = vec2(hash(cell + 3.1), hash(cell + 7.7)) - 0.5;\n  float dust = r > 0.82 ? smoothstep(0.06, 0.0, length(f - c * 0.6)) * (0.25 + 0.25 * sin(uTime * 1.5 + r * 30.0)) : 0.0;\n  col += dust * vec3(1.0, 0.85, 0.6) * 0.5;\n  // film grain, fine and light\n  col += (hash(floor(vUv * uScreen * 0.6) + fract(uTime * 11.3) * 91.0) - 0.5) * 0.028 * uVfx;\n  // vignette\n  vec2 v = vUv - 0.5;\n  col *= 1.0 - dot(v, v) * 0.35;\n  // depth dissolve into this shot: the far city arrives first, the near building last, with a soft noisy edge\n  float a = uAlpha;\n  if (uMix < 0.999) {\n    if (uMaskOn > 0.5) {\n      // grow outward from the anchor: the matched object changes first, the edges last\n      float r = length((vUv - uMaskC) * vec2(uScreen.x / uScreen.y, 1.0)) / 1.05;\n      r += (noise(vUv * 7.0) - 0.5) * 0.08 + (texture2D(tDepth, gS).r - 0.5) * 0.06;\n      a *= smoothstep(0.0, 1.0, clamp((uMix * 1.3 - r) / 0.3, 0.0, 1.0));\n    } else {\n      float d = texture2D(tDepth, gS).r + (noise(vUv * 9.0) - 0.5) * 0.18;\n      a *= smoothstep(0.0, 1.0, clamp((uMix * 1.5 - d * 0.5) / 0.5 + 0.0, 0.0, 1.0));\n    }\n  }\n  gl_FragColor = vec4(col, a);\n}\n", r = (e, t, n) => e + (t - e) * n, i = (e) => e * e * (3 - 2 * e);
// v52 (12 Dec, Adewale): desktop-only camera keys (a shot may carry "deskKeys"); phones keep their own "keys"
var DESK = matchMedia("(min-width: 861px)");
// 20 Dec: short laptops (about 650-780 tall) frame shot 1 whole via "shortKeys"; every other screen is unchanged
var SHORT = matchMedia("(min-width: 900px) and (max-height: 820px)");
function a(e, t) {
	let n = DESK.matches && (SHORT.matches && e.shortKeys || e.deskKeys) || e.keys;
	if (t <= n[0].t) return n[0].cam;
	for (let e = 0; e < n.length - 1; e++) {
		let a = n[e], o = n[e + 1];
		if (t <= o.t) {
			let e = (t - a.t) / (o.t - a.t), n = o.ease ?? "io", s = n === "lin" ? e : n === "in" ? e * e : n === "out" ? 1 - (1 - e) * (1 - e) : i(e);
			return {
				shift: [r(a.cam.shift[0], o.cam.shift[0], s), r(a.cam.shift[1], o.cam.shift[1], s)],
				pan: [r(a.cam.pan[0], o.cam.pan[0], s), r(a.cam.pan[1], o.cam.pan[1], s)],
				zoom: r(a.cam.zoom, o.cam.zoom, s),
				dolly: r(a.cam.dolly, o.cam.dolly, s)
			};
		}
	}
	return n[n.length - 1].cam;
}
function o(r, i, k = 0) {
	let o = new e.TextureLoader(), s = {
		tImg: { value: null },
		tDepth: { value: null },
		uScreen: { value: i },
		uImg: { value: new e.Vector2(1, 1) },
		uShift: { value: new e.Vector2() },
		uPan: { value: new e.Vector2() },
		uZoom: { value: 1 },
		uDolly: { value: 0 },
		uHeight: { value: r.height },
		uFocus: { value: r.focus },
		uTime: { value: 0 },
		uWater: { value: r.water ?? 0 },
		uAlpha: { value: 1 },
		uMix: { value: 1 },
		uGrade: { value: r.grade ?? .35 },
		uWarm: { value: r.warm ?? 0 },
		uMaskC: { value: new e.Vector2(.5, .5) },
		uMaskOn: { value: 0 },
		uVfx: { value: new URLSearchParams(location.search).get("vfx") === "0" ? 0 : 1 },
		uMobilePanX: { value: r.mobilePanX ?? 0 },
		uMobileDropY: { value: r.mobileDropY ?? 0 },
		uDeskDrop: { value: 0 }
	}, c = (t) => new Promise((n, r) => o.load(t, (t) => {
		t.colorSpace = e.NoColorSpace, t.minFilter = e.LinearFilter, t.generateMipmaps = !1, t.wrapS = t.wrapT = e.ClampToEdgeWrapping, n(t);
	}, void 0, r)), l = async (e, t = 0) => {
		try {
			return await c(e);
		} catch (n) {
			if (t >= 5) throw n;
			return await new Promise((e) => setTimeout(e, 500 * (t + 1))), l(e, t + 1);
		}
	}, u = (k ? GATE : Promise.resolve()).then(() => Promise.all([l(r.image), l(r.depth)])).then(([e, t]) => {   // v71: the first shot loads alone, the rest after it
		s.tImg.value = e, s.tDepth.value = t;
		let n = e.image;
		s.uImg.value.set(n.naturalWidth || n.width, n.naturalHeight || n.height);
	}), d = new e.ShaderMaterial({
		vertexShader: t,
		fragmentShader: n,
		uniforms: s,
		transparent: !0,
		depthTest: !1,
		depthWrite: !1
	}), f = new e.Mesh(new e.PlaneGeometry(2, 2), d);
	return f.frustumCulled = !1, {
		mesh: f,
		ready: u,
		set(e, t, n, i = 0) {
			let o = a(r, e);
			s.uShift.value.set(o.shift[0], o.shift[1]), s.uPan.value.set(o.pan[0], Math.max(-1, Math.min(1, o.pan[1] + i))), s.uZoom.value = o.zoom, s.uDeskDrop.value = SHORT.matches && DESK.matches && r.shortDrop ? r.shortDrop * (1 - Math.min(1, e)) : 0, s.uDolly.value = o.dolly, s.uTime.value = t, s.uAlpha.value = 1, s.uMix.value = n, r.maskFrom && (s.uMaskOn.value = 1, s.uMaskC.value.set(r.maskFrom[0], r.maskFrom[1])), f.visible = n > .001 && !!s.tImg.value;
		}
	};
}
// src/journey25d/main.ts
var s = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)), c = (e) => e < .5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2, l = [
	"Approach",
	"Arrival",
	"Façade",
	"Residences"
], u = "./assets/journey/", d = matchMedia("(max-width: 760px), (pointer: coarse)").matches, f = (e, t) => ({
	image: u + e + (d ? "-phone.webp" : ".jpg"),   // v71 (12 Dec, Adewale): phones get 1400px WebP (2.75 MB -> 1.56 MB for all six)
	depth: u + e + "-depth.png",
	...t
}), p = [
	{
		id: "S1",
		chapter: 0,
		kicker: "Aerial",
		label: "The approach",
		headline: "Where Lagos meets the Atlantic.",
		sub: "A Sujimoto landmark · Lagos",
		level: null,
		note: "Descending",
		vh: 300,
		heading: 20,
		def: f("facade-02", {
			height: .2,
			focus: .35,
			grade: .25,
			mobilePanX: -.2,
			// v74 (12 Dec, Adewale): on phones the crown sat tight under the logo; the picture drops a touch (its top sky edge fills the gap)
			mobileDropY: .035,
			// v52 (12 Dec, Adewale): on desktop the tower sits left of the picture's middle, and at zoom 1 there is no spare
			// picture to pan into. A touch more zoom opens room, and pan x runs to the left edge so the tower
			// lands on the screen's centre line, under "Lagos", all the way down the shot.
			shortDrop: .07,
			shortKeys: [{
				t: 0,
				cam: {
					shift: [-.03, 0],
					pan: [-.8, 1],
					zoom: 1.04,
					dolly: 0
				}
			}, {
				t: 1,
				cam: {
					shift: [.02, 0],
					pan: [-.5, 1],
					zoom: 1.32,
					dolly: .08
				}
			}],
			deskKeys: [{
				t: 0,
				cam: {
					shift: [-.03, 0],
					pan: [-.8, 1],
					zoom: 1.18,
					dolly: 0
				}
			}, {
				t: 1,
				cam: {
					shift: [.02, 0],
					pan: [-.5, 1],
					zoom: 1.32,
					dolly: .08
				}
			}],
			keys: [{
				t: 0,
				cam: {
					shift: [-.03, 0],
					pan: [.1, 1],
					zoom: 1,
					dolly: 0
				}
			}, {
				t: 1,
				cam: {
					shift: [.02, 0],
					pan: [-.1, 1],
					zoom: 1.16,
					dolly: .08
				}
			}]
		}),
		heli: {
			from: [1.05, .22],
			to: [.62, .3],
			size: 7,
			window: [.15, .95],
			behind: [.42, .62]
		},
		birds: {
			from: [-.05, .5],
			to: [.45, .42],
			size: 3,
			n: 7,
			window: [0, .9]
		}
	},
	{
		id: "S2",
		chapter: 1,
		kicker: "Podium",
		label: "The arrival",
		headline: "Water, palms, and the city going gold.",
		sub: "The entrance and the podium pool",
		level: [0, 7],
		note: "Podium",
		vh: 300,
		heading: 300,
		def: f("facade-10", {
			height: .22,
			focus: .55,
			water: 1,
			grade: .3,
			keys: [{
				t: 0,
				cam: {
					shift: [-.03, -.02],
					pan: [.35, -.9],
					zoom: 1.16,
					dolly: 0
				}
			}, {
				t: 1,
				cam: {
					shift: [.03, .02],
					pan: [.05, .2],
					zoom: 1.26,
					dolly: .22
				}
			}]
		})
	},
	/* v70 (12 Dec, Adewale): "Fifty-five storeys, above the noise." (S4) restored in its place; the order is the original one again */
	{
		id: "S4",
		chapter: 2,
		kicker: "Aerial",
		label: "The façade",
		headline: "Fifty-five storeys, above the noise.",
		sub: "The architecture",
		level: [7, 38],
		note: "Rising",
		vh: 320,
		heading: 340,
		def: f("facade-07", {
			height: .24,
			focus: .6,
			grade: .3,
			warm: .6,
			keys: [{
				t: 0,
				cam: {
					shift: [.02, -.03],
					pan: [0, -1],
					zoom: 1.04,
					dolly: .05
				}
			}, {
				t: 1,
				cam: {
					shift: [-.02, .03],
					pan: [0, .75],
					zoom: 1.12,
					dolly: .2
				}
			}]
		})
	},
	{
		id: "S5",
		chapter: 3,
		kicker: "Inside",
		label: "The residences",
		headline: "A key for every ambition.",
		sub: "Your bedroom, the bay below",
		level: [40, 40],
		note: "Residence",
		vh: 300,
		heading: 200,
		def: f("s5-bedroom", {
			height: .18,
			focus: .45,
			grade: .25,
			keys: [{
				t: 0,
				cam: {
					shift: [-.03, .01],
					pan: [-.4, -.2],
					zoom: 1.06,
					dolly: 0
				}
			}, {
				t: 1,
				cam: {
					shift: [.02, 0],
					pan: [.45, .05],
					zoom: 1.24,
					dolly: .22
				}
			}]
		})
	},
	{
		id: "S6",
		chapter: 3,
		kicker: "Level 40",
		label: "The sky terrace",
		headline: "The sky residences.",
		sub: "Sky pool and sky bar",
		level: [7, 40],
		note: "Rising",
		vh: 290,
		heading: 250,
		def: f("facade-08", {
			height: .2,
			focus: .5,
			water: 1,
			grade: .25,
			keys: [{
				t: 0,
				cam: {
					shift: [-.03, -.01],
					pan: [-.35, -.3],
					zoom: 1.06,
					dolly: 0
				}
			}, {
				t: 1,
				cam: {
					shift: [.025, .02],
					pan: [.3, .55],
					zoom: 1.2,
					dolly: .2
				}
			}]
		}),
		birds: {
			from: [1.05, .2],
			to: [.55, .32],
			size: 9,
			n: 2,
			window: [.2, .8]
		}
	},
	{
		id: "S7",
		chapter: 3,
		kicker: "Aerial",
		label: "The crown",
		headline: "Own a suite in Africa’s tallest apartment project.",
		/* v55 (12 Dec, Adewale): the final shot carries no subtitle */
		sub: "",
		level: [40, 55],
		note: "Helipad",
		vh: 340,
		heading: 30,
		cta: !0,
		def: f("facade-06", {
			height: .26,
			focus: .6,
			water: .8,
			grade: .3,
			mobilePanX: -.15,
			keys: [
				{
					t: 0,
					cam: {
						shift: [0, -.03],
						pan: [0, -1],
						zoom: 1.08,
						dolly: 0
					}
				},
				{
					t: .55,
					cam: {
						shift: [.02, 0],
						pan: [.05, .45],
						zoom: 1.14,
						dolly: .15
					}
				},
				{
					t: 1,
					cam: {
						shift: [-.02, .03],
						pan: [0, 1],
						zoom: 1.24,
						dolly: .28
					}
				}
			]
		}),
		heli: {
			from: [1.08, .3],
			to: [-.17, .18],
			size: 14,
			window: [.25, .85],
			behind: [.48, .66]
		}
	}
], m = 110, h = (e) => document.querySelector(e), g = h("#journey"), ee = h(".jr-3d"), _ = h(".t-heli"), v = Number(new URLSearchParams(location.search).get("only") || 0), y = p.reduce((e, t) => e + t.vh, 0), te = Math.round(y * .5);
g.style.setProperty("--jr-run", te + "vh");
var b = (() => {
	let e = 0;
	return p.map((t) => {
		let n = {
			b: t,
			from: e / y,
			to: (e + t.vh) / y
		};
		return e += t.vh, n;
	});
})(), x = m / y / 2, ne = b.map((e, t) => ({
	from: t === 0 ? e.from : e.from - x,
	to: t === b.length - 1 ? e.to : e.to + x
})), re = l.map((e, t) => b.find((e) => e.b.chapter === t).from), ie = y * .02, S = 0, C = !1, w = !1, T = !1, E = performance.now(), ae = h(".jr-stage"), D = () => Math.max(1, g.offsetHeight - ae.offsetHeight * (document.documentElement.classList.contains("has-am") ? 3 : document.documentElement.classList.contains("has-handoff") ? 2 : 1)), O = () => s(-g.getBoundingClientRect().top / D()), oe = () => window.lenis, k = -1;
function A(e) {
	let t = g.getBoundingClientRect().top + window.scrollY + s(e) * D();
	k = Math.round(t);
	let n = oe();
	n && n.scrollTo ? n.scrollTo(t, {
		immediate: !0,
		force: !0
	}) : window.scrollTo(0, t);
}
var j = new e.WebGLRenderer({
	canvas: ee,
	antialias: !1,
	alpha: !1
});
j.setPixelRatio(Math.min(d ? 2 : 1.6, devicePixelRatio)), j.setClearColor("#120a08");
var GATE_R, GATE = new Promise((e) => GATE_R = e);
var M = new e.Scene(), se = new e.Camera(), N = new e.Vector2(1, 1), P = p.map((e, k) => o(e.def, N, k));
P[0].ready.then(GATE_R, GATE_R);
P.forEach((e, t) => {
	e.mesh.renderOrder = t, M.add(e.mesh);
});
var ce = () => {
	j.setSize(innerWidth, innerHeight, !1), j.getDrawingBufferSize(N);
	let e = Math.min(2, devicePixelRatio);
	_.width = innerWidth * e, _.height = innerHeight * e;
};
addEventListener("resize", ce), ce();
var F = h(".jr-label"), I = h(".jr-kicker span"), le = h(".jr-head"), L = h(".jr-head small"), R = h(".jr-head h2"), z = h(".jr-level b"), ue = h(".jr-level em"), B = h(".jr-ruler i"), de = h(".jr-compass i"), fe = h(".jr-cta"), V = h(".jr-hint"), pe = h(".jr-pill .jr-bar i"), me = l.map((e, t) => {
	let n = document.createElement("button");
	return n.type = "button", n.className = "jr-chip", n.innerHTML = `<span>0${t + 1}</span><b>${e}</b>`, n.setAttribute("aria-label", `Chapter ${t + 1}: ${e}`), n.addEventListener("click", () => {
		J(re[t] + 5e-4), w = !1, K(!0);
	}), h(".jr-chips").appendChild(n), n;
}), H = "", he = (e) => {
	if (H !== e.id) {
		H = e.id;
		for (let e of [
			I,
			F,
			L,
			R
		]) e.classList.remove("in");
		requestAnimationFrame(() => {
			I.textContent = e.kicker, F.textContent = e.label, L.textContent = e.sub ?? "", R.textContent = e.headline, ue.textContent = e.note;
			for (let e of [
				I,
				F,
				L,
				R
			]) e.classList.add("in");
		}), me.forEach((t, n) => {
			t.classList.toggle("on", n === e.chapter), n === e.chapter ? t.setAttribute("aria-current", "step") : t.removeAttribute("aria-current");
		});
	}
}, U = matchMedia("(prefers-reduced-motion: reduce)").matches, ge = {
	pause: "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\"><rect x=\"5.5\" y=\"4\" width=\"2.6\" height=\"12\" rx=\"1\"/><rect x=\"11.9\" y=\"4\" width=\"2.6\" height=\"12\" rx=\"1\"/></svg>",
	play: "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"M6.5 4.2v11.6c0 .5.5.8.9.5l9-5.8c.4-.2.4-.8 0-1l-9-5.8c-.4-.3-.9 0-.9.5z\"/></svg>",
	replay: "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"M10 3.5a6.5 6.5 0 1 1-6.2 4.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M2.6 3.6l1.3 4.8 4.7-1.4z\"/></svg>"
}, W = document.createElement("button");
W.type = "button", W.className = "jr-play", h(".jr-pill").appendChild(W);
function G() {
	T = !C && O() > .995, W.innerHTML = ge[T ? "replay" : C ? "pause" : "play"], W.setAttribute("aria-label", T ? "Play the film again" : C ? "Pause the film" : "Play the film"), g.classList.toggle("is-playing", C), g.classList.toggle("is-ended", T);
}
function K(e = !1) {
	S = e ? S : O(), S >= .995 && (S = 0, X = 0), A(S), C = !0, E = performance.now(), G();
}
function q() {
	C = !1, G();
}
function J(e) {
	S = s(e), A(S);
}
W.addEventListener("click", () => {
	C ? (w = !0, q()) : (w = !1, K());
});
function _e(e) {
	let t = Math.min(.1, (e - E) / 1e3);
	E = e, C && (k >= 0 && Math.abs(window.scrollY - k) > 24 ? (w = !0, q()) : (S = Math.min(1, S + t / ie), A(S), S >= 1 && (C = !1, G())));
}
var ve = /* @__PURE__ */ new Set([
	"ArrowDown",
	"ArrowUp",
	"PageDown",
	"PageUp",
	"Home",
	"End",
	" ",
	"Spacebar"
]), ye = (e) => {
	if (document.documentElement.classList.contains("op-on")) return;
	if (!C && !(e.type === "keydown" && !ve.has(e.key)) && !(e.type === "touchstart" && e.target?.closest?.(".jr-pill, .jr-cta"))) w = !0;
	if (C) {
		if (e.type === "keydown") {
			let t = e.key;
			if (!ve.has(t) || e.target?.closest?.("button, a, input, select, textarea")) return;
		}
		e.type === "touchstart" && e.target?.closest?.(".jr-pill, .jr-cta") || (w = !0, q());
	}
};
for (let e of [
	"wheel",
	"touchstart",
	"keydown"
]) window.addEventListener(e, ye, {
	passive: !0,
	capture: !0
});
var Y = 0;
window.addEventListener("scroll", () => {
	let e = performance.now();
	!C && e - Y > 200 && (Y = e, G());
}, { passive: !0 }), G(), window.ISA_JOURNEY = {
	play: K,
	pause: q,
	seek: J
};
/* v48: on phones each swipe carries the hero one shot on (assets/steps.js): it rests in the middle of
   each shot's headline, and last on the closing call to reserve */
var Je = () => {
	let t = 0, n = g;
	for (; n;) t += n.offsetTop, n = n.offsetParent;
	let r = [0];
	for (let e = 1; e < b.length; e++) {
		let n = b[e], i = n.to - n.from;
		r.push(n.from + i * (n.b.cta ? .32 : .46));
	}
	return r.push(.996), r.map((e) => t + e * D());
};
window.IsaSteps && window.IsaSteps.add({
	sec: g,
	stops: Je
});
/* v48 (the user): on phones the hero plays itself, shot by shot: it holds each headline, then glides on to the next,
   until the reader's first touch; from then on it follows the reader (one swipe, one shot: assets/steps.js) */
var Me = !1, Ne = 0, Pe = !!(d && window.IsaSteps && window.IsaSteps.on);
function Ae() {
	if (Me || w) return;
	Me = !0;
	let e = () => {
		Me = !1, clearTimeout(Ne);
	}, t = (t) => {
		document.documentElement.classList.contains("op-on") || t.type === "keydown" && !ve.has(t.key) || e();
	};
	for (let e of [
		"touchstart",
		"wheel",
		"keydown"
	]) window.addEventListener(e, t, {
		capture: !0,
		passive: !0
	});
	let n = () => {
		if (!Me || w || document.hidden) return void (Me && (Ne = setTimeout(n, 1200)));
		let t = oe(), r = t ? t.scroll : window.scrollY, i = Je(), a = i.find((e) => e > r + 4);
		if (a == null || r > i[i.length - 1] + 4) return void e();
		t && t.scrollTo ? t.scrollTo(a, {
			duration: 2.2,
			easing: c,
			force: !0,
			onComplete: () => {
				Me && (Ne = setTimeout(n, a >= i[i.length - 1] - 4 ? 1e9 : 3400));
			}
		}) : (window.scrollTo(0, a), Ne = setTimeout(n, 3400));
	};
	Ne = setTimeout(n, 3e3);
}
var X = O(), Z = _.getContext("2d");
function be(e, t) {
	let n = _.width, r = _.height;
	Z.clearRect(0, 0, n, r);
	for (let { h: i, t: a, a: o } of e) {
		let e = s((a - i.window[0]) / (i.window[1] - i.window[0]));
		if (e <= 0 || e >= 1 || o <= .01) continue;
		let c = n / 1440, l = n * (i.from[0] + (i.to[0] - i.from[0]) * e), u = r * (i.from[1] + (i.to[1] - i.from[1]) * e + Math.sin(t * .7) * .004), d = i.size * c, f = 1;
		if (i.behind) {
			let [t, n] = i.behind, r = (t + n) / 2, a = (n - t) / 2, o = .12, s = Math.abs(e - r);
			f = s < a - o ? 0 : s < a + o ? (s - (a - o)) / (2 * o) : 1;
		}
		Z.save(), Z.translate(l, u), i.to[0] > i.from[0] && Z.scale(-1, 1), Z.globalAlpha = o * f * Math.min(1, e * 8, (1 - e) * 8), Z.fillStyle = "rgba(16,14,18,.9)", Z.beginPath(), Z.moveTo(d * .9, -d * .16), Z.quadraticCurveTo(d * 2.6, -d * .1, d * 3.6, -d * .03), Z.quadraticCurveTo(d * 2.6, d * .1, d * .9, d * .14), Z.closePath(), Z.fill(), Z.fillRect(d * 3.3, -d * .62, d * .16, d * .72), Z.fillStyle = "rgba(18,16,20,.94)", Z.beginPath(), Z.ellipse(-d * .1, 0, d * 1.3, d * .68, 0, 0, Math.PI * 2), Z.fill();
		let p = Z.createRadialGradient(-d * .4, -d * .2, 0, -d * .4, -d * .2, d * 1.1);
		p.addColorStop(0, "rgba(255,245,215,.3)"), p.addColorStop(1, "rgba(255,245,215,0)"), Z.fillStyle = p, Z.beginPath(), Z.ellipse(-d * .4, -d * .1, d * .75, d * .42, 0, 0, Math.PI * 2), Z.fill(), Z.strokeStyle = "rgba(14,12,16,.85)", Z.lineWidth = d * .08, Z.beginPath(), Z.moveTo(-d * .7, d * .55), Z.lineTo(d * .4, d * .55), Z.stroke(), Z.beginPath(), Z.moveTo(-d * .55, d * .4), Z.lineTo(-d * .55, d * .6), Z.stroke(), Z.beginPath(), Z.moveTo(d * .2, d * .4), Z.lineTo(d * .2, d * .6), Z.stroke(), Z.strokeStyle = "rgba(30,28,34,.4)", Z.lineWidth = d * .1, Z.beginPath(), Z.ellipse(0, -d * .78, d * 3, d * .22, 0, 0, Math.PI * 2), Z.stroke();
		let m = (e, t, n, r) => {
			if (!e) return;
			let i = Z.createRadialGradient(t, n, 0, t, n, d * 1.4);
			i.addColorStop(0, r), i.addColorStop(1, "rgba(0,0,0,0)"), Z.fillStyle = i, Z.beginPath(), Z.arc(t, n, d * 1.4, 0, Math.PI * 2), Z.fill();
		};
		m(Math.sin(t * 6) > .6, d * .1, d * .6, "rgba(255,60,50,.95)"), m(Math.sin(t * 4 + 1) > .85, d * 3.3, -d * .6, "rgba(255,255,255,.95)"), Z.restore();
	}
}
function xe(e, t) {
	let n = _.width, r = _.height, i = n / 1440;
	for (let { b: a, t: o, a: c } of e) {
		let e = s((o - a.window[0]) / (a.window[1] - a.window[0]));
		if (e <= 0 || e >= 1 || c <= .01) continue;
		let l = Math.sign(a.to[0] - a.from[0]), u = n * (a.from[0] + (a.to[0] - a.from[0]) * e), d = r * (a.from[1] + (a.to[1] - a.from[1]) * e);
		Z.globalAlpha = c * Math.min(1, e * 6, (1 - e) * 6), Z.strokeStyle = "rgba(16,14,18,.85)", Z.lineCap = "round";
		for (let e = 0; e < a.n; e++) {
			let n = e % 2 ? 1 : -1, r = Math.ceil(e / 2), o = a.size * i * (1 - r * .04), s = u - l * r * o * 5 + Math.sin(t * .6 + e * 1.7) * o * 1.2, c = d + n * r * o * 3 + Math.cos(t * .5 + e * 2.3) * o, f = Math.sin(t * (7 + e * .6) + e * 2);
			Z.lineWidth = Math.max(1, o * .28), Z.beginPath(), Z.moveTo(s - o * 2, c - f * o * 1.2), Z.quadraticCurveTo(s - o * .8, c - o * .3, s, c), Z.quadraticCurveTo(s + o * .8, c - o * .3, s + o * 2, c - f * o * 1.2), Z.stroke();
		}
	}
	Z.globalAlpha = 1;
}
var Se = Promise.all(P.map((e) => e.ready.catch(() => {}))), Ce = new Promise((e) => setTimeout(e, 8e3));
// v71: the hero shows as soon as its first shot is in (it used to wait for all six)
Promise.race([P[0].ready.catch(() => {}), Ce]).then(() => document.documentElement.classList.add("jr-ready"));
var we = !0;
new IntersectionObserver(([e]) => {
	we = e.isIntersecting;
}, { rootMargin: "80px" }).observe(g);
var Te = performance.now();
function Ee() {
	requestAnimationFrame(Ee);
	let e = performance.now(), t = (e - Te) / 1e3;
	if (_e(e), !we) return;
	let n = O();
	X += (n - X) * (U ? 1 : .085), Math.abs(n - X) < 1e-5 && (X = n);
	let r = X, i = [], a = [], o = 0;
	P.forEach((e, n) => {
		let l = ne[n];
		if (v && n !== v - 1 || r < l.from || r > l.to) {
			e.mesh.visible = !1;
			return;
		}
		let u = s((r - l.from) / (l.to - l.from)), d = n === 0 ? 1 : c(s((r - l.from) / (2 * x)));
		r >= b[n].from && (o = n), e.set(u, t, v ? 1 : d), p[n].heli && i.push({
			h: p[n].heli,
			t: u,
			a: d
		}), p[n].birds && a.push({
			b: p[n].birds,
			t: u,
			a: d
		}), r >= b[n].from && (o = n);
	}), j.render(M, se), be(i, t), xe(a, t);
	let l = p[o], u = b[o], d = s((r - u.from) / (u.to - u.from));
	if (he(l), l.level) {
		let e = Math.round(l.level[0] + (l.level[1] - l.level[0]) * d);
		z.textContent = String(e), B.style.transform = `translateY(${(1 - e / 55) * 100}%)`;
	} else z.textContent = "—", B.style.transform = "translateY(100%)";
	de.style.transform = `rotate(${-l.heading}deg)`;
	let f = !!l.cta && d > .14;   // v70: the closing shot shows only the closing line
	// v52 (12 Dec, Adewale): on desktop every chapter has one arrangement (kicker, headline, Reserve button). The closing line
	// ("Own a suite in Africa's tallest apartment project.") becomes that shot's second headline, swapped while the head is faded out.
	let dk = DESK.matches && !!l.cta, dkOn = dk ? d > .14 : !1;
	if (dk) {
		let w = fe.querySelector("p").textContent;   // v70: "Fifty-five storeys. One address." beat removed; the rooftop carries "Own a suite ..." alone
		R.classList.contains("in") && R.textContent !== w && (R.textContent = w);
	}
	le.classList.toggle("on", dk ? dkOn : !!l.headline && !f && (o === 0 ? d < .7 : d > .14 && d < .78)), fe.classList.toggle("on", f), V.classList.toggle("on", T || C && S < .06), V.dataset.t !== (C ? "a" : "b") && (V.dataset.t = C ? "a" : "b", V.textContent = C ? "Scroll to take over" : "Scroll to explore"), pe.style.transform = `scaleX(${r})`;
}
requestAnimationFrame(Ee);
var De = document.documentElement, Oe = !1, ke = !1;
function Q() {
	ke || !Oe || De.classList.contains("op-on") || U || (ke = !0, setTimeout(() => {
		!w && !document.hidden && O() < .02 && g.getBoundingClientRect().top > -40 && (Pe ? Ae() : K());
	}, 700));
}
Promise.race([Se, Ce]).then(() => {
	Oe = !0, Q();
}), new MutationObserver(Q).observe(De, {
	attributes: !0,
	attributeFilter: ["class"]
});
var $ = !1;
document.addEventListener("visibilitychange", () => {
	document.hidden ? C && ($ = !0, q()) : $ && ($ = !1, w || K(!0));
});
