import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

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

test('The offline page includes current data, controls and attribution', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc\s*=/i);
  const embedded = html.match(/window\.CAMPUS_DATA=(.*?);<\/script>/);
  assert.deepEqual(JSON.parse(embedded[1]), data);
  assert.ok(html.includes('window.OrbitControls = OrbitControls;'));
  assert.ok(html.includes('www.openstreetmap.org/copyright'));
  for (const name of ['东大门', '思源门', '凯旋门', '思源湖', '东34']) assert.ok(html.includes(name));
});
