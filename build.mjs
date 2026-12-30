import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const src = (f) => path.join(root, 'src', f);

const files = [
  'data-cards.js',
  'data-knowledge.js',
  'data-chapters.js',
  'engine.js',
  'icons.js',
  'art-people.js',
  'art-bosses.js',
  'card-art.js',
  'audio.js',
  'fx.js',
  'app.js'
];

const css = ['styles.css', 'cards.css', 'themes-fx.css']
  .map((f) => '/* ===== ' + f + ' ===== */\n' + fs.readFileSync(src(f), 'utf8'))
  .join('\n\n');
const template = fs.readFileSync(src('index.template.html'), 'utf8');

let js = '';
for (const f of files) {
  const code = fs.readFileSync(src(f), 'utf8');
  if (/<\/script/i.test(code)) throw new Error('源文件包含 </script>，无法安全内联：' + f);
  js += '\n/* ==================== ' + f + ' ==================== */\n' + code + '\n';
}

const html = template
  .replace('/*__CSS__*/', () => css)
  .replace('/*__JS__*/', () => js);

const out = path.join(root, 'index.html');
fs.writeFileSync(out, html, 'utf8');

const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log('Built ' + out + ' (' + kb + ' KB, ' + files.length + ' modules)');
