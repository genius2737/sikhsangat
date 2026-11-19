// Copies the TV app (tv/app) into a folder and writes its js/config.js with the backend address.
// Used by the build scripts (a staging folder for .ipk and .wgt) and by the web rebuild (the /tv page).
//   node tv/scripts/copy-app.js <out-dir> [--api https://backend.example.org] [--version 1.0.0]
// The address is a build setting: '' (or no --api) means built-in lists only.
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const out = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const opt = (k) => { const i = args.indexOf('--' + k); return i >= 0 ? String(args[i + 1] || '') : null; };
if (!out) { console.error('Usage: node tv/scripts/copy-app.js <out-dir> [--api URL] [--version X.Y.Z]'); process.exit(1); }
const src = path.join(__dirname, '..', 'app');
const api = (opt('api') || '').trim().replace(/\/+$/, '');
if (api && !/^https?:\/\/[A-Za-z0-9.\-]+(:\d{1,5})?(\/[A-Za-z0-9._~\-\/]*)?$/.test(api)) { console.error(`Not a usable backend address: ${api}`); process.exit(1); }
const version = opt('version') || JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tv.json'), 'utf8')).version;
if (!/^\d+\.\d+\.\d+$/.test(version)) { console.error(`Version must look like 1.0.0 (got ${version})`); process.exit(1); }

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(src, out, { recursive: true });
fs.writeFileSync(path.join(out, 'js', 'config.js'),
  '// Written by tv/scripts/copy-app.js. apiUrl is the Sangat Saathi backend ("" = built-in lists only).\n' +
  `window.TV_CONFIG = ${JSON.stringify({ apiUrl: api, version })};\n`);
console.log(`TV app copied to ${out} (backend: ${api || 'none'}, version ${version})`);
