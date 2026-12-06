// Self-hosts the exact Google Fonts files the Claude Design reference uses (latin + latin-ext),
// so the site needs no third-party font request. Writes site/fonts/*.woff2 and site/fonts.css.
const fs = require('node:fs');
const path = require('node:path');

const url = 'https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Newsreader:ital,opsz,wght@1,6..72,400&family=IBM+Plex+Mono:wght@400;500&display=swap';
const agent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const dir = path.join(__dirname, '..', 'site', 'fonts');

(async () => {
  const css = await (await fetch(url, { headers: { 'user-agent': agent } })).text();
  fs.mkdirSync(dir, { recursive: true });
  const blocks = [...css.matchAll(/\/\* ([\w-]+) \*\/\s*(@font-face \{[^}]+\})/g)].filter(([, subset]) => subset === 'latin' || subset === 'latin-ext');
  const out = [];
  for (const [, subset, block] of blocks) {
    const remote = block.match(/url\((https:[^)]+)\)/)[1];
    const name = block.match(/font-family: '([^']+)'/)[1].replace(/\s+/g, '') + '-' + path.basename(remote);
    if (!fs.existsSync(path.join(dir, name))) {
      fs.writeFileSync(path.join(dir, name), Buffer.from(await (await fetch(remote)).arrayBuffer()));
    }
    out.push('/* ' + subset + ' */\n' + block.replace(remote, '/fonts/' + name));
  }
  fs.writeFileSync(path.join(__dirname, '..', 'site', 'fonts.css'), out.join('\n') + '\n');
  console.log(out.length, 'faces,', fs.readdirSync(dir).length, 'files');
})();
