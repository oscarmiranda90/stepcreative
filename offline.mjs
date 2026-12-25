import { readFileSync as read, writeFileSync, readdirSync } from 'node:fs';
const file = (path, type) =>
  'data:' + type + ';base64,' + read('dist/' + path).toString('base64');
const photos = Object.fromEntries(
  readdirSync('dist/portfolio').map((f) => [
    f.split('.')[0],
    file('portfolio/' + f, 'image/webp'),
  ]),
);
for (const f of readdirSync('dist/bubblecore'))
  photos[f.split('.')[0]] = file('bubblecore/' + f, 'image/webp');
let html = read('dist/index.html', 'utf8')
  .replace(/<link rel="preload"[^>]*>/, '')
  .replace('/favicon.svg', file('favicon.svg', 'image/svg+xml'))
  .replace(
    /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/,
    (_, p) =>
      '<style>' +
      read('dist' + p, 'utf8').replace(
        /url\((['"]?)\/assets\/([^)'"]+)\1\)/g,
        (_, q, f) => 'url(' + file('assets/' + f, 'font/woff2') + ')',
      ) +
      '</style>',
  )
  .replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, p) =>
      '<script type="module">window.stepPhotos=' +
      JSON.stringify(photos) +
      ';' +
      read('dist' + p, 'utf8').replaceAll('</script', '<\\/script') +
      '</script>',
  )
  .replace(
    '</html>',
    () => '<!--' + read('REACT-BITS-LICENSE.md', 'utf8') + '--></html>',
  );
writeFileSync('StepCreative.html', html);
