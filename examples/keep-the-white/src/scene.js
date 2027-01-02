// Everything you see: the room, the egg, the tools. No rules in here.
import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { DYES } from './rules.js';
import { border, cross } from './stitch.js';
import { fine } from './lines-on-egg.js';
import linenC from './assets/linen_c.jpg'; import linenN from './assets/linen_n.jpg';
import wallC from './assets/wall_c.jpg'; import wallN from './assets/wall_n.jpg';
import woodC from './assets/wood_c.jpg'; import woodN from './assets/wood_n.jpg'; import woodR from './assets/wood_r.jpg';
import roomHdr from './assets/room.hdr';

export const W = 2048, H = 1024;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const px = (lon) => ((lon + 180) / 360) * W, py = (lat) => ((90 - lat) / 180) * H;
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const HOME = V(0, 1.6, 0), LINE = 0.62; // half the width of a fine line, in degrees

// A spot that is round on the egg, so stretched on the flat canvas.
function ellipse(g, lon, lat, r) { const y = py(lat), ry = (r / 180) * H, rx = ((r / 360) * W) / Math.max(0.12, Math.cos((lat * Math.PI) / 180)); g.beginPath(); for (const o of [-W, 0, W]) { g.moveTo(px(lon) + o + rx, y); g.ellipse(px(lon) + o, y, rx, ry, 0, 0, 7); } g.fill(); }
function eachFine(egg, f) {
  const { lines, dots } = fine(egg); dots.forEach((d) => f(d[0], d[1], LINE * 1.9));
  for (const l of lines) for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], c = Math.cos((a[1] * Math.PI) / 180), n = Math.max(1, Math.ceil(Math.hypot((b[0] - a[0]) * c, b[1] - a[1]) / 0.5)); for (let k = 0; k < n; k++) f(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, LINE); }
}
// One bead of wax seen from above: brightness is height, highest in the middle.
const BEAD = (() => { const c = canvas(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 31); for (let k = 0; k <= 8; k++) { const v = Math.round(255 * (0.16 + 0.84 * Math.sqrt(1 - (k / 8) ** 2))); r.addColorStop(k / 8, `rgb(${v},${v},${v})`); } g.fillStyle = r; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill(); return c; })();
function bead(g, lon, lat, r) { const y = py(lat), ry = (r / 180) * H, rx = ((r / 360) * W) / Math.max(0.12, Math.cos((lat * Math.PI) / 180)), x = px(lon); for (const o of [-W, 0, W]) if (x + o + rx > 0 && x + o - rx < W) g.drawImage(BEAD, x + o - rx, y - ry, rx * 2, ry * 2); }

export const shapes = (egg) => egg.cells.map((c) => {
  const p = new Path2D();
  for (const o of [-W, 0, W]) { c.p.forEach((q, i) => (i ? p.lineTo(px(q[0]) + o, py(q[1])) : p.moveTo(px(q[0]) + o, py(q[1])))); p.closePath(); }
  return p;
});
export function target(egg, paths) {
  const c = canvas(W, H), g = c.getContext('2d'); g.fillStyle = DYES[egg.dyes.at(-1)]; g.fillRect(0, 0, W, H);
  egg.cells.forEach((s, i) => { g.fillStyle = DYES[egg.dyes[s.c]]; g.fill(paths[i]); });
  g.fillStyle = DYES.white; eachFine(egg, (lon, lat, r) => ellipse(g, lon, lat, r * 0.86));
  return c;
}

function eggGeometry(n = 96) {
  const g = new THREE.BufferGeometry(), P = [], U = [], I = [], m = n / 2;
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const lat = -90 + (180 * j) / m, lon = -180 + (360 * i) / n, a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180, r = Math.cos(a) * (1 - 0.12 * Math.sin(a));
    P.push(r * Math.sin(b), 1.32 * Math.sin(a), r * Math.cos(b)); U.push(i / n, j / m);
  }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b + 1, a, b + 1, b); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal; for (let j = 0; j <= m; j++) { const a = j * (n + 1), b = a + n, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z); N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
