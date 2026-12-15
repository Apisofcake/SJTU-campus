import { readFileSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');
const modules = ['terrain', 'dorm-roofs', 'architecture', 'gates', 'instances', 'explore'];
const sources = modules.map((name) => read(`src/${name}.js`));
const app = `(() => {\n${sources.join('\n')}\n})();`;
const controls = read('vendor/OrbitControls.js')
  .replace(/import\s*\{([^}]+)\}\s*from 'three';/, 'const {$1} = THREE;')
  .replace(/export\s*\{\s*OrbitControls\s*\};?/, 'window.OrbitControls = OrbitControls;');
const data = JSON.parse(read('data/campus.json'));
const parts = {
  THREE_LIBRARY: `/*${read('vendor/three-license.txt')}*/\n${read('vendor/three.min.js')}`,
  ORBIT_LIBRARY: `{\n${controls}\n}`,
  CAMPUS_DATA: JSON.stringify(data).replaceAll('<', '\\u003c'),
  CAMPUS_APP: app,
};
let html = read('src/ui.html');
for (const [name, source] of Object.entries(parts)) {
  const tag = `/*${name}*/`;
  if (html.split(tag).length !== 2) throw new Error(`Expected one ${tag}`);
  if (/<\/script/i.test(source)) throw new Error(`Unexpected closing tag in ${name}`);
  if (name !== 'CAMPUS_DATA') new Script(source, { filename: name });
  html = html.replace(tag, () => source);
}
const target = new URL('index.html', root);
if (process.argv.includes('--check')) {
  if (read('index.html') !== html) throw new Error('Stale index.html: run npm run build');
} else {
  writeFileSync(target, html);
}
console.log(`index.html: ${data.b.length} building volumes, ${Buffer.byteLength(html)} bytes`);
