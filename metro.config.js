// Expo's own settings, with one addition. Metro keeps what it has already built, and does not notice when a babel plugin
// of ours (babel/) or a setting written into the app (EXPO_PUBLIC_..., the server address) changes. Both are part of the
// cache's name here, so an update never mixes old and new pieces.
const { createHash } = require('crypto');
const { readFileSync, readdirSync } = require('fs');
const { join } = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const files = ['babel.config.js', ...readdirSync(join(__dirname, 'babel')).filter((f) => f.endsWith('.js')).sort().map((f) => join('babel', f))];
const hash = createHash('sha256');
for (const k of Object.keys(process.env).filter((x) => x.startsWith('EXPO_PUBLIC_')).sort()) hash.update(`${k}=${process.env[k]}\n`);
for (const f of files) hash.update(f.replace(/\\/g, '/')).update(readFileSync(join(__dirname, f), 'utf8').replace(/\r\n/g, '\n'));
config.cacheVersion = `${config.cacheVersion || ''}:${hash.digest('hex').slice(0, 16)}`;
module.exports = config;