const lathe = (pts, mat, n = 48) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), n), mat); m.castShadow = m.receiveShadow = true; return m; };

export async function build(el, onPart) {
  const gl = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 80), L = new THREE.TextureLoader();
  const tex = async (u, srgb, x = 1, y = x) => { const t = await L.loadAsync(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; onPart(); return t; };
  const env = await new RGBELoader().loadAsync(roomHdr); onPart(); env.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromEquirectangular(env).texture; scene.environmentIntensity = 0.62; scene.environmentRotation.y = 2.2;
  const [lc, ln, wc, wn, dc, dn, dr] = await Promise.all([tex(linenC, 1), tex(linenN, 0, 9, 7), tex(wallC, 1, 5, 2.5), tex(wallN, 0, 5, 2.5), tex(woodC, 1, 5, 4), tex(woodN, 0, 5, 4), tex(woodR, 0, 5, 4)]);

  // Window light from the front left, with the window bars in its shadow.
  const sunLight = new THREE.DirectionalLight('#fff1d8', 3.1); sunLight.position.set(-7, 9, 7.5); sunLight.castShadow = true; sunLight.shadow.mapSize.set(2048, 2048); sunLight.shadow.radius = 5; sunLight.shadow.bias = -0.0006; sunLight.shadow.normalBias = 0.03;
  Object.assign(sunLight.shadow.camera, { left: -13, right: 13, top: 13, bottom: -11, near: 1, far: 50 }); scene.add(sunLight);
  const bars = new THREE.Group(), barMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  for (const [x, y, w, h] of [[-3.1, 0, 0.45, 30], [3.3, 0, 0.45, 30], [0, 4.1, 30, 0.45], [0, -4.6, 30, 0.45]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), barMat); b.position.set(x, y, 0); b.castShadow = true; bars.add(b); }
  bars.position.set(-5.9, 7.6, 6.3); bars.lookAt(0, 0, 0); scene.add(bars);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(70, 26), new THREE.MeshStandardMaterial({ map: wc, normalMap: wn, color: '#ffffff', roughness: 0.95 })); wall.position.set(0, 9, -17); wall.receiveShadow = true; scene.add(wall);
  const table = new THREE.Mesh(new THREE.BoxGeometry(44, 0.5, 30), new THREE.MeshStandardMaterial({ map: dc, normalMap: dn, roughnessMap: dr, color: '#c9a888' })); table.position.set(0, -0.29, -8); table.receiveShadow = true; scene.add(table);
  // Linen with a cross-stitched border, drawn stitch by stitch over the scan.
  const cc = canvas(2048, 1536), cg = cc.getContext('2d'); for (let x = 0; x < 4; x++) for (let y = 0; y < 3; y++) cg.drawImage(lc.image, x * 512, y * 512, 512, 512);
  cg.globalCompositeOperation = 'saturation'; cg.fillStyle = '#808080'; cg.fillRect(0, 0, 2048, 1536); cg.globalCompositeOperation = 'overlay'; cg.globalAlpha = 0.7; cg.drawImage(cc, 0, 0); cg.globalAlpha = 1; cg.globalCompositeOperation = 'multiply'; cg.fillStyle = '#fff0da'; cg.fillRect(0, 0, 2048, 1536); cg.globalCompositeOperation = 'source-over';
  const s = 8, put = (x, y, c) => c && cross(cg, x, y, s, c === 'red' ? '#a3161c' : '#23191a');
  for (let i = 0; i < 2048 / s; i++) for (let j = 0; j < 25; j++) { const c = border(i, j); put(i * s, 1536 - 40 - (25 - j) * s, c); put(i * s, 40 + j * s, c); }
  const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 8;
  // Ironed folds: soft ridges where it lay folded in a drawer.
  const cgeo = new THREE.BoxGeometry(15, 0.05, 11.25, 120, 1, 90), cp = cgeo.attributes.position; for (let i = 0; i < cp.count; i++) if (cp.getY(i) > 0) { const x = cp.getX(i), z = cp.getZ(i), f = (d) => 0.05 * Math.exp(-Math.abs(d) * 5); cp.setY(i, cp.getY(i) + f(x - 1.9) + f(x + 1.9) + f(z - 0.9) + 0.012 * Math.sin(x * 1.3 + z * 0.7) + 0.01 * Math.sin(z * 2.1 - x * 0.6)); } cgeo.computeVertexNormals();
  const cloth = new THREE.Mesh(cgeo, new THREE.MeshStandardMaterial({ map: ct, normalMap: ln, normalScale: new THREE.Vector2(2.6, 2.6), roughness: 0.95 })); cloth.receiveShadow = cloth.castShadow = true; scene.add(cloth);

  // The egg. Color, wax and pencil marks are drawn on canvases and mixed in the shader.
  const mk = (w = W, h = H) => { const c = canvas(w, h), t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return { c, g: c.getContext('2d'), t }; };
  const col = mk(), next = mk(), wax = mk(), marks = mk(); col.t.colorSpace = next.t.colorSpace = THREE.SRGBColorSpace; wax.t.premultiplyAlpha = true;
  const U = { tNext: { value: next.t }, tWax: { value: wax.t }, tMarks: { value: marks.t }, tGrain: { value: wc }, uLevel: { value: -2 }, uHint: { value: 0 }, uPencil: { value: 1 }, uGloss: { value: 0 } };
  const eggMat = new THREE.MeshPhysicalMaterial({ map: col.t, bumpMap: wax.t, bumpScale: 9, roughness: 0.5, clearcoat: 0, clearcoatRoughness: 0.12, side: THREE.FrontSide });
  eggMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = position.y / 1.32;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY; uniform sampler2D tNext, tWax, tMarks, tGrain; uniform float uLevel, uHint, uPencil, uGloss;')
      .replace('#include <map_fragment>', `
        vec3 dyed = mix(texture2D(map, vMapUv).rgb, texture2D(tNext, vMapUv).rgb, smoothstep(.04, -.04, vY - uLevel));
        float grain = texture2D(tGrain, vMapUv * vec2(6., 3.)).g; dyed *= .9 + .2 * grain;
        dyed *= .96 + .08 * texture2D(tGrain, vMapUv * vec2(44., 22.)).g; vec4 mk = texture2D(tMarks, vMapUv);
        dyed = mix(dyed, vec3(.1, .32, .5), mk.g * uHint);
        vec4 wt = texture2D(tWax, vMapUv); float wx = wt.a; vec3 bees = mix(vec3(.56, .33, .085), vec3(.40, .185, .03), smoothstep(.3, 1., wt.r)) * (.86 + .28 * grain);
        diffuseColor.rgb = mix(dyed, mix(dyed, bees, .9), wx);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.52, .3, uGloss), .24, wx);');
  };
  const geo = eggGeometry(), egg = new THREE.Group(), tilt = new THREE.Group(), body = new THREE.Mesh(geo, eggMat); body.castShadow = body.receiveShadow = true; tilt.add(body); egg.add(tilt); egg.position.copy(HOME); scene.add(egg);

  const turned = new THREE.MeshPhysicalMaterial({ map: dc, color: '#ffb066', roughness: 0.45, clearcoat: 0.7, clearcoatRoughness: 0.2 }); turned.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = pow(diffuseColor.rgb, vec3(.72)) * vec3(1.28, 1.06, .6);'); }; // varnished, as in the reference photo
  const stand = lathe([[0, 0.03], [0.6, 0.03], [0.64, 0.07], [0.63, 0.12], [0.5, 0.17], [0.38, 0.21], [0.36, 0.25], [0.42, 0.31], [0.52, 0.38], [0.545, 0.44], [0.52, 0.462], [0.47, 0.44], [0.3, 0.33], [0, 0.3]], turned); scene.add(stand);

  // Grandmother's egg, the one to copy.
  const ref = new THREE.Group(), refTilt = new THREE.Group(), refTex = mk(); refTex.t.colorSpace = THREE.SRGBColorSpace;
  const refEgg = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: refTex.t, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15 })); refEgg.castShadow = true; refTilt.add(refEgg); refTilt.position.y = 1.98; ref.add(refTilt);
  ref.add(lathe([[0, 0], [0.7, 0], [0.76, 0.05], [0.75, 0.13], [0.6, 0.23], [0.4, 0.32], [0.34, 0.4], [0.4, 0.47], [0.66, 0.55], [0.8, 0.68], [0.86, 0.86], [0.875, 1.08], [0.85, 1.11], [0.81, 1.08], [0.74, 0.8], [0, 0.6]], turned)); scene.add(ref);

  // Jars of dye.
  // Glass: mostly see-through, bright where it turns away from you, with the room reflected in it.
  const glass = (side) => new THREE.ShaderMaterial({ side, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { env: { value: env } },
    vertexShader: 'varying vec3 n, p; void main(){ n = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'varying vec3 n, p; uniform sampler2D env; void main(){ vec3 N = normalize(n), v = normalize(cameraPosition - p); if (dot(N, v) < 0.) N = -N; float f = pow(1. - max(dot(N, v), 0.), 3.); vec3 r = reflect(-v, N); r.xz = mat2(cos(2.2), -sin(2.2), sin(2.2), cos(2.2)) * r.xz; vec3 e = texture2D(env, vec2(atan(r.z, r.x) / 6.28318 + .5, asin(clamp(r.y, -1., 1.)) / 3.14159 + .5)).rgb; float edge = smoothstep(.25, 1., f); gl_FragColor = vec4(min(e, vec3(2.5)) * (.006 + .13 * f) + vec3(.30, .38, .36) * edge * .22, edge * .3 + f * .08); #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }'.replace('; #include', ';\n #include') });
  // Dye: nearly black through the middle, its color shows at the edges and where light comes through the bottom.
  const dyeMat = (top, dye, pulse) => { const m = new THREE.MeshPhysicalMaterial({ color: '#000000', roughness: top ? 0.06 : 0.25, specularIntensity: top ? 0.14 : 0.35 }); m.onBeforeCompile = (sh) => { sh.uniforms.dye = dye; sh.uniforms.pulse = pulse; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; uniform vec3 dye; uniform float pulse;').replace('#include <emissivemap_fragment>', top ? 'float q = length(vO.xz); totalEmissiveRadiance += dye * (.3 + .1 * pulse + .75 * smoothstep(.86, 1.05, q));' : 'float e = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); totalEmissiveRadiance += dye * (.26 + .12 * pulse + .85 * pow(e, 1.6) + .35 * smoothstep(-.2, -.95, vO.y)) + dye * dye * .25;'); }; return m; };
  const glowTex = (() => { const c = canvas(128, 128), g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, '#fff'); r.addColorStop(0.5, '#777'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const jars = [0, 1, 2, 3].map(() => {
    const j = new THREE.Group();
    const dye = { value: new THREE.Color() }, pulse = { value: 0 }, liquid = new THREE.Mesh(new THREE.CylinderGeometry(1.07, 1.05, 1.75, 64, 8, true), dyeMat(false, dye, pulse)); liquid.position.y = 1.08; liquid.castShadow = true;
    const top = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.9, 0], [1.02, 0.012], [1.07, 0.06]].map((p) => new THREE.Vector2(...p)), 64), dyeMat(true, dye, pulse)); top.position.y = 1.94; top.geometry.scale(1, 1, 1); top.material.side = THREE.DoubleSide;
    const wallPts = [[0, 0.02], [0.96, 0.02], [1.1, 0.07], [1.15, 0.18], [1.15, 2.2], [1.12, 2.34], [1.03, 2.45], [1.0, 2.5], [1.035, 2.54], [1.0, 2.58], [1.035, 2.62], [1.0, 2.66], [1.0, 2.72], [1.04, 2.75], [1.05, 2.8], [1.02, 2.83], [0.97, 2.82], [0.95, 2.76], [0.95, 2.5], [1.06, 2.3], [1.09, 2.16]].map((p) => new THREE.Vector2(...p));
    const g = new THREE.Group(); for (const [sd, o] of [[THREE.BackSide, 2], [THREE.FrontSide, 3]]) { const m = new THREE.Mesh(new THREE.LatheGeometry(wallPts, 72), glass(sd)); m.renderOrder = o; g.add(m); }
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.2), new THREE.MeshBasicMaterial({ alphaMap: glowTex, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.NormalBlending })); glow.rotation.x = -Math.PI / 2; glow.rotation.z = 0.6; glow.position.set(1.5, 0.04, -1.1); glow.renderOrder = 1;
    j.add(liquid, top, g, glow); j.userData = { liquid, glow, dye, pulse }; scene.add(j); return j;
  });

  // Beeswax candle in a brass pan.
  const brass = new THREE.MeshStandardMaterial({ color: '#b98a3e', metalness: 1, roughness: 0.34, side: THREE.DoubleSide });
  const candle = new THREE.Group(); candle.add(lathe([[0, 0.02], [0.72, 0.02], [0.84, 0.14], [0.86, 0.14], [0.76, 0], [0, 0]], brass), lathe([[0.3, 0.02], [0.33, 0.3], [0.31, 0.3], [0.29, 0.06]], brass));
  const waxMat = new THREE.MeshPhysicalMaterial({ color: '#d69a3c', roughness: 0.42, emissive: '#ff8a2a', emissiveIntensity: 0.55, clearcoat: 0.3 }); { const c = canvas(4, 64), g = c.getContext('2d'), r = g.createLinearGradient(0, 64, 0, 0); r.addColorStop(0, '#0a0502'); r.addColorStop(0.3, '#1c0e04'); r.addColorStop(0.55, '#7a4a20'); r.addColorStop(1, '#ffc890'); g.fillStyle = r; g.fillRect(0, 0, 4, 64); waxMat.emissiveMap = new THREE.CanvasTexture(c); waxMat.emissiveMap.colorSpace = THREE.SRGBColorSpace; } // light soaks into the top of the wax
  candle.add(lathe([[0, 0.06], [0.27, 0.06], [0.265, 0.6], [0.272, 0.95], [0.262, 1.26], [0.245, 1.33], [0.2, 1.31], [0.12, 1.25], [0, 1.24]], waxMat));
  for (const [a, y, l] of [[0.6, 1.12, 0.3], [2.1, 1.02, 0.45], [5.2, 1.16, 0.22]]) { const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, l, 4, 10), waxMat); d.position.set(Math.cos(a) * 0.262, y, Math.sin(a) * 0.262); d.castShadow = true; candle.add(d); }
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.16, 8), new THREE.MeshBasicMaterial({ color: '#1a100a' })); wick.position.y = 1.31; wick.rotation.z = 0.14; candle.add(wick);
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9).translate(0, 0.41, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, big: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; vec4 p = modelViewMatrix * vec4(0., 0., 0., 1.); p.xy += position.xy; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec2 v; uniform float t, big; void main(){ vec2 p = v * 2. - 1.; p.x += sin(t * 7. + v.y * 4.) * .07 * v.y; float y = v.y; float w = .5 * sqrt(max(0., y)) * pow(max(0., 1. - y), .9) * (1.5 + big); float d = abs(p.x) / max(w, .001); float a = smoothstep(1., .35, d) * smoothstep(0., .05, y); vec3 c = mix(vec3(1., .42, .06), vec3(1., .9, .6), smoothstep(1., .1, d)); c = mix(vec3(.5, .26, .12), c, smoothstep(.0, .22, y)); float halo = exp(-dot(p * vec2(1.6, 1.3), p * vec2(1.6, 1.3)) * 3.) * .16; gl_FragColor = vec4(c * a * 1.5 + vec3(1., .5, .15) * halo, 1.); }' }));
  flame.position.set(-0.012, 1.325, 0); flame.frustumCulled = false; flame.renderOrder = 5; candle.add(flame);
  const fire = new THREE.PointLight('#ff9a3c', 2.2, 7, 1.8); fire.position.y = 1.75; candle.add(fire); scene.add(candle);

  // Writing tool (pysachok), from the photo UkieStyluses.jpg: a thin spout at a right angle to the stick, tied on with crossed copper wire, black with soot.
  const tool = new THREE.Group(), soot = new THREE.MeshStandardMaterial({ color: '#4a3a2c', metalness: 0.85, roughness: 0.42, side: THREE.DoubleSide }), copper = new THREE.MeshStandardMaterial({ color: '#b5673a', metalness: 1, roughness: 0.35 });
  const spout = lathe([[0.008, 0], [0.016, 0.02], [0.024, 0.17], [0.034, 0.2], [0.075, 0.29], [0.082, 0.33], [0.082, 0.56], [0.09, 0.57], [0.09, 0.59], [0.072, 0.59], [0.07, 0.5]], soot, 24);
  const full = new THREE.Mesh(new THREE.CircleGeometry(0.072, 20), waxMat); full.rotation.x = -Math.PI / 2; full.position.y = 0.55;
  const sc = canvas(8, 256), sg = sc.getContext('2d'), sr = sg.createLinearGradient(0, 256, 0, 0); sr.addColorStop(0, '#15100c'); sr.addColorStop(0.16, '#1d1611'); sr.addColorStop(0.3, '#7d5a3a'); sr.addColorStop(0.42, '#d8ac78'); sr.addColorStop(0.9, '#e0b784'); sr.addColorStop(1, '#b98d5e'); sg.fillStyle = sr; sg.fillRect(0, 0, 8, 256); const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
  const stick = lathe([[0, -0.17], [0.035, -0.16], [0.052, -0.12], [0.054, 0.2], [0.05, 0.5], [0.06, 1.1], [0.066, 1.9], [0.06, 2.4], [0.042, 2.52], [0, 2.54]], new THREE.MeshStandardMaterial({ map: st, normalMap: dn, roughness: 0.62 }), 24); stick.rotation.z = -Math.PI / 2; stick.position.set(0, 0.44, -0.128);
  tool.add(spout, full, stick);
  for (const a of [-0.55, -0.4, -0.25, 0.25, 0.4, 0.55]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.0095, 6, 36), copper); w.scale.set(0.66, 1.12, 1); w.rotation.set(Math.PI / 2, 0, 0); const h = new THREE.Group(); h.add(w); h.rotation.z = Math.PI / 2 * 0 + a; h.position.set(0, 0.44, -0.07); tool.add(h); }
  scene.add(tool);

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = V(0, 0, 0);
  const S = {
    gl, scene, cam, egg, tilt, body, ref, refTilt, refEgg, jars, candle, tool, col, next, wax, marks, U, HOME, spin: 0, lean: 0, extra: [], narrow: false,
    resize() {
      const w = innerWidth, h = innerHeight, a = w / h, n = (S.narrow = a < 1); gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false); cam.aspect = a;
      const wide = n ? 3.15 : 7.9, tall = 4.55, k = 2 * Math.tan((cam.fov * Math.PI) / 360), d = Math.max(wide / (k * a), tall / k);
      const pitch = n ? 0.36 : 0.24; S.look = V(0, n ? 1.05 : 1.42, 0); S.dist = d; cam.position.set(0, S.look.y + Math.sin(pitch) * d, Math.cos(pitch) * d); cam.lookAt(S.look); cam.updateProjectionMatrix();
      if (n) { ref.position.set(-0.82, 0, 2.4); ref.scale.setScalar(0.4); candle.position.set(0.72, 0, 2.5); candle.scale.setScalar(0.62); cloth.scale.set(1, 1, 1.25); cloth.position.set(0, 0, -1.6); }
      else { ref.position.set(-2.55, 0, 1.0); ref.scale.setScalar(0.56); candle.position.set(2.45, 0, 1.0); candle.scale.setScalar(1); cloth.scale.set(1, 1, 1); cloth.position.set(0, 0, -2.6); }
      S.place(S.shown || 4);
    },
    place(n) { S.shown = n; jars.forEach((j, i) => { j.visible = i < n; const wideX = { 2: [-3.1, 3.1], 3: [-4.9, -2.75, 3.1], 4: [-5.0, -2.75, 2.75, 5.0] }[n] || []; if (S.narrow) { j.position.set((i - (n - 1) / 2) * 1.5, 0, -7.4); j.scale.setScalar(0.6); } else { j.position.set(wideX[i] || 0, 0, -5.4); j.scale.setScalar(0.94); } }); },
    dyes(egg) { S.place(egg.dyes.length - 1); egg.dyes.slice(1).forEach((d, i) => { const u = jars[i].userData; u.dye.value.set(DYES[d]); u.glow.material.color.set(DYES[d]); }); },
    hit(x, y, what) { ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2); ray.setFromCamera(ndc, cam); return ray.intersectObject(what, true)[0]; },
    onPlane(x, y, z) { ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2); ray.setFromCamera(ndc, cam); const r = ray.ray; return r.at((z - r.origin.z) / r.direction.z, V(0, 0, 0)); },
    screen(v) { tmp.copy(v).project(cam); return [((tmp.x + 1) / 2) * innerWidth, ((1 - tmp.y) / 2) * innerHeight]; },
    hold(p, n) { const x = V(1, -0.3, 0.42); x.addScaledVector(n, -x.dot(n)).normalize(); tool.position.copy(p); tool.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, x.clone().cross(n))); },
    pose() { body.rotation.y = refEgg.rotation.y = S.spin; tilt.rotation.x = refTilt.rotation.x = S.lean; egg.updateMatrixWorld(true); },
    draw(t) { S.pose(); flame.material.uniforms.t.value = t; fire.intensity = 2.1 + Math.sin(t * 13) * 0.14 + Math.sin(t * 7.3) * 0.2; gl.render(scene, cam); },
    flame,
    stamp: ellipse, bead,
    fineWax(egg) { const g = wax.g; g.globalAlpha = 1; g.globalCompositeOperation = 'lighten'; eachFine(egg, (lon, lat, r) => bead(g, lon, lat, r)); wax.t.needsUpdate = true; },
    closeWax(path, pts) { // a finished shape: rows of wax side by side, the way it is really filled
      const g = wax.g, lat = pts.map((p) => p[1]), lon = pts.map((p) => p[0]), [a, b, c, d] = [Math.min(...lat), Math.max(...lat), Math.min(...lon), Math.max(...lon)]; g.save(); g.clip(path); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#6a6a6a'; g.fill(path); g.globalCompositeOperation = 'lighten';
      for (let y = a; y <= b + 1.3; y += 2.5) for (let x = c; x <= d; x += 0.9 / Math.max(0.2, Math.cos((y * Math.PI) / 180))) bead(g, x, y + 0.35 * Math.sin(x * 0.21 + y), 1.75); g.restore(); wax.t.needsUpdate = true;
    },
    shelf(list) { // finished eggs side by side
      list.forEach((c, i) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; const g = new THREE.Group(), m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12 })); m.castShadow = m.receiveShadow = true; g.add(m, Object.assign(stand.clone(), {})); g.children[1].position.y = -HOME.y; const k = S.narrow ? 0.48 : 1; g.scale.setScalar(k); g.position.set((i - (list.length - 1) / 2) * 2.35 * k, HOME.y * k, 0); scene.add(g); S.extra.push(g); });
      for (const o of [egg, ref, tool, stand]) o.visible = false;
    },
    clearShelf() { S.extra.forEach((g) => scene.remove(g)); S.extra = []; for (const o of [egg, ref, tool, stand]) o.visible = true; },
  };
  S.resize(); return S;
}
