const apron = new T.Group();
scene.add(apron);
apron.visible = false;
function paving(color, x, z, w, d, y) {
  const a = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat(color));
  a.position.set(x, y, z);
  apron.add(a);
}
paving(0xc5bca9, 0, 75, 480, 150, -0.12);
paving(0x909694, 0, 49, 480, 21, 0.09);
paving(0x9da19c, 0, 19, 21, 39, 0.08);
for (let j = -25; j < 26; j++) paving(0xfff7de, 9 * j, 49, 4, 0.25, 0.13);
for (let j = -6; j <= 6; j++) paving(0xefe9d8, 1.4 * j, 34, 0.7, 4, 0.16);
const buildings = D.b.map((b) => {
  const { id, x, z, n, kind: k, alias, code, r } = b;
  const y = id === 252 ? 70 : id === 7 ? 32 : b.height + 2;
  let span = Math.max(...r[0].map(([u, v]) => Math.hypot(x - u, z - v)));
  const d =
    k === '待核实'
      ? '未查到可靠楼名。这里显示的是模型编号，不是校方门牌。'
      : `${k} · ${code}　${id >= 319 ? '参考校方地图补绘' : '参考地图轮廓重建'}。${n.includes('翼') || n.includes('侧') ? '方位用于区分分区，不代表正式楼名。' : '拖动环绕查看，点击相邻楼栋可直接切换。'}`;
  return { b, n, k, x, z, y, d, alias, code, dist: Math.max(100, span * 3.6, y * 3.5) };
});
const byId = (id) => buildings.find((p) => p.b.id === id);
const lakes = [
  ['思源湖', -778, 266, 3],
  ['涵泽湖', -160, -72, 2],
  ['致远湖', 630, 85, 7],
  ['捭阖塘', -283, -231, 1],
].map(([n, x, z, water]) => ({
  n,
  x,
  z,
  water,
  k: '水系',
  y: 1,
  dist: 460,
  d: '校园水系 · 拖动查看湖边建筑，点击楼栋即可切换近景。',
}));
const field = {
  n: '南区体育场',
  x: -443,
  z: 376,
  y: 1,
  k: '体育',
  d: '南区体育馆南侧的田径场。',
  dist: 370,
};
const highlights = [
  ...gates.slice(0, 3),
  byId(65),
  lakes[0],
  byId(252),
  byId(151),
  lakes[1],
  byId(250),
  byId(121),
  byId(156),
  byId(7),
  field,
  byId(284),
  lakes[2],
  byId(210),
  byId(327),
];
const landmarks = [
  ...new Set([
    ...highlights,
    ...gates,
    ...lakes,
    ...buildings.sort((a, b) => a.n.localeCompare(b.n, 'zh', { numeric: true })),
  ]),
];
const routes = highlights.length,
  tip = document.createElement('div');
tip.id = 'tip';
view.append(tip);
const ray = new T.Raycaster(),
  objects = [],
  invisible = new T.MeshBasicMaterial({ side: T.DoubleSide });
function picker(p, g, x = 0, y = 0, z = 0, rot = 0) {
  let m = new T.Mesh(g, invisible);
  m.position.set(x, y, z);
  m.rotation.y = rot;
  m.updateMatrixWorld();
  m.userData.entry = p;
  objects.push(m);
  return m;
}
for (let [i, p] of landmarks.entries()) {
  p.i = i;
  if (p.b) {
    const roofVertices = fittedRoofs.get(p.b.id);
    let g = new T.ExtrudeGeometry(outline(p.b.r), {
      depth: p.b.height + (roofVertices ? 0.02 : 0.6),
      bevelEnabled: false,
    }).rotateX(-Math.PI / 2);
    if (roofVertices) {
      const vertices = [...g.attributes.position.array, ...roofVertices];
      g.dispose();
      g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    }
    p.target = picker(p, g);
    if (p.b.id === 252) picker(p, new T.BoxGeometry(17, 66, 17), 501, 33, -114);
  }
  if (p.turn != null) {
    let j = gates.indexOf(p);
    picker(
      p,
      new T.BoxGeometry([32, 96, 39][j] || 18, [12, 19, 12][j] || 7, [36, 17, 13][j] || 6),
      p.x,
      p.y,
      p.z,
      p.turn,
    );
  }
  if (p.water != null) picker(p, new T.ShapeGeometry(outline(D.w[p.water])).rotateX(-Math.PI / 2));
  if (p === field) picker(p, new T.BoxGeometry(94, 1, 170), p.x, 0, p.z);
}
picker(lakes[2], new T.ShapeGeometry(outline(D.w[6])).rotateX(-Math.PI / 2));
const tint = mesh(
  new T.BufferGeometry(),
  new T.MeshBasicMaterial({
    color: 0xffb34c,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -2,
  }),
);
tint.visible = false;
let selected = -1,
  auto = false,
  night = false,
  showLabels = true,
  flight = null,
  touring = false,
  tourIndex = 0,
  nextTour = 0,
  group = '全部',
  dirty = true,
  frame = 0;
