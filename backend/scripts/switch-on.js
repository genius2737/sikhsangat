#!/usr/bin/env node
// Switches features on in a data folder's saved settings, for an update that finishes something that was saved as off.
//
//   DATA_DIR=<data folder> node backend/scripts/switch-on.js feat_news feat_affirmations ... [--backup <folder>]
//
// Safe to run any number of times, with the server running or stopped. Only the named switches change, and only from off
// (or not saved yet) to on; a copy of config.json is kept first. A damaged config.json is left alone and said.
const fs = require('fs');
const path = require('path');
const { writeAtomic } = require('../atomicjson');

function switchOn(dir, keys, backupDir) {
  const file = path.join(dir, 'config.json');
  const bad = keys.filter((k) => !/^feat_[a-z0-9_]+$/.test(k));
  if (bad.length || !keys.length) throw new Error(bad.length ? `not a switch: ${bad.join(', ')}` : 'no switch was named');
  if (!fs.existsSync(file)) throw new Error(`there is no config.json in ${dir}`);
  const text = fs.readFileSync(file, 'utf8'), raw = text.replace(/^\uFEFF/, '');
  let cfg;
  try { cfg = JSON.parse(raw); } catch { throw new Error(`${file} is damaged, so nothing was changed`); }
  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) throw new Error(`${file} is damaged, so nothing was changed`);
  const turned = keys.filter((k) => cfg[k] !== 'on');
  if (!turned.length) return { turned, backup: '' };
  const to = backupDir || path.join(dir, '..', 'backups');
  fs.mkdirSync(to, { recursive: true });
  const backup = path.join(to, `config-before-${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}.json`);
  fs.copyFileSync(file, backup);
  if (raw !== text) fs.writeFileSync(file, raw); // a mark some Windows editors put first; the server cannot read past it
  writeAtomic(file, JSON.stringify({ ...cfg, ...Object.fromEntries(turned.map((k) => [k, 'on'])) }, null, 2));
  return { turned, backup };
}
module.exports = { switchOn };

if (require.main === module) {
  const args = process.argv.slice(2), at = args.indexOf('--backup');
  const backupDir = at >= 0 ? args.splice(at, 2)[1] : '';
  try {
    if (!process.env.DATA_DIR) throw new Error('DATA_DIR is not set');
    const r = switchOn(process.env.DATA_DIR, args, backupDir);
    console.log(r.turned.length ? `Switched on: ${r.turned.join(', ')}. Old settings kept in ${r.backup}` : 'Every one of these switches was on already.');
  } catch (e) { console.error(`Switches not changed: ${e.message}`); process.exit(1); }
}
