// Dead video pages taken out of a server that already runs, and the working ones put in (owner, 29 December 2026: "many
// links are not opening"). 24 SikhLive.com pages play only in the old Flash player, which nothing plays any more (see
// backend/pageaudio.js and docs/links-still-not-opening.md); 13 more Speeches pages held YouTube videos that are gone from
// YouTube; with them go the three menu pages that only led to them or to rows the list already has.
//
// The starter lists (src/data/seed) no longer have these rows, but a server's own copy wins over the starter lists, so:
//   - a row below is taken out of the stored list while its address is still the SikhLive.com page (an address the owner
//     changed stays). What was taken out is kept in DATA_DIR/<list>-dead.json, so nothing is lost;
//   - the YouTube rows of the starter list are added once. The seed record (DATA_DIR/<list>-seed.json, shared with
//     `npm run seed:links`) remembers them: one the owner deletes does not come back, one the owner edits is not changed.
// Safe to run at every start. Used by server.js, before any list is read; tested by backend/deadlinks.test.js.
const fs = require('fs');
const path = require('path');
const { writeAtomic, writeVersion } = require('./atomicjson');
const { fingerprint, urlKey } = require('./listenseed');

const id = (x) => `media-sikhlive-${x}`;
const DEAD = {
  videos_links: ['sikhlive-videos', 'the-golden-temple-short', 'the-golden-temple-full-length-english-narration', 'brahmand-di-alokak-katha',
    'jyoti-jot-rali-sampooran-thiya-ram', 'parkash-diwas-sri-guru-teg-bahadur-ji', 'karam-sidhant', 'tan-man', 'rog-sog', 'katha-vol-3', 'anukool-pratikool',
    'akaal-ustat', 'birha', 'sanbandh', 'sikh-singh-khalsa', 'bajigar-jaise-baajee-payee', 'naam-di-agni', 'shahidi-saka-guru-tegh-bahdur-ji',
    'pati-patni-de-farz', 'sacha-guru-kacha-guru', 'satguru-mera-sukhshinder-shinda-and-jazzy-b', 'bbc-radio-sukhshinder-shinda-and-jazzy-b', 'watch-katha-videos'].map(id),
  speeches_links: ['shaheed-jaswant-singh-khalra-full-speech-part-1', 'shaheed-jaswant-singh-khalra-full-speech-part-2', 'shaheed-jaswant-singh-khalra-human-rights-activist',
    // Their players were YouTube videos that YouTube has taken away ("Video unavailable", 29 December 2026), and the menu page.
    'sikhlive-speeches', 'bharpur-singh-balbir-speech', 'dr-sukhpreet-singh-udoke-presentation-on-rss', 'harminder-singh-sandhu-interview', 'nihang-singh-video', 'sant-jarnail-singh-speech-1', 'sant-jarnail-singh-speech-2', 'sant-jarnail-singh-speech-3', 'sant-jarnail-singh-speech-4', 'sant-jarnail-singh-speech-5', 'sant-jarnail-singh-speech-6', 'dharam-yudh-morcha', 'ihro-interview-with-family-of-jathedar-gurdev-singh-kaunke', 'ihro-interview-with-family-of-sukhdarshan-singh'].map(id),
  // Its recording stops at 23:47 of 51:39 (31 December 2026); the label's own copy on YouTube is whole.
  dhadi_links: ['parsang-bibi-rajni'].map(id),
};
// A new row that takes the dead one's place, name and Shown choice, so the page keeps its order. No dead row (the owner
// deleted it): no new one either.
const IN_PLACE = { 'yt-kglek2xyvig': id('parsang-bibi-rajni') };
const SIKHLIVE = /^https?:\/\/(www\.)?sikhlive\.com\//i;
const isDead = (list, r) => !!r && (DEAD[list] || []).includes(String(r.id)) && SIKHLIVE.test(String(r.url || ''));
const isNew = (r) => !!r && r.site === 'YouTube' && r.status === 'shown';

// Pure. stored: the server's rows; seed: the starter rows; applied: { id: fingerprint } of the seed record.
function replaceDead(list, stored, seed, applied = {}) {
  const removed = stored.filter((r) => isDead(list, r));
  let rows = stored.filter((r) => !isDead(list, r));
  const done = { ...applied };
  const ids = new Set(rows.map((r) => r && String(r.id))), urls = new Set(rows.map((r) => urlKey(r && r.url)));
  const add = [];
  let placed = 0;
  for (const s of seed) {
    if (!isNew(s) || done[s.id]) continue;
    done[s.id] = fingerprint(s);
    if (ids.has(s.id) || urls.has(urlKey(s.url))) continue;
    if (!IN_PLACE[s.id]) { add.push({ ...s }); continue; }
    const spot = stored.findIndex((r) => isDead(list, r) && r.id === IN_PLACE[s.id]);
    if (spot < 0) continue;
    const before = stored.slice(0, spot).filter((r) => rows.includes(r)).length;
    const { id: rowId, site, url, credit, checked, checkedOn } = s;
    rows = [...rows.slice(0, before), { ...stored[spot], id: rowId, site, url, credit, checked, checkedOn }, ...rows.slice(before)];
    placed++;
  }
  return { rows: [...add, ...rows], removed, added: add.length + placed, applied: done };
}

function readJson(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw e; } }

// Returns { list: { removed, added } } for the lists that changed. A damaged file is left alone.
function takeOutDead(dataDir, seedDir) {
  const report = {};
  for (const list of Object.keys(DEAD)) {
    try {
      const file = path.join(dataDir, `${list}.json`), recFile = path.join(dataDir, `${list}-seed.json`), deadFile = path.join(dataDir, `${list}-dead.json`);
      const seed = readJson(path.join(seedDir, `${list}.json`), []);
      const stored = readJson(file, null);
      const rec = readJson(recFile, null) || {};
      if (!Array.isArray(seed)) continue;
      if (stored === null) { // not stored yet: the server copies the whole starter list when it is first read
        const applied = { ...Object.fromEntries(seed.filter(isNew).map((s) => [s.id, fingerprint(s)])), ...(rec.applied || {}) };
        if (Object.keys(applied).length !== Object.keys(rec.applied || {}).length) writeAtomic(recFile, JSON.stringify({ ...rec, applied, updatedAt: new Date().toISOString() }));
        continue;
      }
      if (!Array.isArray(stored)) continue;
      const r = replaceDead(list, stored, seed, rec.applied || {});
      if (r.removed.length) {
        const kept = readJson(deadFile, []);
        writeAtomic(deadFile, JSON.stringify([...(Array.isArray(kept) ? kept : []), ...r.removed], null, 2));
      }
      if (r.removed.length || r.added) {
        writeAtomic(file, JSON.stringify(r.rows, null, 2));
        writeVersion(dataDir);
        report[list] = { removed: r.removed.length, added: r.added };
      }
      if (Object.keys(r.applied).length !== Object.keys(rec.applied || {}).length) writeAtomic(recFile, JSON.stringify({ ...rec, applied: r.applied, updatedAt: new Date().toISOString() }));
    } catch (e) { console.error(`Dead video pages of ${list} not checked:`, e.code || e.message); }
  }
  return report;
}

module.exports = { takeOutDead, replaceDead, DEAD };
