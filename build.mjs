// Bundles everything into one file, Ahimsaka.html, that opens with a double-click.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';

const OUT = 'Ahimsaka.html';
// packed people and scans travel gzipped inside the page
const gz = { name: 'gz', setup(b) { b.onLoad({ filter: /\.bin$/ }, a => ({ contents: gzipSync(readFileSync(a.path), { level: 9 }), loader: 'binary' })); } };
async function bundle() {
  const js = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', write: false, target: 'es2022', plugins: [gz], loader: { '.webp': 'dataurl' } });
  const css = await build({ entryPoints: ['src/style.css'], bundle: true, minify: true, write: false, loader: { '.woff2': 'dataurl', '.woff': 'empty' } });
  const code = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const html = readFileSync('src/index.html', 'utf8')
    .replace('<!--CSS-->', () => `<style>${css.outputFiles[0].text}</style>`)
    .replace('<!--JS-->', () => `<script type="module">${code}</script>`);
  writeFileSync(OUT, html);
  return html;
}
const html = await bundle();
console.log(`${OUT}: ${(html.length / 1024).toFixed(0)} KB`);
// for web hosts: the same page as the site's front page
if (process.argv.includes('--site')) { mkdirSync('public', { recursive: true }); writeFileSync('public/index.html', html); }
if (process.argv.includes('--serve')) {
  createServer(async (q, r) => {
    try { const h = (await bundle()) + (q.url.includes("bot") ? `<script>${readFileSync("test/bot.js", "utf8")}</script>` : ""); r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); r.end(h); }
    catch (e) { r.writeHead(500); r.end(String(e)); }
  }).listen(5186, '127.0.0.1', () => console.log('http://localhost:5186'));
}
