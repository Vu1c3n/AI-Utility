// Builds everything you see. Three layers share one camera and one depth buffer: outside (fog), room (baked light), and moving props (live light).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import LABELS from './assets/labels.json';
import LAY from './assets/layout.json';
import MAT from './assets/materials.json';
import LMAX from './assets/lightmaps.json';
import modelsUrl from './assets/models.glb?url';
const TEX = import.meta.glob('./assets/*.webp', { eager: true, query: '?url', import: 'default' });
export const L = LAY,
  V = (x, y, z) => new THREE.Vector3(x, z, -y); // Blender metres to three.js
export const LEAN = { off: -0.34, on: 0.14 };
export async function createScene(canvas, tick = () => {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.autoClear = false;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.15;
  r.info.autoReset = false;
  const out = new THREE.Scene(),
    room = new THREE.Scene(),
    prop = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(60, 1, 0.05, 400);
  const S = { r, out, room, prop, cam, lamp: 0, sky: 1, fog: 0, parts: {}, lights: {} };
  const tl = new THREE.TextureLoader(),
    load = async (n, srgb, rep = true) => {
      const t = await tl.loadAsync(TEX[`./assets/${n}.webp`]);
      t.flipY = false;
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 4;
      return t;
    };
  const names = [
      ...new Set(
        Object.values(MAT)
          .flatMap((m) => [m.tex, m.nrm, m.rgh])
          .filter(Boolean),
      ),
    ],
    tx = {};
  await Promise.all(
    names.map(async (n) => {
      tx[n] = await load(n, !/_[nr]$/.test(n), n !== 'labels');
      tick('paint', 1 / names.length);
    }),
  );
  tx.labels.generateMipmaps = true;
  tx.labels.anisotropy = 8;
  const lm = {};
  await Promise.all(
    ['near', 'far'].flatMap((n) =>
      ['lamp', 'sky'].map(async (s) => (lm[n + '_' + s] = await load(`lm_${n}_${s}`, false, false))),
    ),
  );
  tick('light', 1);
  // ---- baked light: two photographs of the same room, lamp only and sky only, mixed into one map whenever the light changes
  const mixCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    rt = {};
  const mixM = new THREE.ShaderMaterial({
      uniforms: { a: { value: null }, b: { value: null }, ka: { value: new THREE.Color() }, kb: { value: new THREE.Color() } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'varying vec2 u;uniform sampler2D a,b;uniform vec3 ka,kb;void main(){gl_FragColor=vec4(pow(texture2D(a,u).rgb,vec3(2.2))*ka+pow(texture2D(b,u).rgb,vec3(2.2))*kb,1.);}',
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
    mixQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mixM);
  mixQ.frustumCulled = false;
  for (const n of ['near', 'far']) {
    const i = lm[n + '_lamp'].image;
    rt[n] = new THREE.WebGLRenderTarget(i.width, i.height, {
      type: THREE.HalfFloatType,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
    });
    rt[n].texture.channel = 1;
  }
  S.relight = () => {
    for (const n of ['near', 'far']) {
      mixM.uniforms.a.value = lm[n + '_lamp'];
      mixM.uniforms.b.value = lm[n + '_sky'];
      mixM.uniforms.ka.value.setRGB(1.16, 1.24, 1.5).multiplyScalar(LMAX[n + '_lamp'] * S.lamp);
      mixM.uniforms.kb.value.copy(S.skyColor).multiplyScalar(LMAX[n + '_sky'] * (1 + 2.6 * (1 - S.lamp)));
      r.setRenderTarget(rt[n]);
      r.render(mixQ, mixCam);
    }
    r.setRenderTarget(null);
  };
  S.skyColor = new THREE.Color(0.03, 0.042, 0.062);
  // ---- materials by name
  const cache = {};
  const mat = (n, layer) => {
    const k = n + layer;
    if (cache[k]) return cache[k];
    const d = MAT[n];
    if (!d) throw Error('material ' + n);
    const c = new THREE.Color().fromArray(d.lin);
    const m = new THREE.MeshStandardMaterial({ name: n, color: c, roughness: d.rough, metalness: d.metal });
    if (d.tex) m.map = tx[d.tex];
    if (d.nrm) {
      m.normalMap = tx[d.nrm];
      m.normalScale.setScalar(n.startsWith('sc_') ? 1 : n === 'brass' ? 0.35 : 0.9);
    }
    if (d.rgh && layer !== 'out') m.roughnessMap = tx[d.rgh];
    if (d.emit) {
      m.emissive.copy(c);
      m.emissiveIntensity = d.emit;
    }
    if (layer === 'near' || layer === 'far') {
      m.lightMap = rt[layer].texture;
      m.lightMapIntensity = Math.PI;
      m.envMapIntensity = 0.3;
      if (n.startsWith('label')) m.envMapIntensity = 0.1;
    }
    if (layer === 'out') {
      m.envMapIntensity = 0;
      m.roughness = Math.max(0.55, m.roughness);
      if (d.metal) {
        m.metalness = 0.6;
        m.roughness = 0.35;
      }
    }
    if (n.startsWith('cloth')) m.side = THREE.DoubleSide;
    return (cache[k] = m);
  };
  S.mat = mat;
  const gl = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(modelsUrl);
  tick('models', 1);
  const G = {};
  gl.scene.updateMatrixWorld(true);
  for (const o of [...gl.scene.children]) G[o.name] = o;
  const OUT = ['outside', 'rails', 'sleeper', 'postTall', 'armStop', 'armDist', 'loco', 'coach', 'wagon', 'van', 'taillamp'];
  for (const [n, o] of Object.entries(G)) {
    const layer = n === 'near' || n === 'far' ? n : OUT.includes(n) ? 'out' : 'prop';
    o.traverse((m) => {
      if (m.isMesh) m.material = mat(m.material.name, layer);
    });
    if (layer === 'near' || layer === 'far') room.add(o);
    else if (layer === 'prop') prop.add(o);
  }
  // ---- outside
  const fogC = new THREE.Color(0.012, 0.019, 0.032);
  out.fog = new THREE.FogExp2(fogC, 0.014);
  out.background = fogC;
  S.fogC = fogC;
  out.add(G.outside, G.rails);
  const hemi = new THREE.HemisphereLight(new THREE.Color(0.35, 0.5, 0.8), new THREE.Color(0.05, 0.05, 0.05), 0.5),
    moon = new THREE.DirectionalLight(new THREE.Color(0.5, 0.65, 1), 0.35);
  moon.position.set(-30, 40, 30);
  out.add(hemi, moon);
  const spill = new THREE.PointLight(new THREE.Color(1, 0.74, 0.46), 0, 34, 1.6);
  spill.position.copy(V(0, 1.6, 1.2));
  out.add(spill);
  const head = new THREE.PointLight(new THREE.Color(1, 0.88, 0.68), 0, 46, 1.5),
    cab = new THREE.PointLight(new THREE.Color(1, 0.74, 0.42), 0, 16, 1.6),
    red = new THREE.PointLight(new THREE.Color(1, 0.06, 0.03), 0, 13, 1.7);
  out.add(head, cab, red);
  Object.assign(S.lights, { spill, head, cab, red, hemi, moon });
  // banks of fog behind the tracks: the far field softens into the sky, more with every train
  {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const x = c.getContext('2d'),
      im = x.createImageData(256, 128);
    for (let j = 0; j < 128; j++)
      for (let i = 0; i < 256; i++) {
        const u = (i / 256) * Math.PI * 2,
          top = 0.34 + 0.1 * Math.sin(u) + 0.06 * Math.sin(u * 3 + 1) + 0.03 * Math.sin(u * 7),
          k = Math.max(0, Math.min(1, (j / 128 - top + 0.34) / 0.6));
        const o = (j * 256 + i) * 4;
        im.data[o] = im.data[o + 1] = im.data[o + 2] = 255;
        im.data[o + 3] = 255 * k * k * (3 - 2 * k);
      }
    x.putImageData(im, 0, 0);
    S.mist = [20, 34, 55].map((y, i) => {
      const t = new THREE.CanvasTexture(c);
      t.wrapS = THREE.RepeatWrapping;
      t.repeat.x = 3;
      t.offset.x = i * 0.37;
      const h = 9 + i * 7,
        m = new THREE.Mesh(
          new THREE.PlaneGeometry(520, h),
          new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }),
        );
      m.position.copy(V(0, y, L.Z0 + h / 2 - 0.6));
      m.renderOrder = -3 - i;
      out.add(m);
      return m;
    });
  }
  const laneY = (x, loop) => {
    if (!loop) return L.YM;
    const s = (t) => t * t * (3 - 2 * t);
    return x < -52
      ? L.YM
      : x < -26
        ? L.YM + (L.YL - L.YM) * s((x + 52) / 26)
        : x < 76
          ? L.YL
          : x < 102
            ? L.YL - (L.YL - L.YM) * s((x - 76) / 26)
            : L.YM;
  };
  S.laneY = laneY;
  {
    const pos = [];
    for (let x = -168; x < 168; x += 0.76) pos.push([x, L.YM, 0]);
    for (let x = -46; x < 96; x += 0.76) {
      const a = laneY(x, true),
        b = laneY(x + 0.1, true);
      if (a - L.YM > 1.6) pos.push([x, a, Math.atan2(b - a, 0.1)]);
    }
    const M4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      e = new THREE.Euler();
    G.sleeper.traverse((m) => {
      if (!m.isMesh) return;
      const I = new THREE.InstancedMesh(m.geometry, m.material, pos.length);
      pos.forEach((p, i) => {
        e.set(0, p[2] + Math.sin(i * 12.9) * 0.012, 0);
        M4.compose(V(p[0], p[1], L.RAIL - 0.15), q.setFromEuler(e), new THREE.Vector3(1, 1, 1));
        M4.multiply(new THREE.Matrix4().makeScale(m.scale.x, m.scale.y, m.scale.z).setPosition(m.position));
        I.setMatrixAt(i, M4);
      });
      I.frustumCulled = false;
      out.add(I);
    });
  }
  const glowT = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d'),
      g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.08, 'rgba(255,255,255,.55)');
    g.addColorStop(0.3, 'rgba(255,255,255,.14)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  S.glow = (color, size) => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowT,
        color,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
        transparent: true,
      }),
    );
    s.scale.setScalar(size);
    s.userData.size = size;
    out.add(s);
    return s;
  };
  // semaphores stand on the far side of the line
  S.signals = {};
  for (const [n, x, y, type] of [
    [2, -55, L.YM + 2.05, 'armStop'],
    [6, 54, L.YM - 2.2, 'armStop'],
    [5, 73, L.YL + 2.1, 'armStop'],
  ]) {
    const p = G.postTall.clone();
    p.position.add(V(x, y, L.Z0));
    const a = G[type].clone();
    const piv = new THREE.Group();
    piv.position.copy(V(x, y, L.Z0 + 5.55));
    a.position.sub(new THREE.Vector3());
    piv.add(a);
    const w = new THREE.Group();
    w.add(p, piv);
    w.traverse((o) => (o.frustumCulled = true));
    out.add(w);
    const gl2 = S.glow(0xff2010, 2.2);
    gl2.position.copy(piv.position).add(new THREE.Vector3(-0.3, 0, 0.25));
    S.signals[n] = { arm: piv, glow: gl2, a: 0 };
  }
  // ---- trains. Lit compartments are drawn: lamp high on the wall, luggage rack, a few travellers, some blinds down
  const comp = Array.from({ length: 3 }, (_, v) => {
    let q = 31 + v * 977;
    const R = () => (q = (q * 16807) % 2147483647) / 2147483647;
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 128;
    const x = c.getContext('2d');
    for (let i = 0; i < 8; i++) {
      const X = i * 256,
        k = R() < 0.16 ? 0.16 : 0.75 + R() * 0.25,
        g = x.createRadialGradient(X + 128, 8, 6, X + 128, 40, 190);
      g.addColorStop(0, `rgb(${255 * k},${226 * k},${168 * k})`);
      g.addColorStop(0.35, `rgb(${236 * k},${176 * k},${104 * k})`);
      g.addColorStop(1, `rgb(${120 * k},${66 * k},${34 * k})`);
      x.fillStyle = g;
      x.fillRect(X, 0, 256, 128);
      x.fillStyle = `rgba(50,24,12,.55)`;
      x.fillRect(X + 20, 30, 216, 4);
      if (R() < 0.6) x.fillRect(X + 40 + R() * 90, 14, 50 + R() * 30, 16);
      x.fillStyle = 'rgba(34,16,10,.88)';
      const n = Math.floor(R() * 3.3);
      for (let j = 0; j < n; j++) {
        const px = X + 46 + j * 74 + R() * 26,
          hat = R() < 0.5;
        x.beginPath();
        x.ellipse(px, 82, 13, 16, 0, 0, 7);
        x.fill();
        x.beginPath();
        x.ellipse(px, 128, 32, 31, 0, 0, 7);
        x.fill();
        if (hat) {
          x.fillRect(px - 19, 68, 38, 5);
          x.fillRect(px - 12, 56, 24, 14);
        }
      }
      if (R() < 0.3) {
        x.fillStyle = `rgba(96,60,34,.96)`;
        x.fillRect(X + 84, 0, 88, 62 + R() * 40);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return new THREE.MeshBasicMaterial({ map: t, fog: true, color: new THREE.Color(2.1, 2.1, 2.1) });
  });
  const winG = new THREE.PlaneGeometry(16.7, 0.9),
    patchG = new THREE.PlaneGeometry(17, 5);
  patchG.rotateX(-Math.PI / 2);
  const patchM = (() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 128;
    const x = c.getContext('2d');
    for (let i = 0; i < 8; i++) {
      const g = x.createRadialGradient(64 + i * 128, 34, 4, 64 + i * 128, 44, 74);
      g.addColorStop(0, 'rgba(255,178,96,.62)');
      g.addColorStop(1, 'rgba(255,150,70,0)');
      x.fillStyle = g;
      x.fillRect(i * 128 - 20, 0, 168, 128);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({
      map: t,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      opacity: 0.34,
      fog: false,
    });
  })();
  S.patchM = patchM;
  S.makeTrain = (t) => {
    const g = new THREE.Group(),
      v = [];
    const add = (n, len) => {
      const o = new THREE.Group();
      o.add(G[n].clone());
      g.add(o);
      if (n === 'coach') {
        const w = new THREE.Mesh(winG, comp[(v.length + t.id.charCodeAt(0)) % 3]);
        w.position.copy(V(-8.8, -1.318, 2.5));
        const q = new THREE.Mesh(patchG, patchM);
        q.position.copy(V(-8.8, -4.1, L.Z0 - L.RAIL + 0.07));
        o.add(w, q);
      }
      v.push({ o, len, n });
    };
    add('loco', 9.6);
    for (let i = 0; i < t.cars; i++) t.kind === 'goods' ? add('wagon', 6.4) : add('coach', 18.2);
    if (t.kind === 'goods' && t.lamp) add('van', 7.3);
    const last = v[v.length - 1];
    if (t.lamp) {
      const l = G.taillamp.clone();
      l.position.copy(V(-(last.len - 0.55), -0.72, 1.62));
      last.o.add(l);
    }
    out.add(g);
    return { g, v, tail: t.lamp ? S.glow(0xff1c0c, 3.2) : null, headG: S.glow(0xffe2b0, 5) };
  };
  S.placeTrain = (m, x, loop) => {
    let p = x;
    for (const c of m.v) {
      const a = p - 1,
        b = p - c.len + 1.6,
        ya = laneY(a, loop),
        yb = laneY(b, loop),
        an = Math.atan2(ya - yb, a - b);
      c.o.position.copy(V(p, ya + Math.tan(an), L.RAIL));
      c.o.rotation.y = an;
      c.end = p - c.len;
      c.y = yb;
      p -= c.len;
    }
  };
  // steam: soft sprites that catch whatever light is near
  const pc = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * 6.3,
        d = Math.random() * 30,
        q = 18 + Math.random() * 22,
        X = 64 + Math.cos(a) * d,
        Y = 64 + Math.sin(a) * d,
        g = x.createRadialGradient(X, Y, 0, X, Y, q);
      g.addColorStop(0, 'rgba(255,255,255,.16)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(c);
  })();
  S.puffs = Array.from({ length: 34 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pc, transparent: true, depthWrite: false, opacity: 0 }));
    s.visible = false;
    s.userData = { life: 0 };
    out.add(s);
    return s;
  });
  // ---- props: pivots
  const P = S.parts;
  // things that can ask for your hand get their own metal, so they can catch the light when it is their turn
  const own = (o, n) => {
    let m;
    o.traverse((q) => {
      if (q.isMesh && q.material.name === n) {
        m ??= q.material.clone();
        m.emissive.setRGB(1, 0.62, 0.22);
        m.emissiveIntensity = 0;
        q.material = m;
      }
    });
    return m;
  };
  S.call = { tapL: own(G.tapL, 'brass'), tapR: own(G.tapR, 'brass') };
  for (let k = 1; k <= 7; k++) {
    P['lever' + k] = G['lever' + k];
    S.call['lever' + k] = own(G['lever' + k], 'steel');
    P['lever' + k].rotation.x = LEAN.off;
    P['catch' + k] = P['lever' + k].getObjectByName('catch' + k);
  }
  for (const n of ['domeL', 'domeR', 'tapL', 'tapR', 'hammerL', 'hammerR', 'needleL', 'needleR', 'needleD', 'phone', 'duster'])
    P[n] = G[n];
  P.duster.rotation.x = LEAN.off;
  P.tapL.scale.setScalar(1.3);
  P.tapR.scale.setScalar(1.3);
  P.home = Object.fromEntries(
    Object.entries(P)
      .filter(([k, o]) => o?.position)
      .map(([k, o]) => [k, o.position.clone()]),
  );
  const key = new THREE.PointLight(new THREE.Color(1, 0.74, 0.46), 0, 9, 2),
    fill = new THREE.PointLight(new THREE.Color(1, 0.74, 0.46), 0, 7, 2),
    stove = new THREE.PointLight(new THREE.Color(1, 0.38, 0.1), 1.6, 4, 2),
    nightF = new THREE.DirectionalLight(new THREE.Color(0.4, 0.55, 0.9), 0.12);
  key.position.copy(V(...L.lamps[0]));
  fill.position.copy(V(...L.lamps[1]));
  stove.position.copy(V(-1.95, -0.1, 0.34));
  nightF.position.set(0, 2, -4);
  const body = new THREE.PointLight(new THREE.Color(1, 0.82, 0.62), 0, 4, 2);
  body.position.copy(V(0.35, -1.5, 1.95));
  S.lights.body = body;
  prop.add(key, fill, stove, nightF, body);
  Object.assign(S.lights, { key, fill, stove, nightF });
  // bulb glow, glass that only adds reflection, lamps in the track diagram
  S.bulbs = L.lamps.map((p) => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowT, color: 0xffc070, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    s.position.copy(V(...p));
    s.scale.setScalar(0.7);
    room.add(s);
    return s;
  });
  const glass = new THREE.MeshStandardMaterial({
    color: 0,
    roughness: 0.16,
    metalness: 0,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    envMapIntensity: 0.3,
  });
  S.glass = glass;
  const gw = new THREE.Mesh(new THREE.PlaneGeometry(5.5, L.HEAD - L.SILL), glass);
  gw.position.copy(V(0, L.YF + 0.06, (L.HEAD + L.SILL) / 2));
  room.add(gw);
  for (const s of [-1, 1]) {
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2.05, L.HEAD - L.SILL), glass);
    q.position.copy(V(s * (L.XW + 0.06), 0.03, (L.HEAD + L.SILL) / 2));
    q.rotation.y = (-s * Math.PI) / 2;
    room.add(q);
  }
  const px = (m) => (40 + ((m + 330) / 460) * 1200) / 1280,
    dia = new THREE.Group();
  dia.position.copy(V(0, L.SY + 0.03, L.SZ + 0.172));
  dia.rotation.x = -0.12;
  prop.add(dia);
  S.dots = {};
  for (const [n, m, y] of [
    ['near', -205, 290],
    ['home', -135, 290],
    ['main', 8, 290],
    ['loop', 8, 170],
    ['away', 118, 290],
  ]) {
    const d = new THREE.Mesh(
      new THREE.SphereGeometry(0.0078, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0x3a0c0a, emissive: 0xff2a14, emissiveIntensity: 0, roughness: 0.25 }),
    );
    d.position.set((px(m) - 0.5) * 0.5, (0.5 - y / 480) * 0.1875, 0.003);
    d.scale.z = 0.5;
    dia.add(d);
    S.dots[n] = d;
  }
  // reflections for brass, steel and gloss paint come from the room itself
  const pm = new THREE.PMREMGenerator(r);
  S.reflect = () => {
    const cr = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType }),
      cc = new THREE.CubeCamera(0.05, 60, cr);
    cc.position.copy(V(0, -0.35, 1.55));
    const e = [room.environment, prop.environment];
    room.environment = prop.environment = null;
    const tm = r.toneMapping;
    r.toneMapping = THREE.NoToneMapping;
    r.autoClear = true;
    cc.update(r, room);
    r.autoClear = false;
    r.toneMapping = tm;
    const t = pm.fromCubemap(cr.texture);
    S.env?.dispose();
    S.env = t;
    room.environment = prop.environment = t.texture;
    cr.dispose();
  };
  S.setLight = (lamp, sky) => {
    S.lamp = lamp;
    S.relight();
    key.intensity = 11 * lamp;
    fill.intensity = 2.4 * lamp;
    S.lights.body.intensity = 2.1 * lamp;
    spill.intensity = 26 * lamp;
    for (const b of S.bulbs) b.material.opacity = 0.75 * lamp;
    for (const k of ['bulbfar', 'bulbnear']) if (cache[k]) cache[k].emissiveIntensity = 8 * lamp + 0.01;
  };
  S.render = () => {
    r.info.reset();
    r.setRenderTarget(null);
    r.clear();
    r.render(out, cam);
    r.render(room, cam);
    r.render(prop, cam);
  };
  // on a tall screen the code card at the end of the shelf is out of view, so a copy hangs between the rods
  const cardMap = () => {
    const t = tx.labels.clone();
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const cardG = new THREE.PlaneGeometry(0.58, 0.725),
    [u0, v0, u1, v1] = LABELS.card;
  cardG.setAttribute('uv', new THREE.Float32BufferAttribute([u0, 1 - v1, u1, 1 - v1, u0, 1 - v0, u1, 1 - v0], 2));
  const card = new THREE.Mesh(cardG, new THREE.MeshStandardMaterial({ map: cardMap(), roughness: 0.6 }));
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(0.43, 0.32, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x4a150c, roughness: 0.5 }),
  );
  back.scale.set(1.44, 2.38, 1);
  card.position.copy(V(0, L.SY + 0.03, L.SZ + 0.71));
  back.position.copy(V(0, L.SY + 0.04, L.SZ + 0.71));
  prop.add(card, back);
  S.size = (w, h) => {
    card.visible = back.visible = w / h < 0.8;
    r.setPixelRatio(Math.min(devicePixelRatio, w * h > 1.3e6 ? 1.5 : 2));
    r.setSize(w, h, false);
    cam.aspect = w / h;
    const need = 2 * Math.atan(0.52);
    S.back = cam.aspect < 0.8 ? 0.36 : 0;
    cam.fov = Math.min(97, Math.max(h < 480 ? 53 : 61, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(need / 2) / cam.aspect))));
    cam.updateProjectionMatrix();
  };
  S.setLight(0);
  S.reflect();
  // draw everything once, in steps, so the first look round never stutters and the loading bar keeps moving
  S.warmUp = async (step) => {
    const g = ['loco', 'coach', 'wagon', 'van', 'taillamp'].map((n) => {
      const o = G[n].clone();
      o.position.add(V(0, 9, 0));
      out.add(o);
      return o;
    });
    for (const a of [-1, 0, 1]) {
      cam.position.copy(V(0, -1.3, 1.66));
      cam.rotation.set(0, a, 0, 'YXZ');
      cam.updateMatrixWorld();
      S.render();
      step(1 / 3);
      await new Promise((r) => setTimeout(r, 30));
    }
    for (const o of g) out.remove(o);
  };
  return S;
}
