// Everything you see: the room, the egg, the tools. No rules in here.
import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { DYES } from './rules.js';
import { border, cross } from './stitch.js';
import linenC from './assets/linen_c.jpg'; import linenN from './assets/linen_n.jpg';
import wallC from './assets/wall_c.jpg'; import wallN from './assets/wall_n.jpg';
import woodC from './assets/wood_c.jpg'; import woodN from './assets/wood_n.jpg'; import woodR from './assets/wood_r.jpg';
import roomHdr from './assets/room.hdr';

export const W = 2048, H = 1024;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const px = (lon) => ((lon + 180) / 360) * W, py = (lat) => ((90 - lat) / 180) * H;
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const HOME = V(0, 1.52, 0);

export const shapes = (egg) => egg.cells.map((c) => {
  const p = new Path2D();
  for (const o of [-W, 0, W]) { c.p.forEach((q, i) => (i ? p.lineTo(px(q[0]) + o, py(q[1])) : p.moveTo(px(q[0]) + o, py(q[1])))); p.closePath(); }
  return p;
});
export function target(egg, paths) {
  const c = canvas(W, H), g = c.getContext('2d'); g.fillStyle = DYES[egg.dyes.at(-1)]; g.fillRect(0, 0, W, H);
  egg.cells.forEach((s, i) => { g.fillStyle = DYES[egg.dyes[s.c]]; g.fill(paths[i]); });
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
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.9;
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
  cg.globalCompositeOperation = 'soft-light'; cg.fillStyle = 'rgba(255,232,190,.55)'; cg.fillRect(0, 0, 2048, 1536); cg.globalCompositeOperation = 'source-over';
  const s = 8, put = (x, y, c) => c && cross(cg, x, y, s, c === 'red' ? '#a3161c' : '#23191a');
  for (let i = 0; i < 2048 / s; i++) for (let j = 0; j < 25; j++) { const c = border(i, j); put(i * s, 1536 - 40 - (25 - j) * s, c); put(i * s, 40 + j * s, c); }
  const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 8;
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(15, 0.05, 11.25), new THREE.MeshStandardMaterial({ map: ct, normalMap: ln, normalScale: new THREE.Vector2(2.6, 2.6), roughness: 0.95 })); cloth.receiveShadow = cloth.castShadow = true; scene.add(cloth);

  // The egg. Color, wax and pencil marks are drawn on canvases and mixed in the shader.
  const mk = (w = W, h = H) => { const c = canvas(w, h), t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return { c, g: c.getContext('2d'), t }; };
  const col = mk(), next = mk(), wax = mk(), marks = mk(); col.t.colorSpace = next.t.colorSpace = THREE.SRGBColorSpace; wax.t.premultiplyAlpha = true;
  const U = { tNext: { value: next.t }, tWax: { value: wax.t }, tMarks: { value: marks.t }, tGrain: { value: wc }, uLevel: { value: -2 }, uHint: { value: 0 }, uPencil: { value: 1 }, uGloss: { value: 0 } };
  const eggMat = new THREE.MeshPhysicalMaterial({ map: col.t, bumpMap: wax.t, bumpScale: 5, roughness: 0.5, clearcoat: 0, clearcoatRoughness: 0.12, side: THREE.FrontSide });
  eggMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = position.y / 1.32;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY; uniform sampler2D tNext, tWax, tMarks, tGrain; uniform float uLevel, uHint, uPencil, uGloss;')
      .replace('#include <map_fragment>', `
        vec3 dyed = mix(texture2D(map, vMapUv).rgb, texture2D(tNext, vMapUv).rgb, smoothstep(.04, -.04, vY - uLevel));
        float grain = texture2D(tGrain, vMapUv * vec2(6., 3.)).g; dyed *= .9 + .2 * grain;
        vec4 mk = texture2D(tMarks, vMapUv); dyed = mix(dyed, dyed * .42, mk.r * .75 * uPencil);
        dyed = mix(dyed, vec3(.1, .32, .5), mk.g * uHint);
        float wx = texture2D(tWax, vMapUv).a; vec3 bees = mix(vec3(.36, .17, .035), vec3(.16, .07, .02), .45 * grain + .2);
        diffuseColor.rgb = mix(dyed, mix(dyed * .35, bees, .78), wx);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.52, .3, uGloss), .3, wx);');
  };
  const geo = eggGeometry(), egg = new THREE.Group(), tilt = new THREE.Group(), body = new THREE.Mesh(geo, eggMat); body.castShadow = body.receiveShadow = true; tilt.add(body); egg.add(tilt); egg.position.copy(HOME); scene.add(egg);

  const turned = new THREE.MeshStandardMaterial({ map: dc, normalMap: dn, color: '#e2b489', roughness: 0.6 });
  const stand = lathe([[0.42, 0.03], [0.74, 0.03], [0.76, 0.1], [0.66, 0.17], [0.66, 0.26], [0.6, 0.33], [0.5, 0.3], [0.42, 0.1], [0.42, 0.03]], turned); scene.add(stand);

  // Grandmother's egg, the one to copy.
  const ref = new THREE.Group(), refTilt = new THREE.Group(), refTex = mk(); refTex.t.colorSpace = THREE.SRGBColorSpace;
  const refEgg = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: refTex.t, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15 })); refEgg.castShadow = true; refTilt.add(refEgg); refTilt.position.y = 2.0; ref.add(refTilt);
  ref.add(lathe([[0, 0], [0.72, 0], [0.74, 0.07], [0.5, 0.16], [0.2, 0.34], [0.17, 0.5], [0.26, 0.62], [0.55, 0.82], [0.72, 1.12], [0.76, 1.32], [0.71, 1.32], [0.6, 1.05]], new THREE.MeshPhysicalMaterial({ color: '#eef1ee', roughness: 0.22, clearcoat: 1 }))); scene.add(ref);

  // Jars of dye.
  const glass = new THREE.MeshPhysicalMaterial({ color: '#eaf6f4', transparent: true, opacity: 0.13, roughness: 0.02, metalness: 0, envMapIntensity: 4, side: THREE.DoubleSide, depthWrite: false, specularIntensity: 1 });
  const glowTex = (() => { const c = canvas(128, 128), g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, '#fff'); r.addColorStop(0.5, '#777'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const jars = [0, 1, 2, 3].map(() => {
    const j = new THREE.Group();
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.02, 1.75, 48), new THREE.MeshPhysicalMaterial({ roughness: 0.35, emissiveIntensity: 0.3, envMapIntensity: 0.16 })); liquid.position.y = 1.0; liquid.castShadow = true;
    const g = lathe([[0, 0.06], [1.02, 0.06], [1.12, 0.14], [1.14, 0.3], [1.14, 2.25], [1.06, 2.42], [1.06, 2.56], [1.15, 2.6], [1.15, 2.68], [1.08, 2.7], [1.0, 2.66], [1.0, 2.4], [1.08, 2.22]], glass); g.castShadow = false; g.renderOrder = 2;
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.2), new THREE.MeshBasicMaterial({ alphaMap: glowTex, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.NormalBlending })); glow.rotation.x = -Math.PI / 2; glow.rotation.z = 0.6; glow.position.set(1.5, 0.04, -1.1); glow.renderOrder = 1;
    j.add(liquid, g, glow); j.userData = { liquid, glow }; scene.add(j); return j;
  });

  // Beeswax candle in a brass pan.
  const brass = new THREE.MeshStandardMaterial({ color: '#b98a3e', metalness: 1, roughness: 0.34, side: THREE.DoubleSide });
  const candle = new THREE.Group(); candle.add(lathe([[0, 0.02], [0.72, 0.02], [0.84, 0.14], [0.86, 0.14], [0.76, 0], [0, 0]], brass), lathe([[0.3, 0.02], [0.33, 0.3], [0.31, 0.3], [0.29, 0.06]], brass));
  const waxMat = new THREE.MeshPhysicalMaterial({ color: '#d69a3c', roughness: 0.42, emissive: '#7a3d06', emissiveIntensity: 0.28, clearcoat: 0.3 });
  candle.add(lathe([[0, 0.06], [0.27, 0.06], [0.265, 0.6], [0.272, 0.95], [0.262, 1.26], [0.245, 1.33], [0.2, 1.31], [0.12, 1.25], [0, 1.24]], waxMat));
  for (const [a, y, l] of [[0.6, 1.12, 0.3], [2.1, 1.02, 0.45], [5.2, 1.16, 0.22]]) { const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, l, 4, 10), waxMat); d.position.set(Math.cos(a) * 0.262, y, Math.sin(a) * 0.262); d.castShadow = true; candle.add(d); }
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.16, 8), new THREE.MeshBasicMaterial({ color: '#1a100a' })); wick.position.y = 1.31; candle.add(wick);
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, big: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; vec4 p = modelViewMatrix * vec4(0., 0., 0., 1.); p.xy += position.xy; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec2 v; uniform float t, big; void main(){ vec2 p = v * 2. - 1.; p.x += sin(t * 7. + v.y * 4.) * .07 * v.y; float y = v.y; float w = .5 * sqrt(max(0., y)) * pow(max(0., 1. - y), .9) * (1.5 + big); float d = abs(p.x) / max(w, .001); float a = smoothstep(1., .35, d) * smoothstep(0., .12, y); vec3 c = mix(vec3(1., .42, .06), vec3(1., .9, .6), smoothstep(1., .1, d)); c = mix(vec3(.15, .3, .9), c, smoothstep(.02, .25, y)); float halo = exp(-dot(p * vec2(1.6, 1.3), p * vec2(1.6, 1.3)) * 3.) * .16; gl_FragColor = vec4(c * a * 1.5 + vec3(1., .5, .15) * halo, 1.); }' }));
  flame.position.y = 1.72; flame.renderOrder = 5; candle.add(flame);
  const fire = new THREE.PointLight('#ff9a3c', 2.2, 7, 1.8); fire.position.y = 1.75; candle.add(fire); scene.add(candle);

  // Writing tool (pysachok): turned stick, brass cone bound on with wire.
  const tool = new THREE.Group(), stickMat = new THREE.MeshStandardMaterial({ map: dc, normalMap: dn, color: '#8a5a38', roughness: 0.55 });
  const cone = lathe([[0.014, 0], [0.035, 0.04], [0.13, 0.26], [0.145, 0.4], [0.13, 0.4]], brass, 24);
  const arm = new THREE.Group(); arm.position.y = 0.3; arm.rotation.z = -1.12;
  const stick = lathe([[0, 0], [0.06, 0.01], [0.075, 0.25], [0.085, 1.2], [0.1, 2.3], [0.085, 2.75], [0.04, 2.84], [0, 2.85]], stickMat, 20); stick.position.y = 0.05; arm.add(stick);
  for (let i = 0; i < 7; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.011, 6, 20), brass); w.rotation.x = Math.PI / 2 + 0.12 * (i % 2 ? 1 : -1); w.position.y = 0.1 + i * 0.023; arm.add(w); }
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.013, 6, 24), brass); loop.rotation.x = Math.PI / 2; loop.position.y = 0.29; tool.add(cone, arm, loop); scene.add(tool);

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
    dyes(egg) { S.place(egg.dyes.length - 1); egg.dyes.slice(1).forEach((d, i) => { const u = jars[i].userData; u.liquid.material.color.set(DYES[d]); u.liquid.material.emissive.set(DYES[d]); u.glow.material.color.set(DYES[d]); }); },
    hit(x, y, what) { ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2); ray.setFromCamera(ndc, cam); return ray.intersectObject(what, true)[0]; },
    onPlane(x, y, z) { ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2); ray.setFromCamera(ndc, cam); const r = ray.ray; return r.at((z - r.origin.z) / r.direction.z, V(0, 0, 0)); },
    screen(v) { tmp.copy(v).project(cam); return [((tmp.x + 1) / 2) * innerWidth, ((1 - tmp.y) / 2) * innerHeight]; },
    hold(p, n) { tool.position.copy(p); tool.quaternion.setFromUnitVectors(V(0, 1, 0), n); },
    pose() { body.rotation.y = refEgg.rotation.y = S.spin; tilt.rotation.x = refTilt.rotation.x = S.lean; egg.updateMatrixWorld(true); },
    draw(t) { S.pose(); flame.material.uniforms.t.value = t; fire.intensity = 2.1 + Math.sin(t * 13) * 0.14 + Math.sin(t * 7.3) * 0.2; gl.render(scene, cam); },
    flame,
    stamp(g, lon, lat, r) { const y = py(lat), ry = (r / 180) * H, rx = ((r / 360) * W) / Math.max(0.12, Math.cos((lat * Math.PI) / 180)); g.beginPath(); for (const o of [-W, 0, W]) { g.moveTo(px(lon) + o + rx, y); g.ellipse(px(lon) + o, y, rx, ry, 0, 0, 7); } g.fill(); },
    shelf(list) { // finished eggs side by side
      list.forEach((c, i) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; const g = new THREE.Group(), m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12 })); m.castShadow = m.receiveShadow = true; g.add(m, Object.assign(stand.clone(), {})); g.children[1].position.y = -1.52; const k = S.narrow ? 0.48 : 1; g.scale.setScalar(k); g.position.set((i - (list.length - 1) / 2) * 2.35 * k, 1.52 * k, 0); scene.add(g); S.extra.push(g); });
      for (const o of [egg, ref, tool, stand]) o.visible = false;
    },
    clearShelf() { S.extra.forEach((g) => scene.remove(g)); S.extra = []; for (const o of [egg, ref, tool, stand]) o.visible = true; },
  };
  S.resize(); return S;
}
