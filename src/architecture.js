const wallSets = new Map(),
  roofSet = { p: [], c: [] };
function facade(style, night) {
  let c = canvas(512, 512),
    g = c.getContext('2d');
  let colors = ['#b26147', '#c78061', '#c7b49a', '#dfd4bb', '#935043', '#84a8b1', '#d1b49c'];
  g.fillStyle = colors[style];
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      let x = i * 128,
        y = j * 128;
      g.fillStyle = '#342a2626';
      g.fillRect(x, y, 128, 5);
      g.fillStyle = '#fff7df65';
      g.fillRect(x, y + 6, 128, 4);
      let mx = style === 5 ? 3 : style === 3 ? 24 : style === 4 ? 8 : 17,
        my = style === 5 ? 6 : style === 3 ? 35 : 22;
      g.fillStyle = '#714f433b';
      g.fillRect(x + mx - 5, y + my - 5, 138 - 2 * mx, 138 - 2 * my);
      g.fillStyle =
        night && (i * 5 + j * 3 + style) % 7 < 4
          ? '#ffda8e'
          : choose(['#416477', '#507684', '#73919a', '#688491']);
      g.fillRect(x + mx, y + my, 128 - 2 * mx, 128 - 2 * my);
      g.fillStyle = '#f3e9d9';
      g.fillRect(x + mx - 3, y + 126 - my, 134 - 2 * mx, 5);
      g.fillStyle = '#ede8debb';
      g.fillRect(x + 63, y + my, 3, 128 - 2 * my);
      g.fillRect(x + mx, y + my + 16, 128 - 2 * mx, 3);
      g.fillStyle = '#b9dbdf38';
      g.fillRect(x + mx, y + my, 126 - 2 * mx, 19);
      if (style === 4 || style === 5) {
        g.fillStyle = '#e8d9c8';
        g.fillRect(x + 2, y, 6, 128);
      }
    }
  let t = texture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
