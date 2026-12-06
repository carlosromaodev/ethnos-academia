const fs = require('node:fs');

for (const name of ['assets', 'legacy', 'interface.js', 'community.js', 'programmes.js', 'access.js', 'interface.css', 'tipografia.css']) {
  fs.cpSync(name, 'dist/' + name, { recursive: true, filter: (source) => source !== require('node:path').join('assets', 'home') });
}
fs.copyFileSync('index.html', 'dist/academia.html');

const home = 'dist/index.html';
const description = 'Formação, investigação e cultura, a partir de Angola. Conheça as cinco unidades da ETHNOS.';
fs.writeFileSync(home, fs.readFileSync(home, 'utf8')
  .replace(/<html(?:\s[^>]*)?>/, '<html lang="pt-AO">')
  .replace('</head>', '<meta name="description" content="' + description + '" />\n' +
    '<meta property="og:title" content="ETHNOS Angola" />\n' +
    '<meta property="og:description" content="' + description + '" />\n' +
    '<meta name="theme-color" content="#FBFAF7" />\n' +
    '<style>@media (min-width:790px){#home-title{text-wrap:balance}}</style>\n</head>'));
