const gates = [
  {
    n: '思源门',
    x: -790,
    z: 520,
    y: 5,
    k: '校园入口',
    d: '东川路800号。1987年建成的校门桥，白色双拱从南侧起拱，向北合一。依据校史与照片重建拱梁和七索，跨度估算，桥位沿道路向校内移。',
    turn: 0,
    dist: 67,
    alias: '拖鞋门 凌云桥 校门桥 西南门 东川路800号',
  },
  {
    n: '凯旋门',
    x: 702,
    z: 523,
    y: 8,
    k: '校园入口',
    d: '东川路600号南大门，2006年启用。按校方公布的18.96米高度建模，门洞、花岗岩分缝和两翼柱廊据照片近似，广场缩短并内移。',
    turn: 0,
    dist: 85,
    alias: '南大门 南门 东川路600号',
  },
  {
    n: '东大门',
    x: 1185,
    z: -8,
    y: 5,
    k: '校园入口',
    d: '宣怀大道东端的京宫式校门。按校方公布的全长38米、脊高12米及主五开间、两翼各三开间重建。彩画、石狮和金水桥简化。',
    turn: Math.PI / 2,
    dist: 61,
    alias: '东门 庙门 紫气东来门 莲花路5000号 莲花南路5000号',
  },
  {
    n: '北一门',
    x: -856,
    z: -695,
    y: 3,
    k: '校园入口',
    d: '剑川路901号。按校方地图及道路落位，入口略向校内移，门亭、雨棚为示意。',
    turn: Math.PI,
    dist: 58,
    alias: '北1门 剑川路901号',
  },
  {
    n: '北二门',
    x: -89,
    z: -687,
    y: 3,
    k: '校园入口',
    d: '剑川路701号。按校方地图及道路落位，入口略向校内移，车道与门亭为示意。',
    turn: Math.PI,
    dist: 58,
    alias: '北2门 剑川路701号',
  },
  {
    n: '北三门',
    x: 692,
    z: -696,
    y: 3,
    k: '校园入口',
    d: '剑川路601号。按校方地图沿道路内移，门亭、雨棚为示意。',
    turn: Math.PI,
    dist: 58,
    alias: '北3门 剑川路601号',
  },
  {
    n: '西二门',
    x: -1111,
    z: -157,
    y: 3,
    k: '校园入口',
    d: '沧源路1101号。按校方地图沿道路内移，门亭、雨棚为示意。',
    turn: -Math.PI / 2,
    dist: 58,
    alias: '西2门 沧源路1101号',
  },
  {
    n: '游泳馆门',
    x: -1110,
    z: 129,
    y: 3,
    k: '校园入口',
    d: '沧源路1001号，致远游泳健身馆北侧。按校方地图沿道路内移，门亭、雨棚为示意。',
    turn: -Math.PI / 2,
    dist: 58,
    alias: '游泳馆校门 西一门 西1门 致远游泳健身馆门 沧源路1001号',
  },
  {
    n: '南二门',
    x: 80,
    z: 575,
    y: 4,
    k: '校园入口',
    d: '东川路700号。按校方地图位置内移，门亭为示意。',
    turn: 0,
    dist: 58,
    alias: '南2门 东川路700号',
  },
  {
    n: '南三门',
    x: -521,
    z: 594,
    y: 4,
    k: '校园入口',
    d: '东川路750号。依据校方地图标注布置，造型为示意。',
    turn: 0,
    dist: 58,
    alias: '南3门 东川路750号',
  },
  {
    n: '东三门',
    x: 1209,
    z: 277,
    y: 4,
    k: '校园入口',
    d: '莲花南路一侧，邻近新工程馆。依据校方地图标注布置，造型为示意。',
    turn: Math.PI / 2,
    dist: 58,
    alias: '东3门 莲花南路',
  },
];
{
  const side = [-1, 1],
    ivory = 0xeee7d7,
    granite = 0xb9afa2,
    edge = 0x948e82,
    ink = 0x39444a,
    glass = 0x426777;
  // 地形已批量生成树木。只排除与门区重叠的树冠和对应树干，保留其它实例的顺序。
  const clearings = [
    [19, 21],
    [53, 16],
    [24, 21],
    [12, 7],
    [12, 7],
    [12, 7],
    [10, 6],
    [9.5, 6],
  ];
  const overGate = ([, x, , z, w]) =>
    gates.some((g, i) => {
      let [a, b] = clearings[i] || [11, 7],
        dx = Math.abs(x - g.x),
        dz = Math.abs(z - g.z);
      if (Math.abs(g.turn) === Math.PI / 2) [dx, dz] = [dz, dx];
      return dx < a + w * 0.8 && dz < b + w * 0.8;
    });
  const cut = new Set();
  for (let kind of ['cone', 'crown'])
    for (let item of batches.get(kind) || []) if (overGate(item)) cut.add(item[1] + ',' + item[3]);
  for (let kind of ['cone', 'crown', 'trunk'])
    if (batches.has(kind))
      batches.set(
        kind,
        batches.get(kind).filter((t) => !cut.has(t[1] + ',' + t[3])),
      );
  const positions = [],
    colors = [];
  for (const [index, g] of gates.entries()) {
    const co = Math.cos(g.turn),
      si = Math.sin(g.turn);
    const point = (x, y, z) => [g.x + x * co + z * si, y, g.z + z * co - x * si];
    const block = (c, x, y, z, w, h, d, a = 0) => box(c, ...point(x, y, z), w, h, d, g.turn + a);
    const round = (c, x, y, z, r, h, d = r) => add('disc', c, ...point(x, y, z), r, h, d, g.turn);
    const bead = (c, x, y, z, r, h = r, d = r) =>
      add('crown', c, ...point(x, y, z), r, h, d, g.turn);
    function quad(c, a, b, u, v) {
      const col = new T.Color(c);
      for (let p of [a, b, u, a, u, v]) {
        positions.push(...point(...p));
        colors.push(col.r, col.g, col.b);
      }
    }
    function strip(c, rings, closed = true) {
      for (let i = 1; i < rings.length; i++) {
        let a = rings[i - 1],
          b = rings[i];
        for (let j = 0; j < a.length - (closed ? 0 : 1); j++) {
          let k = (j + 1) % a.length;
          quad(c, a[j], a[k], b[k], b[j]);
        }
      }
    }
    function rod(c, a, b, r) {
      let axis = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
      let e = new T.Vector3(1, 0, 0);
      if (Math.abs(axis.x) > 0.9) e.set(0, 1, 0);
      e.cross(axis).normalize().multiplyScalar(r);
      let f = axis.clone().cross(e);
      strip(
        c,
        [a, b].map((p) =>
          side.flatMap((u) =>
            side.map((v) =>
              new T.Vector3(...p)
                .addScaledVector(e, u)
                .addScaledVector(f, u * v)
                .toArray(),
            ),
          ),
        ),
      );
    }
    function sign(text, x, y, z, w, h, depth, bg, fg, frame = '', vertical = false) {
      const scale = 860 / Math.max(w, h),
        c = canvas(Math.round(w * scale), Math.round(h * scale)),
        ctx = c.getContext('2d');
      let W = c.width,
        H = c.height,
        sz = Math.min(W / (vertical ? 1 : text.length), H / (vertical ? text.length : 1));
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      if (frame) {
        ctx.strokeStyle = frame;
        ctx.lineWidth = sz * 0.055;
        let m = sz * 0.065;
        ctx.strokeRect(m, m, W - 2 * m, H - 2 * m);
      }
      ctx.fillStyle = fg;
      ctx.font = `bold ${sz * 0.79}px KaiTi, STKaiti, SimSun, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      [...text].forEach((ch, i) => {
        let d = (i - (text.length - 1) / 2) * sz * 0.95;
        ctx.fillText(ch, W / 2 + (vertical ? 0 : d), H / 2 + (vertical ? d : 0));
      });
      let m = new T.MeshBasicMaterial({ map: texture(c) });
      for (let s of side) {
        let a = mesh(new T.PlaneGeometry(w, h), m, ...point(x, y, z + s * (depth / 2 + 0.025)));
        a.rotation.y = g.turn + (s < 0 ? Math.PI : 0);
      }
    }
    function lion(x, z, floor) {
      const pale = 0xe5dfd2,
        shade = 0xc6c2b9;
      block(shade, x, floor + 0.4, z, 1.44, 0.8, 1.7);
      for (let y of [0.1, 0.78]) block(pale, x, floor + y, z, 1.6, 0.19, 1.88);
      bead(pale, x, floor + 1.48, z - 0.13, 0.62, 0.84, 0.68);
      bead(shade, x, floor + 2.26, z + 0.15, 0.65, 0.65, 0.59);
      bead(pale, x, floor + 2.22, z + 0.47, 0.53, 0.48, 0.48);
      bead(pale, x, floor + 2.11, z + 0.84, 0.34, 0.22, 0.21);
      for (let s of side) {
        round(pale, x + s * 0.3, floor + 1.31, z + 0.47, 0.18, 0.87);
        bead(pale, x + s * 0.3, floor + 1, z + 0.64, 0.24, 0.18, 0.23);
        bead(pale, x + s * 0.43, floor + 2.62, z + 0.35, 0.19);
        bead(edge, x + s * 0.21, floor + 2.34, z + 0.866, 0.067);
      }
    }
    if (index === 0) {
      const white = 0xf4f2e8;
      block(0xb9b8ae, 0, 0.08, 0, 36, 0.16, 40);
      block(0x969895, 0, 0.18, 0, 25, 0.06, 40);
      for (let s of side) {
        block(ivory, s * 14.8, 0.21, 0, 4.6, 0.2, 40);
        for (let i = -9; i <= 9; i++) block(ivory, 16.6 * s, 0.87, i * 2, 0.29, 1.15, 0.31);
        for (let h of [0.64, 1.37]) block(white, 16.6 * s, h, 0, 0.21, 0.16, 37);
        for (let i = -4; i <= 4; i++) block(0xf8e6af, 6 * s, 0.227, 4.4 * i, 0.13, 0.03, 2.1);
        block(granite, 14.9 * s, 0.66, 17, 2, 1.08, 2.4);
        let rings = [];
        for (let i = 0; i <= 42; i++) {
          let t = i / 42,
            x = s * (14.9 - 13.8 * t),
            y = 1 + 10 * t + 20 * t * (1 - t),
            z = 17 - 21 * t;
          rings.push(
            [
              [-0.58, 0],
              [0.58, 0],
              [0.58, 1.14],
              [-0.58, 1.14],
            ].map(([dx, dy]) => [x + dx, y + dy, z]),
          );
        }
        strip(white, rings);
        quad(white, ...rings[0]);
      }
      let tail = [];
      for (let i = 0; i <= 32; i++) {
        let t = i / 32,
          y = 11 - 6.67 * t - 3.73 * t * t,
          z = -4 - 14 * t,
          w = 1.68 - 0.89 * t;
        tail.push([
          [-w, y, z],
          [w, y, z],
          [w, y + 1.14, z],
          [-w, y + 1.14, z],
        ]);
      }
      strip(white, tail);
      quad(white, ...tail[0]);
      quad(white, ...tail.at(-1));
      block(0xd3cab7, 0, 0.55, -5, 3, 0.75, 28);
      block(0x668354, 0, 0.98, -5, 2.74, 0.18, 27);
      for (let j = -3; j <= 3; j++)
        rod(0x697881, [j * 0.5, 11.37, -4.18], [j * 0.18, 0.95, 6.15 - Math.abs(j) * 0.32], 0.061);
      block(granite, 0, 1.34, 7, 6.8, 2.3, 1.1);
      block(0x73503a, 0, 1.48, 7, 6.6, 1.79, 1.2);
      sign('上海交通大学', 0, 1.48, 7, 6.6, 1.79, 1.2, '#533328', '#ffe4a2', '#dbb675');
      block(0xc9bbac, -17, 3.21, 17.9, 2.5, 6.15, 1.72);
      sign('交通大學', -17, 3.24, 17.9, 1.55, 5.45, 1.72, '#f1e8d8', '#332621', '', true);
      block(glass, 10.1, 1.92, 15, 3.25, 3.39, 3.7);
      block(ivory, 10.1, 0.82, 15, 3.32, 1.25, 3.74);
      block(ink, 10.1, 3.68, 15, 4.3, 0.3, 4.5);
      for (let s of side)
        for (let t of side) block(ivory, 10.1 + s * 1.58, 2.5, 15 + t * 1.82, 0.16, 2.14, 0.16);
    } else if (index === 1) {
      const ash = 0xd6cfc2,
        joint = 0x938a81;
      block(0xb6b4ab, 0, 0.066, 0, 104, 0.132, 30);
      block(0x969894, 0, 0.157, 0, 34, 0.05, 30);
      round(granite, 0, 0.2, 0, 11.85, 0.13, 14.3);
      round(ivory, 0, 0.28, 0, 11.6, 0.06, 14);
      for (let i = 0; i < 4; i++)
        block(
          i % 2 ? ash : granite,
          0,
          0.396 + i * 0.17,
          0,
          19.7 - i * 0.53,
          0.18,
          10.4 - i * 0.74,
        );
      block(ash, 0, 1.94, 0, 7.35, 2, 1.55);
      block(edge, 0, 1.08, 0, 7.62, 0.24, 1.8);
      sign('交通大學', 0, 2, 0, 7.29, 1.75, 1.55, '#d5cbb8', '#231e19');
      for (let s of side) {
        lion(s * 9, 5.92, 0.31);
        block(joint, s * 8.25, 9.96, 0, 2.47, 18, 6.8);
        for (let i = 0; i < 24; i++)
          block(i % 4 === 1 ? 0xd9d3c8 : ash, s * 8.25, 1.335 + i * 0.75, 0, 2.54, 0.714, 6.86);
        for (let f of side) {
          let x = s * 7.08,
            z = f * 3.53;
          round(ash, x, 3.51, z, 0.37, 4.72);
          for (let [y, w, h] of [
            [1.18, 1.22, 0.46],
            [1.55, 0.95, 0.28],
            [5.74, 0.95, 0.32],
            [6.12, 1.24, 0.44],
            [6.42, 1.69, 0.2],
          ])
            block(ivory, x, y, z, w, h, w);
        }
        let profile = [
          [7.04, 13.26],
          [5.93, 13.26],
          [5.93, 14.02],
          [3.78, 15.18],
          [2.68, 15.18],
          [2.68, 15.94],
          [7.04, 15.94],
        ];
        let faces = side.map((f) => profile.map(([x, y]) => [x * s, y, f * 3.36]));
        strip(ash, faces);
        for (let p of faces) for (let j = 0; j < 6; j++) quad(ash, p[j], p[j + 1], p[6], p[6]);
        for (let f of side) {
          let outer = [
              [0, 16.36],
              [2.08, 16.36],
              [3.44, 17.47],
              [2.08, 18.5],
              [0, 18.5],
            ],
            inner = outer.map(([x, y]) => [x * 0.8, 17.42 + (y - 17.42) * 0.55]);
          strip(
            granite,
            [
              outer.map(([x, y]) => [s * x, y, f * 3.31]),
              inner.map(([x, y]) => [s * x, y, f * 3.49]),
            ],
            false,
          );
          quad(
            0xc6bdaf,
            [0, 16.84, f * 3.49],
            [1.67 * s, 16.84, f * 3.49],
            [1.67 * s, 18.02, f * 3.49],
            [0, 18.02, f * 3.49],
          );
          quad(
            0xc6bdaf,
            [1.67 * s, 16.84, f * 3.49],
            [2.76 * s, 17.45, f * 3.49],
            [1.67 * s, 18.02, f * 3.49],
            [1.67 * s, 18.02, f * 3.49],
          );
        }
        let lane = (t) => [
          s * (18.5 + 30.7 * Math.sin(t * 1.19)),
          0.3 + 21 * (1 - Math.cos(t * 1.19)),
        ];
        for (let i = 0; i <= 9; i++) {
          let t = i / 9,
            [x, z] = lane(t),
            a = -s * Math.atan2(21 * Math.sin(t * 1.19), 30.7 * Math.cos(t * 1.19));
          for (let row of side) {
            let u = x + row * 1.38 * Math.sin(a),
              v = z + row * 1.38 * Math.cos(a);
            round(ash, u, 3.3, v, 0.41, 5.6);
            for (let [y, h, w] of [
              [0.5, 0.71, 1.21],
              [0.97, 0.22, 0.98],
              [5.93, 0.3, 1.05],
              [6.24, 0.32, 1.24],
            ])
              block(ivory, u, y, v, w, h, w, a);
          }
          if (i === 0) continue;
          let [l, q] = lane(t - 1 / 9),
            w = Math.hypot(x - l, z - q),
            b = -Math.atan2(z - q, x - l);
          for (let [y, h, d, c] of [
            [0.25, 0.23, 5, ash],
            [6.55, 0.53, 4.16, ash],
            [6.95, 0.31, 4.6, ivory],
            [7.25, 0.3, 4.01, granite],
          ])
            block(c, (x + l) / 2, y, (z + q) / 2, w + 0.39, h, d, b);
        }
      }
      block(joint, 0, 17.42, 0, 12.97, 3.06, 6.4);
      for (let i = 0; i < 4; i++) block(ash, 0, 16.317 + i * 0.75, 0, 13, 0.72, 6.55);
      block(ash, 0, 15.78, 0, 14.2, 0.32, 6.44);
      for (let x of [-2.55, 0, 2.55]) block(granite, x, 15.54, 0, 0.14, 0.18, 6.46);
      for (let z of [-3, -1, 1, 3]) block(granite, 0, 15.54, z, 5.22, 0.18, 0.14);
    } else if (index === 2) {
      const red = 0xb43525,
        wallRed = 0xb85440,
        teal = 0x236359,
        tile = 0x225552,
        gold = 0xe5b563,
        azure = 0x24507a;
      block(0xc5baaa, 0, 0.07, 0, 45, 0.14, 30);
      block(0xdfd5c2, 0, 0.1225, 12, 14, 0.245, 24);
      for (let s of side) {
        block(0x65aaad, s * 14, 0.094, 17.5, 13, 0.188, 10);
        for (let i = 0; i <= 8; i++) {
          let z = 7 + 2 * i,
            x = s * 6.58;
          block(ivory, x, 0.99, z, 0.44, 1.5, 0.46);
          bead(ivory, x, 1.89, z, 0.28, 0.37, 0.28);
          if (i === 0 || i === 7) {
            round(ink, x, 3.11, z, 0.1, 2.8);
            round(ink, x, 4.69, z, 0.33, 0.73);
            round(gold, x, 4.69, z, 0.35, 0.51);
            round(ink, x, 5.14, z, 0.43, 0.17);
          }
        }
        for (let y of [0.41, 1.42]) block(ivory, 6.58 * s, y, 15, 0.39, 0.29, 16.42);
        for (let i = 0; i < 32; i++) block(ivory, 6.58 * s, 0.91, 7 + i * 0.5, 0.16, 0.86, 0.16);
        lion(8.46 * s, 6.35, 0.14);
      }
      function roofTiles(x, w, d, h, rise, lip) {
        let ridge = w - d * 0.87;
        const row = (s, t, u) => [
          x + (ridge + (w - ridge) * t) * u,
          h + rise * (1 - t) ** 1.72 + lip * t ** 2 * Math.abs(u) ** 6,
          s * d * t,
        ];
        for (let s of side) {
          let rings = [];
          for (let i = 0; i <= 10; i++)
            rings.push(Array.from({ length: 29 }, (_, j) => row(s, i / 10, j / 14 - 1)));
          strip(tile, rings, false);
          for (let i = 0; i < 28; i++) {
            let a = rings[10][i],
              b = rings[10][i + 1],
              u = [b[0], b[1] - 0.24, b[2]],
              v = [a[0], a[1] - 0.24, a[2]];
            quad(red, a, b, u, v);
            quad(0x773321, [x, h - 0.25, 0], v, u, [x, h - 0.25, 0]);
          }
          for (let j = -Math.floor(w / 0.36); j <= Math.floor(w / 0.36); j++) {
            let u = j / Math.floor(w / 0.36);
            for (let i = 0; i < 5; i++)
              rod(0x43807a, row(s, i / 5, u), row(s, (i + 1) / 5, u), 0.042);
            let [u0, v0, b] = row(s, 1, u);
            bead(gold, u0, v0 - 0.135, b, 0.068);
          }
          for (let i = 0; i < 10; i++) {
            let a = row(1, i / 10, s),
              b = row(1, (i + 1) / 10, s),
              c = row(-1, (i + 1) / 10, s),
              e = row(-1, i / 10, s);
            quad(teal, a, b, c, e);
            rod(teal, a, b, 0.11);
            rod(teal, c, e, 0.11);
          }
          let a = row(1, 1, s),
            b = row(-1, 1, s);
          rod(teal, a, b, 0.115);
          quad(
            0x773321,
            [x, h - 0.25, 0],
            [a[0], a[1] - 0.24, a[2]],
            [b[0], b[1] - 0.24, b[2]],
            [x, h - 0.25, 0],
          );
          quad(red, a, b, [b[0], b[1] - 0.24, b[2]], [a[0], a[1] - 0.24, a[2]]);
          bead(teal, x + s * ridge, h + rise + 0.18, 0, 0.25, 0.44, 0.2);
          for (let t of [0.74, 0.83, 0.92])
            for (let f of side) bead(teal, ...row(f, t, s), 0.14, 0.26, 0.13);
        }
        block(teal, x, h + rise + 0.12, 0, 2 * ridge + 0.29, 0.24, 0.35);
      }
      for (let s of side) {
        block(wallRed, s * 8.8, 3, 0, 4.4, 5.72, 8.5);
        block(granite, s * 8.8, 0.86, 0, 4.51, 1.45, 8.62);
        block(ivory, s * 8.8, 1.62, 0, 4.58, 0.19, 8.74);
        for (let x of [2.52, 6.49, 10.68])
          for (let f of side) {
            round(red, x * s, 3.17, f * 3.98, 0.264, 5.99);
            round(granite, x * s, 0.5, f * 3.98, 0.35, 0.69);
            for (let [y, w, c] of [
              [5.39, 0.69, azure],
              [5.67, 1.14, teal],
              [5.99, 1.53, red],
              [6.28, 1.91, azure],
            ])
              block(c, x * s, y, f * 4.3, w, 0.23, 0.91);
          }
        for (let f of side) block(0x84261b, 2.67 * s, 2.97, 1.15 * f, 0.31, 5.6, 2.34);
        block(0x9e231a, 4.53 * s, 4.49, 0, 3.96, 2.73, 0.44);
        if (s < 0) block(0x9e231a, 4.53 * s, 1.64, 0, 3.96, 3.02, 0.44);
        else for (let x of [3.14, 5.92]) block(0x9e231a, x, 1.64, 0, 1.18, 3.02, 0.44);
        for (let f of side) {
          for (let x of [3.05, 3.79, 4.52, 5.25, 5.99]) {
            let bottom = s > 0 && x > 3.25 && x < 5.8 ? 3.13 : 0.14;
            block(0x852119, x * s, (5.76 + bottom) / 2, 0.225 * f, 0.045, 5.76 - bottom, 0.035);
            for (let y of [0.9, 1.82, 2.74, 3.66, 4.58])
              if (y > bottom) bead(0xd4a35c, x * s, y, 0.26 * f, 0.051);
          }
          for (let i = 0; i < 16; i++)
            block(0x9d4336, s * 8.82, 1.85 + i * 0.251, f * 4.26, 4.33, 0.019, 0.025);
        }
        block(wallRed, 15 * s, 2.04, 0, 8, 3.8, 4.4);
        block(azure, 15 * s, 3.96, 0, 8.02, 0.28, 4.85);
        block(granite, 15 * s, 0.62, 0, 8.04, 0.94, 4.58);
        for (let i = -1; i <= 1; i++) {
          let x = s * (15 + i * 2.39);
          block(0x8a241c, x, 1.89, 0, 2.07, 3.51, 4.65);
          for (let f of side) block(gold, x, 3.73, f * 2.3, 2.24, 0.1, 0.16);
        }
        roofTiles(s * 14.7, 4.3, 3.21, 4.17, 1.69, 0.42);
      }
      for (let f of side) {
        for (let [y, h, c] of [
          [5.9, 0.42, azure],
          [6.25, 0.3, teal],
          [6.5, 0.19, gold],
          [6.81, 0.48, red],
          [7.14, 0.21, teal],
        ])
          block(c, 0, y, 4.31 * f, 22, h, 0.55);
        for (let i = -13; i <= 13; i++) {
          block(azure, i * 0.81, 6.84, f * 4.64, 0.56, 0.37, 0.4);
          block(gold, i * 0.81, 6.84, f * 4.88, 0.18, 0.17, 0.11);
          block(red, i * 0.81, 7.19, f * 4.95, 0.32, 0.22, 1.18);
        }
      }
      block(0x792b20, 0, 7.18, 0, 22, 0.38, 9.4);
      roofTiles(0, 13.5, 5.85, 7.52, 4.24, 0.91);
      block(0x99612a, 0, 6.27, 0, 5.01, 1.76, 10.04);
      sign('學大通交', 0, 6.27, 0, 4.95, 1.7, 10.04, '#182c58', '#ffe19b', '#dca747');
    } else {
      let w = index === 4 ? 21 : index > 5 ? 16 : 18;
      block(0xbcb9ae, 0, 0.072, 0, w + 1, 0.144, 11);
      for (let s of side) {
        let x = (w / 2 - 1.25) * s;
        block(0xa74835, x, 2.41, 0, 1.53, 4.72, 3.21);
        block(granite, x, 0.53, 0, 1.7, 0.9, 3.37);
        block(ivory, x, 4.57, 0, 1.89, 0.32, 3.68);
        for (let i = -1; i <= 1; i++) round(ink, s * (2.05 + i * 0.52), 0.68, 2.42, 0.1, 1.12);
      }
      block(0x6d3226, 0, 5.29, 0, w, 1.41, 4.52);
      block(ivory, 0, 6.08, 0, w + 0.41, 0.22, 4.94);
      block(ink, 0, 6.29, 0, w + 0.74, 0.24, 5.18);
      sign(g.n, 0, 5.28, 0, 7.2, 1.41, 4.52, '#6d3226', '#fff0c0');
      let x = index === 4 ? 0 : w / 2 - 3.38;
      block(glass, x, 1.72, 0, 2.46, 3.21, 3.1);
      block(ivory, x, 0.69, 0, 2.53, 1.17, 3.2);
      for (let i of side)
        for (let j of side) block(ink, x + i * 1.23, 2.25, j * 1.54, 0.13, 2.16, 0.13);
      block(ink, x, 3.37, 0, 2.9, 0.19, 3.55);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
}
