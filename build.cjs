const fs = require('node:fs');

for (const name of [
  'assets',
  'legacy',
  'interface.js',
  'community.js',
  'programmes.js',
  'access.js',
  'interface.css',
  'tipografia.css',
]) {
  fs.cpSync(name, 'dist/' + name, {
    recursive: true,
    filter: (source) => source !== require('node:path').join('assets', 'home'),
  });
}
fs.copyFileSync('index.html', 'dist/portal.html');
fs.copyFileSync('academia/index.html', 'dist/academia.html');
fs.cpSync('academia', 'dist/academia', {
  recursive: true,
  filter: (source) => !/\.(jsx|js)$|index\.html$/.test(source),
});
require('esbuild').buildSync({
  entryPoints: ['academia/site.jsx'],
  bundle: true,
  minify: true,
  target: 'es2020',
  format: 'esm',
  splitting: true,
  outdir: 'dist/academia',
});

fs.copyFileSync('academia/refresh.js', 'dist/academia/refresh.js');
for (const file of ['dist/index.html', 'dist/portal.html', 'dist/academia.html']) {
  const html = fs.readFileSync(file, 'utf8');
  if (!html.includes('academia/refresh.js'))
    fs.writeFileSync(
      file,
      html.replace(
        '</head>',
        '<link rel="stylesheet" href="academia/refresh.css"><script src="academia/refresh.js" defer></script></head>',
      ),
    );
}
const home = 'dist/index.html';
const description =
  'Formação, investigação e cultura, a partir de Angola. Conheça as cinco unidades da ETHNOS.';
const markup = fs.readFileSync(home, 'utf8');
if (!markup.includes('name="description"'))
  fs.writeFileSync(
    home,
    markup
      .replace(/<html(?:\s[^>]*)?>/, '<html lang="pt-AO">')
      .replace(
        '</head>',
        '<meta name="description" content="' +
          description +
          '" />\n' +
          '<meta property="og:title" content="ETHNOS Angola" />\n' +
          '<meta property="og:description" content="' +
          description +
          '" />\n' +
          '<meta name="theme-color" content="#FBFAF7" />\n' +
          '<style>@media (min-width:790px){#home-title{text-wrap:balance}}</style>\n</head>',
      ),
  );

require('./academy-assets.cjs')().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
