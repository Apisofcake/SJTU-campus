'use strict';
const T = THREE,
  D = window.CAMPUS_DATA,
  $ = (id) => document.getElementById(id),
  view = $('viewport');
let renderer;
try {
  renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
} catch (error) {
  $('loading').querySelector('small').textContent = '请使用支持 WebGL 的浏览器并开启硬件加速。';
  throw error;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
view.prepend(renderer.domElement);
Object.assign(renderer.domElement.style, {
  width: '100%',
  height: '100%',
  display: 'block',
  position: 'absolute',
  inset: '0',
  touchAction: 'none',
});
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(34, 1, 1, 18000),
  ctrl = new OrbitControls(camera, renderer.domElement);
ctrl.maxPolarAngle = 1.41;
ctrl.minDistance = 22;
ctrl.maxDistance = 14000;
ctrl.enableDamping = true;
ctrl.dampingFactor = 0.14;
ctrl.screenSpacePanning = false;
ctrl.zoomSpeed = 1.15;
const hemi = new T.HemisphereLight(0xfffaff, 0xc7d6ef, 1.84),
  sun = new T.DirectionalLight(0xffefcf, 2.05);
sun.position.set(-580, 870, 460);
scene.add(hemi, sun);
let seed = 1896;
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  choose = (a) => a[Math.floor(rand() * a.length)];
const canvas = (w, h) => {
  let c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const texture = (c) => {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
};
const mat = (color) => new T.MeshLambertMaterial({ color, side: T.DoubleSide });
function mesh(g, m, x = 0, y = 0, z = 0) {
  let a = new T.Mesh(g, m);
  a.position.set(x, y, z);
  scene.add(a);
  return a;
}
function outline(r) {
  const shape = new T.Shape(r[0].map(([x, z]) => new T.Vector2(x, -z)));
  for (let h of r.slice(1)) shape.holes.push(new T.Path(h.map(([x, z]) => new T.Vector2(x, -z))));
  return shape;
}
const base = mesh(
  new T.ExtrudeGeometry(outline([D.boundary]), { depth: 28, bevelEnabled: false }).rotateX(
    -Math.PI / 2,
  ),
  mat(0xd9c9ae),
  0,
  -28.2,
);
const W = 4096,
  H = 2304,
  S = W / 2560;
const terrain = canvas(W, H),
  ctx = terrain.getContext('2d', { willReadFrequently: true });
ctx.setTransform(S, 0, 0, S, 1280 * S, 720 * S);
ctx.lineJoin = ctx.lineCap = 'round';
function trace(rings) {
  ctx.beginPath();
  for (const p of rings) {
    p.forEach(([x, z], i) => (i ? ctx.lineTo(x, z) : ctx.moveTo(x, z)));
    ctx.closePath();
  }
}
function fill(r, c) {
  trace(r);
  ctx.fillStyle = c;
  ctx.fill('evenodd');
}
function line(p, c, w) {
  ctx.beginPath();
  for (let [x, z] of p) ctx.lineTo(x, z);
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.stroke();
}
trace([D.boundary]);
ctx.clip();
ctx.fillStyle = '#b8cf95';
ctx.fillRect(-1280, -720, 2560, 1440);
for (const [c, r] of D.g)
  fill(r, c === 'wood' ? '#92b57f' : choose(['#aacf91', '#adca85', '#9ec68a', '#afcb91']));
for (const [c, r] of D.s) fill(r, c === 'track' ? '#cb694c' : '#619e84');
for (let [c, p, sub, br] of D.r) {
  if (c === 'rail') continue;
  let w =
    { motorway: 11, path: 3.4, service: 7, minor: 11, tertiary: 12, primary: 16, secondary: 14 }[
      c
    ] || 5;
  if (p.some(([x, z]) => Math.abs(z + 5) < 10 && x > 0) && Math.abs(p[0][1] - p.at(-1)[1]) < 12)
    w = 14;
  line(p, '#e1ddc9', w + 3);
  line(p, c === 'path' ? '#f1e6d0' : c === 'motorway' ? '#909c99' : '#b7b7aa', w);
}
for (const r of D.w) {
  trace(r);
  ctx.strokeStyle = '#ddd7b6';
  ctx.lineWidth = 4;
  ctx.stroke();
  fill(r, '#61b5ba');
  ctx.save();
  ctx.clip('evenodd');
  ctx.strokeStyle = '#3c999f';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = '#97d6cf';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}
for (let [c, p, sub, br] of D.r)
  if (br === 'bridge') {
    line(p, '#f5ead5', c === 'path' ? 6 : 13);
    line(p, '#b2b3a6', c === 'path' ? 4 : 9);
  }
function track(x, z, rot, scale = 1) {
  ctx.save();
  ctx.translate(x, z);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#ce654b';
  ctx.beginPath();
  ctx.roundRect(-48, -90, 96, 180, 48);
  ctx.fill();
  for (let j = 0; j < 8; j++) {
    let r = 47 - j * 1.27;
    ctx.beginPath();
    ctx.roundRect(-r, -42 - r, 2 * r, 84 + 2 * r, r);
    ctx.strokeStyle = '#ffe9c7';
    ctx.lineWidth = 0.35;
    ctx.stroke();
  }
  ctx.fillStyle = '#599862';
  ctx.beginPath();
  ctx.roundRect(-37, -79, 74, 158, 37);
  ctx.fill();
  for (let k = 0; k < 10; k++) {
    ctx.fillStyle = k % 2 ? '#72ad66' : '#7db66c';
    ctx.fillRect(-33, -52 + k * 10.4, 66, 10.4);
  }
  ctx.lineWidth = 0.68;
  ctx.strokeStyle = '#fff4d9';
  ctx.strokeRect(-33, -52, 66, 104);
  ctx.beginPath();
  ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
  ctx.stroke();
  line(
    [
      [-33, 0],
      [33, 0],
    ],
    '#fff4d9',
    0.7,
  );
  for (let sign of [-1, 1]) {
    ctx.strokeRect(-20, 52 * sign, 40, -16 * sign);
    ctx.strokeRect(-9, 52 * sign, 18, -5.5 * sign);
  }
  ctx.restore();
}
track(-971, 337, -0.02);
track(-443, 376, 0.112);
track(211, -550, -0.02, 0.93);
for (const [c, r, x, z] of D.s)
  if (
    c === 'pitch' &&
    !(z > 280 && Math.abs(x + 443) < 65) &&
    !(z > 245 && Math.abs(x + 970) < 60)
  ) {
    let xs = r[0].map((v) => v[0]),
      zs = r[0].map((v) => v[1]);
    let w = Math.max(...xs) - Math.min(...xs),
      h = Math.max(...zs) - Math.min(...zs);
    if (w < 13 || h < 13) continue;
    ctx.save();
    trace(r);
    ctx.clip();
    let nx = Math.max(1, Math.round(w / 18)),
      nz = Math.max(1, Math.round(h / 30));
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        let dx = w / nx,
          dz = h / nz,
          px = Math.min(...xs) + dx * i,
          pz = Math.min(...zs) + dz * j;
        ctx.fillStyle = i % 2 ? '#59988d' : '#599087';
        ctx.fillRect(px, pz, dx, dz);
        ctx.lineWidth = 0.38;
        ctx.strokeStyle = '#f7ead1';
        ctx.strokeRect(px + 1, pz + 1, dx - 2, dz - 2);
        ctx.strokeRect(px + 1, pz + dz * 0.5, dx - 2, 0.1);
        ctx.beginPath();
        ctx.arc(px + dx / 2, pz + dz / 2, 2.3, 0, Math.PI * 2);
        ctx.stroke();
      }
    ctx.restore();
  }
for (let b of D.b) {
  let { r, x, z, id, h } = b;
  b.height = h === 5 ? (x > -880 && x < -485 && z < -245 ? 19 : choose([15, 18, 19, 21, 22])) : h;
  const values = {
    7: 20,
    19: 4,
    38: 5,
    48: 5,
    51: 25,
    55: 16,
    65: 27,
    66: 25,
    110: 15,
    121: 21,
    149: 14,
    151: 21,
    153: 4,
    154: 3,
    156: 19,
    157: 9,
    173: 15,
    250: 21,
    251: 23,
    252: 21,
    293: 7,
  };
  if (values[id]) b.height = values[id];
  if (b.kind === '待核实' && h === 5) b.height = 7;
  if (id === 153 || id === 293) continue;
  trace(r);
  ctx.lineWidth = 9;
  ctx.strokeStyle = '#dfd8c4';
  ctx.stroke();
  fill(r, '#b8ac94');
}
const mask = ctx.getImageData(0, 0, W, H).data;
function usable(x, z) {
  if (x <= -1279 || x >= 1279 || z <= -719 || z >= 719) return false;
  let i = 4 * (Math.floor((z + 720) * S) * W + Math.floor((x + 1280) * S));
  return mask[i + 3] > 245 && mask[i + 1] > mask[i] + 12 && mask[i + 1] > mask[i + 2] + 22;
}
const trees = [],
  cells = new Set();
function plant(x, z, R = 3 + rand() * 3.8) {
  if (
    !usable(x, z) ||
    !usable(x - 2, z) ||
    !usable(x + 2, z) ||
    !usable(x, z + 2) ||
    !usable(x, z - 2)
  )
    return;
  let k = Math.floor(x / 7) + ',' + Math.floor(z / 7);
  if (cells.has(k)) return;
  cells.add(k);
  trees.push([x, z, R]);
}
for (let [c, p] of D.r) {
  if (!['service', 'minor', 'tertiary'].includes(c)) continue;
  for (let i = 1; i < p.length; i++) {
    let [x, z] = p[i - 1],
      dx = p[i][0] - x,
      dz = p[i][1] - z,
      len = Math.hypot(dx, dz);
    for (let j = 3; j < len; j += 12.7)
      for (let side of [-9, 9])
        plant(x + (dx * j - dz * side) / len, z + (dz * j + dx * side) / len, 3.5 + rand() * 1.9);
  }
}
for (let i = 0; i < 10200; i++) {
  let x = rand() * 2340 - 1120,
    z = rand() * 1310 - 705;
  if ((x > 540 && x < 890 && z > 0 && z < 315) || (x > 550 && x < 840 && z > -165 && z < 0))
    continue;
  plant(x, z);
}
for (let [x, z, r] of trees) {
  ctx.fillStyle = '#34584a40';
  ctx.beginPath();
  ctx.ellipse(x + r * 0.95, z - r * 0.5, r * 1.5, r * 0.96, -0.52, 0, Math.PI * 2);
  ctx.fill();
}
for (let { r, height: h } of D.b) {
  ctx.save();
  ctx.translate(0.45 * h, -0.34 * h);
  fill(r, '#35484142');
  ctx.restore();
  trace(r);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#37483c30';
  ctx.stroke();
}
for (let i = 0; i < 44000; i++) {
  ctx.fillStyle = rand() > 0.5 ? '#fff9d416' : '#2747280d';
  ctx.fillRect(rand() * 2500 - 1250, rand() * 1400 - 700, rand() * 2 + 0.6, rand() * 2 + 0.6);
}
for (let r of D.w) {
  ctx.save();
  trace(r);
  ctx.clip('evenodd');
  let xs = r[0].map((p) => p[0]),
    zs = r[0].map((p) => p[1]);
  let x0 = Math.min(...xs),
    z0 = Math.min(...zs),
    w = Math.max(...xs) - x0,
    h = Math.max(...zs) - z0;
  for (let i = 0; i < w * h * 0.012; i++) {
    let x = x0 + w * rand(),
      z = z0 + h * rand();
    line(
      [
        [x, z],
        [x + 1 + rand() * 6, z],
      ],
      '#e7fffb66',
      0.6,
    );
  }
  ctx.restore();
}
const surface = mesh(
  new T.PlaneGeometry(2560, 1440).rotateX(-Math.PI / 2),
  new T.MeshLambertMaterial({ map: texture(terrain), alphaTest: 0.4 }),
  0,
  0.01,
);
const batches = new Map();
function add(kind, color, x, y, z, w, h, d, angle = 0, tilt = 0) {
  if (!batches.has(kind)) batches.set(kind, []);
  batches.get(kind).push([color, x, y, z, w, h, d, angle, tilt]);
}
const box = (...args) => add('box', ...args);
for (let [x, z, r] of trees) {
  let h = r * (1.05 + rand() * 0.74),
    c = choose([
      0x588b4a, 0x4a895f, 0x639959, 0x769f4e, 0x89ad50, 0x367c59, 0x578953, 0x81aa67, 0x3f7957,
      0xa4b856,
    ]);
  add('trunk', 0x846444, x, h * 0.49, z, 0.34, h, 0.34);
  add(rand() < 0.13 ? 'cone' : 'crown', c, x, h + 0.6, z, r, h * 0.86, r * 0.95, rand() * 6);
}