const toast = (text) => {
  $('toast').textContent = text;
  $('toast').classList.add('visible');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $('toast').classList.remove('visible'), 2000);
};
const norm = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s·-]/g, '');
const list = $('landmark-list');
function populate() {
  let q = norm($('search').value);
  let a = landmarks.filter(
    (p) =>
      ({
        全部: true,
        校门: p.turn != null,
        宿舍: p.k === '宿舍',
        教学: p.k === '教学科研',
        待核实: p.k === '待核实',
      })[group] &&
      norm(
        [p.n, p.alias || '', p.k, p.code || '', p.turn != null ? '校门' : ''].join(' '),
      ).includes(q),
  );
  if (q) a.sort((a, b) => Number(norm(b.n) === q) - Number(norm(a.n) === q));
  $('count').textContent = a.length + ' 处';
  list.replaceChildren();
  for (let p of a) {
    const btn = document.createElement('button');
    btn.className = 'landmark' + (p.i === selected ? ' active' : '');
    btn.dataset.id = p.i;
    btn.innerHTML = '<span class="dot"></span><span><strong></strong><small></small></span>';
    btn.querySelector('strong').textContent = p.n;
    btn.querySelector('small').textContent = p.k + (p.code ? ' · ' + p.code : '');
    btn.onclick = () => select(p.i);
    list.append(btn);
  }
  if (!a.length) list.textContent = '未找到，试试其他名称或分类';
  list.scrollTop = list.scrollLeft = 0;
  dirty = true;
}
for (let cat of ['全部', '校门', '宿舍', '教学', '待核实']) {
  const el = document.createElement('button');
  el.textContent = cat;
  el.classList.toggle('active', group === cat);
  el.onclick = () => {
    group = cat;
    for (let c of $('filters').children) c.classList.toggle('active', c === el);
    $('search').value = '';
    populate();
  };
  $('filters').append(el);
}
$('search').oninput = () => {
  if (group !== '全部') {
    group = '全部';
    for (let el of $('filters').children) el.classList.toggle('active', el.textContent === group);
  }
  populate();
};
$('search').onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing) list.querySelector('button')?.click();
};
for (let p of landmarks) {
  let el = document.createElement('button');
  p.el = el;
  el.className = 'map-label' + (p.i >= routes ? ' minor' : '');
  el.style.display = 'none';
  el.textContent = p.n;
  el.onclick = () => select(p.i);
  $('labels').append(el);
}
function stopTour() {
  touring = false;
  $('tour').classList.remove('active');
}
function fly(target, pos, ms = 950) {
  const t = new T.Vector3(...target),
    v = new T.Vector3(...pos);
  flight = {
    t,
    v,
    old: ctrl.target.clone(),
    from: camera.position.clone(),
    start: performance.now(),
    ms,
  };
  tip.textContent = '';
  dirty = true;
}
function overview() {
  let f = Math.max(0.855, 1.27 / camera.aspect);
  return [1350 * f + 40, 2450 * f, 2590 * f + 80];
}
function mark(i) {
  selected = i;
  for (const p of landmarks) p.el.classList.toggle('active', p.i === i);
  for (let b of list.children) b.classList.toggle('active', +b.dataset.id === i);
  const p = landmarks[i];
  apron.visible = p?.turn != null;
  if (apron.visible) {
    apron.position.set(p.x, 0, p.z);
    apron.rotation.y = p.turn;
  }
  tint.visible = !!p?.target;
  if (tint.visible) tint.geometry = p.target.geometry;
  dirty = true;
}
function home(animate = true) {
  stopTour();
  mark(-1);
  $('detail-title').textContent = '闵行校区全景';
  $('detail-desc').textContent =
    '点楼看近景，放大显示分栋楼名。可搜索“东34”“电院1号楼”或“拖鞋门”。';
  $('detail-coord').textContent = '上海市闵行区 · 东川路800号';
  if (animate) fly([25, 0, -40], overview());
  else {
    ctrl.target.set(25, 0, -40);
    camera.position.set(...overview());
    ctrl.update();
  }
}
function select(i, tour = false) {
  const p = landmarks[i];
  if (!p) return;
  if (!tour) stopTour();
  mark(i);
  $('detail-title').textContent = p.n;
  $('detail-desc').textContent = p.d;
  $('detail').scrollTop = 0;
  let e = 0.93969 * p.x + 0.34202 * p.z,
    s = -0.34202 * p.x + 0.93969 * p.z;
  $('detail-coord').textContent =
    `${(31.027 - s / 110870).toFixed(5)}° N · ${(121.432 + e / 95480).toFixed(5)}° E`;
  let gate = p.turn != null,
    angle = gate ? p.turn + 0.085 : 0.39,
    dist = gate
      ? Math.max(p.dist, (([36, 103, 44][gates.indexOf(p)] || 23) * 1.8) / camera.aspect)
      : p.dist * Math.max(1, 1.22 / camera.aspect),
    rise = gate ? 0.19 : 0.68,
    tar = gate ? p.y : p.y * 0.46;
  fly(
    [p.x, tar, p.z],
    [
      p.x + Math.sin(angle) * dist * Math.cos(rise),
      tar + dist * Math.sin(rise),
      p.z + Math.cos(angle) * dist * Math.cos(rise),
    ],
  );
  if (!tour) list.querySelector('.active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function hit(x, y) {
  let r = view.getBoundingClientRect();
  ray.setFromCamera(
    { x: ((x - r.left) / r.width) * 2 - 1, y: 1 - ((y - r.top) / r.height) * 2 },
    camera,
  );
  return ray.intersectObjects(objects, false)[0]?.object.userData.entry;
}
let down,
  hover = 0;
const screen = renderer.domElement;
ctrl.addEventListener('start', () => {
  flight = null;
  stopTour();
  tip.textContent = '';
});
ctrl.addEventListener('change', () => (dirty = true));
screen.onpointerdown = (e) => {
  down = e.isPrimary ? [e.clientX, e.clientY] : null;
};
screen.onpointerup = (e) => {
  if (down && e.button === 0 && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) {
    let p = hit(e.clientX, e.clientY);
    if (p) select(p.i);
  }
  down = null;
};
screen.onpointercancel = () => (down = null);
screen.onpointermove = (e) => {
  if (e.buttons || flight || e.pointerType !== 'mouse' || performance.now() - hover < 40) return;
  hover = performance.now();
  let p = hit(e.clientX, e.clientY);
  screen.style.cursor = p ? 'pointer' : 'grab';
  tip.textContent = p?.n || '';
  if (p) {
    tip.style.left =
      Math.max(4, Math.min(view.clientWidth - tip.offsetWidth - 5, e.offsetX + 12)) + 'px';
    tip.style.top = Math.max(2, e.offsetY - 41) + 'px';
  }
};
screen.onpointerleave = () => (tip.textContent = '');
$('stat-buildings').textContent = buildings.length;
$('stat-trees').textContent = (batches.get('trunk') || [])
  .filter((a) => a[4] === 0.34)
  .length.toLocaleString();
$('home').onclick = () => home();
$('top').onclick = () => {
  stopTour();
  mark(-1);
  home(false);
  fly([30, 0, -40], [30, Math.max(2750, 4200 / camera.aspect), -39]);
};
$('rotate').onclick = () => {
  auto = !auto;
  $('rotate').classList.toggle('active', auto);
};
$('labels-toggle').onclick = () => {
  showLabels = !showLabels;
  $('labels').hidden = !showLabels;
  dirty = true;
};
$('tour').onclick = () => {
  if (touring) {
    stopTour();
    return;
  }
  auto = false;
  $('rotate').classList.remove('active');
  touring = true;
  $('tour').classList.add('active');
  tourIndex = 0;
  select(0, true);
  nextTour = performance.now() + 5400;
};
function resize() {
  let w = view.clientWidth,
    h = view.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  dirty = true;
}
new ResizeObserver(resize).observe(view);
resize();
populate();
home(false);
function updateLabels() {
  let taken = [],
    w = view.clientWidth,
    h = view.clientHeight,
    dist = camera.position.distanceTo(ctrl.target),
    gate = landmarks[selected]?.turn != null && dist < 350;
  for (let p of selected < 0
    ? landmarks
    : [landmarks[selected], ...landmarks.filter((p) => p.i !== selected)]) {
    let el = p.el;
    let ok =
      !gate &&
      (p.i === selected ||
        p.i < routes ||
        dist < 1050 ||
        (p.turn != null && group === '校门') ||
        (dist < 1800 && p.k !== '待核实' && p.k !== '宿舍'));
    if (ok) {
      const pt = new T.Vector3(p.x, p.turn != null ? p.y * 2.1 + 1 : p.y + 3, p.z).project(camera);
      let x = ((pt.x + 1) * w) / 2,
        y = ((1 - pt.y) * h) / 2,
        r = 22 + p.n.length * 6;
      ok =
        Math.abs(pt.z) < 1 &&
        x > r &&
        x < w - r &&
        y > 85 &&
        y < h - 40 &&
        !taken.some(([a, b, c]) => Math.abs(a - x) < c + r && Math.abs(b - y) < 31);
      if (ok) {
        taken.push([x, y, r]);
        el.style.left = x + 'px';
        el.style.top = y + 'px';
      }
    }
    el.style.display = ok ? '' : 'none';
  }
  $('compass').style.transform = `rotate(${(ctrl.getAzimuthalAngle() * 180) / Math.PI + 20}deg)`;
  let scale = h / (2 * Math.tan((camera.fov * Math.PI) / 360) * dist),
    m = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((v) => scale * v >= 36) || 1000;
  $('scale-line').parentElement.firstChild.textContent = m + ' m';
  $('scale-line').style.width = scale * m + 'px';
}
function animate(now) {
  requestAnimationFrame(animate);
  if (flight) {
    let f = flight,
      t = Math.max(0, Math.min(1, (now - f.start) / f.ms)),
      k = t * t * (3 - 2 * t);
    camera.position.lerpVectors(f.from, f.v, k);
    ctrl.target.lerpVectors(f.old, f.t, k);
    camera.position.y += Math.sin(k * Math.PI) * Math.min(400, f.old.distanceTo(f.t) * 0.32);
    if (t === 1) flight = null;
    dirty = true;
  }
  ctrl.autoRotate = auto && !flight && !touring;
  ctrl.autoRotateSpeed = 0.45;
  ctrl.update();
  if (touring && now > nextTour) {
    tourIndex = (tourIndex + 1) % routes;
    select(tourIndex, true);
    nextTour = now + 5400;
  }
  if (!dirty) return;
  apron.visible =
    landmarks[selected]?.turn != null && camera.position.distanceTo(ctrl.target) < 390;
  camera.near = Math.max(0.45, Math.min(100, camera.position.y * 0.06));
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  if (showLabels) updateLabels();
  dirty = false;
}
function setNight(value) {
  dirty = true;
  night = value;
  hemi.intensity = night ? 0.68 : 1.84;
  hemi.color.set(night ? 0x91afff : 0xfffaff);
  hemi.groundColor.set(night ? 0x314456 : 0xc7d6ef);
  sun.intensity = night ? 0.65 : 2.05;
  sun.color.set(night ? 0xa8baff : 0xffefcf);
  scene.background = new T.Color(night ? 0x1b2e3b : 0xf3efe6);
  scene.fog = null;
  lights.visible = night;
  windowMats.forEach(({ m, day, night: n }) => {
    m.map = night ? n : day;
    m.emissive.set(night ? 0x866c39 : 0x000000);
    m.emissiveMap = night ? n : null;
    m.emissiveIntensity = night ? 0.35 : 0;
    m.needsUpdate = true;
  });
  document.body.classList.toggle('night', night);
  $('night').classList.toggle('active', night);
  $('night').setAttribute('aria-pressed', night);
  $('mode').textContent = night ? '月夜' : '晴日';
}
$('night').onclick = () => setNight(!night);
$('sources-toggle').onclick = () => $('sources').showModal();
$('sources-close').onclick = () => $('sources').close();
$('sources').onclick = (e) => {
  if (e.target === $('sources')) $('sources').close();
};
$('capture').onclick = () => {
  renderer.render(scene, camera);
  let a = document.createElement('a');
  a.download = '上海交通大学-闵行校区-' + (night ? '月夜' : '晴日') + '.png';
  a.href = renderer.domElement.toDataURL('image/png');
  a.click();
  toast('校园效果图已导出');
};
setNight(false);
requestAnimationFrame(animate);
$('loading').style.display = 'none';
window.campus = {
  ready: true,
  landmarks,
  buildings,
  hit,
  select,
  home,
  camera,
  scene,
  renderer,
  ctrl,
  objects,
  get selected() {
    return selected;
  },
};
