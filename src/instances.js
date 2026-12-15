for (let z = -650; z <= 524; z += 38) {
  for (let x of [-365, -345]) box(0x999c92, x, 3, z, 2.7, 6, 2.7);
}
for (let x of [-365, -345]) {
  box(0x919a9b, x, 6.2, -64, 14, 1.8, 1220);
  for (let sign of [-1, 1]) box(0xd7d4bf, x + sign * 6.7, 7.4, -64, 0.55, 1, 1220);
  for (let z = -665; z <= 540; z += 12) box(0xeee7c8, x, 7.16, z, 0.27, 0.04, 5);
}
for (let i = 0; i < 160; i++) {
  let z = rand() * 1160 - 650,
    x = choose([-369, -365, -361, -349, -345, -341]);
  box(choose([0xc4d3d0, 0xf8f0dc, 0x495f72, 0xb84d36]), x, 7.8, z, 1.8, 1.35, 4.3);
}
const lampPoints = [];
for (let [ax, az, bx, bz] of [
  [-310, -9, 1162, -18],
  [684, 490, 685, 70],
  [309, -401, 320, 0],
  [-790, 510, -798, 80],
  [-1100, -417, 1180, -430],
]) {
  let n = Math.floor(Math.hypot(bx - ax, bz - az) / 29);
  for (let i = 0; i < n; i++) {
    let x = ax + ((bx - ax) * i) / n,
      z = az + ((bz - az) * i) / n;
    add('trunk', 0x566965, x, 3.3, z, 0.15, 6.6, 0.15);
    box(0xffe6af, x, 6.8, z, 0.85, 0.6, 0.85);
    lampPoints.push(x, 7, z);
  }
}
let lightsGeo = new T.BufferGeometry();
lightsGeo.setAttribute('position', new T.Float32BufferAttribute(lampPoints, 3));
let glow = canvas(64, 64),
  gc = glow.getContext('2d'),
  grad = gc.createRadialGradient(32, 32, 0, 32, 32, 32);
grad.addColorStop(0, '#fffad2');
grad.addColorStop(0.12, '#ffdd92');
grad.addColorStop(1, '#ffb73a00');
gc.fillStyle = grad;
gc.fillRect(0, 0, 64, 64);
let lights = new T.Points(
  lightsGeo,
  new T.PointsMaterial({
    map: texture(glow),
    size: 22,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  }),
);
lights.visible = false;
scene.add(lights);
const shapes = {
  box: new T.BoxGeometry(),
  slope: new T.BoxGeometry(),
  trunk: new T.CylinderGeometry(0.8, 1, 1, 5),
  crown: new T.DodecahedronGeometry(1),
  cone: new T.ConeGeometry(1, 2.45, 7),
  spire: new T.ConeGeometry(1, 1, 4),
  disc: new T.CylinderGeometry(1, 1, 1, 24),
  dome: new T.SphereGeometry(1, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2),
};
for (let [kind, items] of batches) {
  const obj = new T.InstancedMesh(
      shapes[kind],
      new T.MeshLambertMaterial({ flatShading: true }),
      items.length,
    ),
    dummy = new T.Object3D();
  items.forEach(([color, x, y, z, w, h, d, a, tilt], i) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(tilt, a, 0);
    dummy.updateMatrix();
    obj.setMatrixAt(i, dummy.matrix);
    obj.setColorAt(i, new T.Color(color));
  });
  scene.add(obj);
}