function wall(style, a, b, h, y = 0) {
  let x = a[0],
    z = a[1],
    u = b[0],
    v = b[1],
    len = Math.hypot(u - x, v - z);
  if (len < 0.2) return;
  let s = wallSets.get(style);
  if (!s) {
    s = { p: [], uv: [] };
    wallSets.set(style, s);
  }
  let k = Math.max(1, Math.round(len / (style === 5 ? 2.4 : 3.4))) / 4,
    n = Math.max(1, Math.round((h - y) / 3.75)) / 4;
  s.p.push(x, y, z, u, y, v, u, h, v, x, y, z, u, h, v, x, h, z);
  s.uv.push(0, 0, k, 0, k, n, 0, 0, k, n, 0, n);
}
function roof(r, h, color) {
  let shape = outline(r),
    geo = new T.ShapeGeometry(shape).rotateX(-Math.PI / 2).toNonIndexed(),
    p = geo.getAttribute('position');
  let col = new T.Color(color);
  for (let i = 0; i < p.count; i++) {
    roofSet.p.push(p.getX(i), h, p.getZ(i));
    roofSet.c.push(col.r, col.g, col.b);
  }
  geo.dispose();
}
function trim(r, h, color, w = 0.55, t = 0.8) {
  for (let ring of r)
    for (let i = 1; i < ring.length; i++) {
      let [x, z] = ring[i - 1],
        [xx, zz] = ring[i];
      let len = Math.hypot(xx - x, zz - z);
      if (len > 0.6)
        box(color, (x + xx) / 2, h, (z + zz) / 2, len + w, t, w, -Math.atan2(zz - z, xx - x));
    }
}
function within(x, z, r) {
  let yes = false;
  for (let ring of r) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      let [a, b] = ring[i],
        [c, d] = ring[j];
      if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a) yes = !yes;
    }
  }
  return yes;
}
const fittedRoofs = new Map();
function buildDormRoof(id, sections) {
  const vertices = [];
  for (const { tiles, fascia, ridge } of sections) {
    for (const [points, material] of [[tiles, 0xbc674e], [fascia, 0xe6ceaf]]) {
      const color = new T.Color(material);
      for (const vertex of points) {
        vertices.push(...vertex);
        roofSet.p.push(...vertex);
        roofSet.c.push(color.r, color.g, color.b);
      }
    }
    const [[x, y, z], [u, , v]] = ridge;
    box(0xa7533b, (x + u) / 2, y, (z + v) / 2, Math.hypot(u - x, v - z), 0.16, 0.26,
      -Math.atan2(v - z, u - x));
  }
  fittedRoofs.set(id, vertices);
}
for (const building of D.b) {
  const { id, r, height: h, x, z } = building;
  if (id === 293 || id === 153) continue;
  const dorm = building.kind === '宿舍';
  const sections = dormRoofSections(building);
  let style = dorm ? choose([0, 1, 2, 6]) : choose([0, 0, 1, 1, 2, 3, 4, 6]);
  if ([65, 51, 7, 173, 149, 292, 285].includes(id)) style = 5;
  if ([250, 151, 251, 252, 156, 284, 283, 282].includes(id)) style = 4;
  if (id === 121) style = 3;
  for (let ring of r) for (let i = 1; i < ring.length; i++) wall(style, ring[i - 1], ring[i], h);
  let color = dorm
    ? choose([0xb3745d, 0xc48c70, 0xc68168, 0xadb6b0])
    : choose([0xcac5b8, 0xd6c8b1, 0xc5bba9, 0xaaa9a0, 0xd0d1c6]);
  if ([65, 51, 7, 173, 292, 285].includes(id)) color = 0x9cb3b7;
  roof(r, h, sections.length ? 0xb6afa1 : color);
  trim(r, h + 0.14, 0xeee5d0, 0.75, 0.75);
  trim(r, 0.85, 0xa79782, 0.5, 1.6);
  if (h > 11 && r[0].length < 42) {
    for (let j = 0; j < 4; j++) {
      let xx = x + (rand() - 0.5) * 32,
        zz = z + (rand() - 0.5) * 12;
      if (
        [
          [3, 2],
          [3, -2],
          [-3, -2],
          [-3, 2],
        ].every(([dx, dz]) => within(xx + dx, zz + dz, r))
      ) {
        // Preserve the seeded sequence for later buildings without piercing fitted roofs.
        if (sections.length) break;
        box(0xa4a598, xx, h + 0.85, zz, 5, 1.7, 3);
        box(0xe5dfcc, xx, h + 1.8, zz, 5.4, 0.22, 3.4);
        break;
      }
    }
  }
  if (sections.length) {
    buildDormRoof(id, sections);
  } else if (dorm && r[0].length <= 7 && h > 12) {
    let xs = r[0].map((p) => p[0]),
      zs = r[0].map((p) => p[1]),
      w = Math.max(...xs) - Math.min(...xs),
      d = Math.max(...zs) - Math.min(...zs);
    if (w > d * 2 && d < 24) {
      let cx = (Math.max(...xs) + Math.min(...xs)) / 2,
        cz = (Math.max(...zs) + Math.min(...zs)) / 2;
      for (let sign of [-1, 1])
        add(
          'slope',
          0xb96b50,
          cx,
          h + 1.25,
          cz + sign * d * 0.245,
          w * 0.994,
          0.5,
          d * 0.536,
          0,
          sign * 0.3,
        );
    }
  }
}
const windowMats = [];
for (const [key, s] of wallSets) {
  let geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(s.p, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(s.uv, 2));
  geo.computeVertexNormals();
  let day = facade(key, false),
    night = facade(key, true),
    m = new T.MeshLambertMaterial({ map: day, side: T.DoubleSide });
  windowMats.push({ m, day, night });
  mesh(geo, m);
}
let roofs = new T.BufferGeometry();
roofs.setAttribute('position', new T.Float32BufferAttribute(roofSet.p, 3));
roofs.setAttribute('color', new T.Float32BufferAttribute(roofSet.c, 3));
roofs.computeVertexNormals();
mesh(roofs, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
const brick = 0xae5945,
  stone = 0xe6d6b8,
  blue = 0x486f80,
  dark = 0x665044;
function clock(x, z) {
  box(brick, x, 27, z, 15, 54, 16);
  for (let y of [23, 39, 51, 55]) box(stone, x, y, z, 17, 1.4, 18);
  for (let sx of [-1, 1])
    for (let sz of [-1, 1]) box(stone, x + sx * 7.5, 39, z + sz * 7.7, 1.35, 32, 1.35);
  add('spire', 0x695448, x, 61, z, 13, 13, 13, Math.PI / 4);
  add('trunk', dark, x, 69, z, 0.32, 7, 0.32);
  let dial = canvas(256, 256),
    g = dial.getContext('2d');
  g.fillStyle = '#ffefd0';
  g.beginPath();
  g.arc(128, 128, 123, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#514437';
  g.lineWidth = 9;
  g.stroke();
  g.translate(128, 128);
  for (let i = 0; i < 12; i++) {
    g.rotate(Math.PI / 6);
    g.fillStyle = '#654934';
    g.fillRect(-3, 91, 6, 20);
  }
  g.beginPath();
  g.moveTo(-52, -40);
  g.lineTo(0, 0);
  g.lineTo(54, -71);
  g.stroke();
  let m = new T.MeshBasicMaterial({ map: texture(dial), transparent: true, side: T.DoubleSide });
  for (let i = 0; i < 4; i++) {
    let a = (Math.PI * i) / 2;
    let f = mesh(new T.PlaneGeometry(8, 8), m, x + Math.sin(a) * 7.68, 45, z + Math.cos(a) * 8.18);
    f.rotation.y = a;
  }
}
clock(501, -114);
for (let x of [4, 83, 160]) {
  box(0x638d9b, x, 28.8, -117, 28, 3.5, 33);
  for (let j = -2; j <= 2; j++) box(0xe8e6d8, x + 5 * j, 30.8, -117, 0.5, 0.65, 34);
}
for (let i = 0; i < 10; i++) {
  let a = (2 * Math.PI * i) / 10;
  box(stone, 45 + Math.cos(a) * 23.1, 39, -62 + Math.sin(a) * 17, 1.25, 22, 1.25);
}
box(stone, 116, 29, -65, 80, 2.4, 17);
for (let i = 0; i < 12; i++) box(stone, 76 + i * 7, 14, -55, 1.1, 28, 1.1);
for (let i = 0; i < 7; i++) {
  box(stone, 46, 1.8 - i * 0.25, -35 + i * 1.35, 39 + i, 3.4 - i * 0.5, 1.6);
}
for (let i = 0; i < 16; i++) {
  let a = (i * Math.PI) / 8;
  box(stone, -1030 + 55 * Math.cos(a), 11, -575 + 53 * Math.sin(a), 2, 22, 2);
}
add('dome', 0xbac6c2, -1030, 19, -575, 58, 11, 56);
add('disc', 0x7794a0, -1030, 30, -575, 14, 1, 14);
for (const [x, z, scale] of [
  [-741, 296, 1],
  [-197, -125, 1.15],
  [85, -360, 1.1],
]) {
  for (let sx of [-1, 1])
    for (let sz of [-1, 1])
      box(brick, x + sx * 2.3 * scale, 2.8, z + sz * 2.3 * scale, 0.46, 5.6, 0.46);
  add('spire', 0x536867, x, 6.2, z, 5.9 * scale, 3.6, 5.9 * scale, Math.PI / 4);
}
function lettering(text, x, y, z, w, h, turn = 0) {
  let c = canvas(1024, 150),
    g = c.getContext('2d');
  g.fillStyle = '#ffe6ad';
  g.textAlign = 'center';
  g.font = 'bold 111px Microsoft YaHei, sans-serif';
  g.fillText(text, 512, 118);
  let a = mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({
      map: texture(c),
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    x,
    y,
    z,
  );
  a.rotation.y = turn;
}
