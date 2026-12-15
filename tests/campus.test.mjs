import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const data = JSON.parse(read('data/campus.json'));

test('Every building has a distinct, searchable model code and valid rings', () => {
  const codes = new Set();
  for (const b of data.b) {
    assert.match(b.code, /^M\d+$/);
    assert.ok(!codes.has(b.code), b.code);
    codes.add(b.code);
    assert.ok(b.n.trim() && b.kind.trim());
    assert.ok([b.x, b.z, b.h].every(Number.isFinite));
    assert.ok(b.r.length);
    for (const ring of b.r) {
      assert.ok(ring.length >= 4, b.code);
      assert.deepEqual(ring[0], ring.at(-1));
      assert.ok(ring.flat().every(Number.isFinite));
    }
  }
  assert.ok(codes.size > 0);
});

test('East dorm roofs stay inside the walls and meet the deck', () => {
  const sections = runInNewContext(read('src/dorm-roofs.js') + '\ndormRoofSections;');
  const affected = data.b.filter((b) => sections(b).length);
  assert.deepEqual(affected.map((b) => b.n).sort(), [
    '东15', '东16', '东17', '东18', '东19', '东31', '东32', '东33',
  ]);
  for (const b of affected) {
    const ring = b.r[0];
    const inside = (x, z) => {
      let crossings = 0;
      for (let i = 1; i < ring.length; i++) {
        const [a, c] = ring[i - 1], [u, v] = ring[i];
        if ((c > z) !== (v > z) && x < a + ((u - a) * (z - c)) / (v - c)) crossings++;
      }
      return crossings % 2 === 1;
    };
    const roofs = sections({ ...b, height: 20 });
    assert.ok(b.id === 39 || b.id === 44 || b.id === 47 ? roofs.length === 1 : roofs.length >= 2);
    for (const { tiles, fascia, ridge } of roofs) {
      assert.equal(Math.min(...fascia.map((p) => p[1])), 20, b.n);
      assert.ok(ridge[0][1] > 20 && ridge[0][1] === ridge[1][1], b.n);
      for (const [x, y, z] of [...tiles, ...fascia]) {
        assert.ok(inside(x, z) && y >= 20, `${b.n}: ${x}, ${y}, ${z}`);
      }
    }
  }
});

test('The offline page includes current data, controls and attribution', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc\s*=/i);
  const embedded = html.match(/window\.CAMPUS_DATA=(.*?);<\/script>/);
  assert.deepEqual(JSON.parse(embedded[1]), data);
  assert.ok(html.includes('window.OrbitControls = OrbitControls;'));
  assert.ok(html.includes('www.openstreetmap.org/copyright'));
  for (const name of ['东大门', '思源门', '凯旋门', '思源湖', '东34']) assert.ok(html.includes(name));
});
