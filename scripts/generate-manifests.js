const fs = require('node:fs');
const path = require('node:path');
const translations = require('../localization.js');

for (const [lang, text] of Object.entries(translations)) {
  // Both languages use the same start URL as the app identity, even below a subpath.
  const manifest = {
    name: text.appName,
    short_name: text.appName,
    lang,
    start_url: './',
    scope: './',
    display: 'standalone',
    background_color: '#0b0b0d',
    theme_color: '#0b0b0d',
    description: text.manifestDescription,
    icons: [
      { src: './icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  };
  fs.writeFileSync(path.join(__dirname, '..', text.manifest), `${JSON.stringify(manifest, null, 2)}\n`);
}
