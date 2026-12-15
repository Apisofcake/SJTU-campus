// Fractions along the long and short axes, measured from the local north-west corner.
// Uncovered portions are flat terraces, including the setbacks on the short wings.
const dormRoofs = {
  东15: [[0.21, 0.52, 0.035, 0.955], [0.62, 0.94, 0.035, 0.955]],
  东16: [[0.02, 0.21, 0.53, 0.95], [0.22, 0.45, 0.04, 0.95], [0.54, 0.90, 0.04, 0.95]],
  东17: [[0.025, 0.27, 0.55, 0.95], [0.28, 0.57, 0.55, 0.95], [0.68, 0.95, 0.04, 0.94]],
  东18: [[0.19, 0.51, 0.04, 0.95], [0.62, 0.94, 0.04, 0.95]],
  东19: [[0.02, 0.14, 0.06, 0.94], [0.16, 0.48, 0.06, 0.94], [0.57, 0.87, 0.06, 0.94]],
  东31: [[0.025, 0.75, 0.05, 0.95]],
  东32: [[0.24, 0.96, 0.05, 0.95]],
  东33: [[0.025, 0.65, 0.05, 0.95]],
};

function dormRoofSections(building) {
  const layout = dormRoofs[building.n];
  if (!layout) return [];
  const ring = building.r[0];
  let longest = 0, angle = 0;
  for (let i = 1; i < ring.length; ++i) {
    const dx = ring[i][0] - ring[i - 1][0];
    const dz = ring[i][1] - ring[i - 1][1];
    const length = Math.hypot(dx, dz);
    if (length > longest) {
      longest = length;
      // Orient the ridge eastwards even if the longest edge runs west.
      angle = dx < 0 ? Math.atan2(-dz, -dx) : Math.atan2(dz, dx);
    }
  }
  const c = Math.cos(angle), s = Math.sin(angle);
  const u = ring.map(([x, z]) => x * c + z * s);
  const v = ring.map(([x, z]) => z * c - x * s);
  const u0 = Math.min(...u), v0 = Math.min(...v);
  const width = Math.max(...u) - u0, depth = Math.max(...v) - v0;
  return layout.map(([left, right, north, south]) => {
    const point = (a, b, y) => {
      const x = u0 + a * width, z = v0 + b * depth;
      return [x * c - z * s, y, x * s + z * c];
    };
    const eave = building.height + 0.36;
    const ridge = eave + (south - north) * depth * 0.14;
    const end = (a) => [
      point(a, north, building.height), point(a, north, eave),
      point(a, (north + south) / 2, ridge),
      point(a, south, eave), point(a, south, building.height),
    ];
    const west = end(left), east = end(right);
    const tiles = [], fascia = [];
    for (let i = 0; i < 4; i++) {
      const face = i === 1 || i === 2 ? tiles : fascia;
      face.push(west[i], west[i + 1], east[i], east[i], west[i + 1], east[i + 1]);
    }
    for (const [a, b, peak, d, e] of [west, east]) {
      fascia.push(a, b, peak, a, peak, e, e, peak, d);
    }
    return { tiles, fascia, ridge: [west[2], east[2]] };
  });
}
