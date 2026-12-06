// Builds the static site into dist/: the home exported from the Claude Design reference
// (site/) plus the Academia pages that were already static.
const fs = require('node:fs');
const path = require('node:path');

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist', { recursive: true });

// Only the home is published for now; the Academia pages (index.html, interface.js...) stay in the repo.
fs.cpSync('assets', 'dist/assets', { recursive: true });

// Same font files the reference loads from Google Fonts, self-hosted (tools/fetch-fonts.cjs).
fs.cpSync('site/fonts', 'dist/fonts', { recursive: true });
fs.copyFileSync('site/fonts.css', 'dist/fonts.css');

for (const name of ['home.js', 'home-desktop-logic.js', 'home-mobile-logic.js', 'academia-motion.js']) {
  fs.copyFileSync(path.join('site', name), path.join('dist', name));
}

// WhatsApp links need a real number (244 + 9 digits); without one they fall back to e-mail.
const phone = process.env.EXPO_PUBLIC_WHATSAPP_NUMBER || process.env.WHATSAPP_NUMBER || '';
const contact = text => /^244\d{9}$/.test(phone)
  ? 'https://wa.me/' + phone + (text ? '?text=' + text : '')
  : 'mailto:geral@ethnos.ao?subject=' + encodeURIComponent('Pedido de serviço ETHNOS') + (text ? '&amp;body=' + text : '');
// Only the home is public for now: links to other pages (the Academia) stay visible but inert.
const fill = html => html
  .replace(/\{\{whatsapp(?::([^}]*))?\}\}/g, (all, text) => contact(text))
  .replace(/href="\/academia\.html#[^"]*"/g, 'data-off="1" aria-disabled="true"');

const page = fs.readFileSync('site/index.template.html', 'utf8')
  .replace('{{desktop}}', () => fill(fs.readFileSync('site/home-desktop.html', 'utf8')))
  .replace('{{mobile}}', () => fill(fs.readFileSync('site/home-mobile.html', 'utf8')));
fs.writeFileSync('dist/index.html', page);
console.log('dist ready', (page.length / 1024).toFixed(0) + ' KB home');
