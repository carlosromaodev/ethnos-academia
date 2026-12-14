// Deriva as variantes web apenas para a pasta de publicação. Os originais ficam intactos.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const root = 'dist/academia';
const cache = new Map();
function dataIcon(src) {
  if (!cache.has(src)) {
    const bytes = fs.readFileSync(src);
    cache.set(src, 'data:image/svg+xml;base64,' + bytes.toString('base64'));
  }
  return cache.get(src);
}

async function prepare() {
  const dir = path.join(root, 'media');
  fs.mkdirSync(dir, { recursive: true });
  for (const name of fs.readdirSync(root).filter((name) => name.endsWith('.html'))) {
    const file = path.join(root, name);
    const markup = fs.readFileSync(file, 'utf8').replace(/academia\/ic\/[ij]\d+\.svg/g, dataIcon);
    fs.writeFileSync(file, markup);
  }

  const blur = [];
  const names = fs.readdirSync('assets').filter((file) => file.endsWith('.jpg'));
  for (const name of names) {
    const stem = path.basename(name, '.jpg');
    const photo = sharp(path.join('assets', name)).rotate();
    const small = await photo.clone().resize({ width: 28 }).webp({ quality: 40 }).toBuffer();
    blur.push(
      '.media-' +
        stem +
        '{background:center/cover url(data:image/webp;base64,' +
        small.toString('base64') +
        ')}',
    );
    const widths = /^(estudante-|paulo-|luisa-|joao-|marta-)/.test(stem) ? [96, 360] : [480, 960];
    await Promise.all(
      widths.map((width) =>
        photo
          .clone()
          .resize({ width, withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(path.join(dir, stem + '-' + width + '.webp')),
      ),
    );
  }
  fs.appendFileSync(path.join(root, 'system.css'), '\n' + blur.join('\n'));
  console.log(
    'Academia · ' + names.length + ' imagens responsivas, ' + cache.size + ' ícones incorporados.',
  );
}

module.exports = prepare;
