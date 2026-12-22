// Compila o desenho e gera dist/academia.html + dist/academia/.
// Uso: node academia/tools/build.mjs [pasta de saída]  (por defeito: dist)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import * as esbuild from 'esbuild';

const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.resolve(here, '..');
const project = path.resolve(root, '..');
const out = path.resolve(project, process.argv[2] || 'dist');
const dev = process.env.ACADEMIA_DEV === '1';

execFileSync(process.execPath, [path.join(here, 'compile.mjs')], { stdio: 'inherit' });

fs.rmSync(path.join(out, 'academia'), { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'academia', 'fonts'), { recursive: true });
await esbuild.build({
  entryPoints: [path.join(root, 'src', 'app.js')],
  bundle: true, format: 'esm', splitting: true, chunkNames: 'partes/[name]-[hash]', entryNames: '[name]', target: ['es2020', 'safari15'],
  minify: !dev, sourcemap: dev ? 'inline' : false, legalComments: 'none',
  define: { 'process.env.NODE_ENV': dev ? '"development"' : '"production"' },
  outdir: path.join(out, 'academia'),
  logLevel: 'warning',
});
const css = ['letras.css', 'ethnos-tokens.css', 'academia.css'].map(f => fs.readFileSync(path.join(root, 'styles', f), 'utf8'))
  .concat(fs.readFileSync(path.join(root, 'src', 'generated', 'design.css'), 'utf8')).join('\n');
const min = (await esbuild.transform(css, { loader: 'css', minify: !dev })).code;
fs.writeFileSync(path.join(out, 'academia', 'academia.css'), min);
for (const f of fs.readdirSync(path.join(root, 'fonts')).filter(f => f.endsWith('.woff2'))) fs.copyFileSync(path.join(root, 'fonts', f), path.join(out, 'academia', 'fonts', f));
fs.copyFileSync(path.join(root, 'academia.html'), path.join(out, 'academia.html'));
const assets = path.join(out, 'assets');
if (!fs.existsSync(assets)) fs.cpSync(path.join(project, 'assets'), assets, { recursive: true, filter: s => s !== path.join(project, 'assets', 'home') });
console.log('academia: pronta em', path.relative(project, out));
