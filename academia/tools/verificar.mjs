// Verificação automática da Academia já compilada (dist/).
// Abre todas as rotas em seis larguras (320 a 1920 px), procura deslize
// lateral, ecrãs vazios e erros na consola, e carrega nos botões visíveis.
//
// Uso: npm run academia:build && npm run academia:verificar
// Precisa do pacote `playwright` com um Chromium instalado.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { routes } from '../src/routes.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const dist = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..', process.argv[2] || 'dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  const file = path.join(dist, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}/academia.html#`;

const paths = routes.filter(r => r.screen !== 'Sair').flatMap(r => r.path.includes(':curso') ? ['etnografia', 'escrita'].map(c => r.path.replace(':curso', c)) : r.path.includes(':') ? [] : [r.path]);
const widths = [320, 390, 768, 1024, 1440, 1920];
const problems = [];
const browser = await chromium.launch();
for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  // Sessão simulada com todos os acessos, para percorrer todos os ecrãs
  // sem servidor. As regras de acesso têm testes próprios em servidor/test.
  await page.route('**/api/v1/**', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({
    utilizador: { id: 1, nome: 'Ana Manuel', papel: 'admin', admin: true },
    inscricoes: [{ curso: 'etnografia', estado: 'confirmada' }],
    aula: { id: '3.2', titulo: 'Notas de campo no mercado', video: '' }, aulas: [],
  }) }));
  let current = '';
  page.on('pageerror', e => problems.push(`${width}px ${current}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') problems.push(`${width}px ${current}: ${m.text()}`); });
  page.on('response', r => { if (r.status() >= 400) problems.push(`${width}px ${current}: ${r.status()} ${r.url()}`); });
  for (const p of paths) {
    current = p;
    await page.goto(base + p);
    await page.waitForTimeout(600);
    const [sw, text, falha] = await page.evaluate(() => [document.documentElement.scrollWidth, document.body.innerText.length, !!document.querySelector('.ea-falha')]);
    if (sw > width + 1) problems.push(`${width}px ${p}: deslize lateral (${sw}px)`);
    if (text < 100 || falha) problems.push(`${width}px ${p}: ecrã vazio ou com falha`);
    if (width === 390 || width === 1440) {
      const buttons = page.locator('main button:visible');
      const n = Math.min(await buttons.count(), 10);
      for (let i = 0; i < n; i++) {
        try { await page.locator('main button:visible').nth(i).click({ timeout: 800 }); await page.waitForTimeout(100); } catch { /* botão tapado ou desactivado */ }
        if (!(await page.evaluate(() => location.hash)).startsWith('#' + p)) { await page.goto(base + p); await page.waitForTimeout(300); }
      }
    }
  }
  await page.close();
}
await browser.close();
server.close();
console.log(`${paths.length} rotas × ${widths.length} larguras`);
if (problems.length) { console.log([...new Set(problems)].join('\n')); process.exit(1); }
console.log('Sem problemas.');
