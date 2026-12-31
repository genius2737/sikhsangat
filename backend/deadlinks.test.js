// The dead Flash video pages leave a server that already runs, and the working videos arrive once (backend/deadlinks.js).
// Run: node backend/deadlinks.test.js
const assert = require('assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { takeOutDead, DEAD } = require('./deadlinks');
const media = require('./mediaresolve');

const SEED = path.join(__dirname, '..', 'src', 'data', 'seed');
const seed = (l) => JSON.parse(fs.readFileSync(path.join(SEED, `${l}.json`), 'utf8'));
const LISTS = Object.keys(DEAD);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const inDir = (fn) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-dead-')); try { fn(d); } finally { fs.rmSync(d, { recursive: true, force: true }); } };
const read = (d, f) => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'));
const write = (d, f, v) => fs.writeFileSync(path.join(d, f), JSON.stringify(v));
const dead = (id) => ({ id, title: 'T', section: 'Videos', url: `https://sikhlive.com/videos/${id}.html`, credit: 'SikhLive.com', status: 'shown' });
const fresh = (l) => seed(l).filter((r) => r.site === 'YouTube');

test('the starter lists hold none of the dead pages, and every new video plays in YouTube’s own player', () => {
  assert.equal(DEAD.videos_links.length, 23); assert.equal(DEAD.speeches_links.length, 17); assert.equal(DEAD.dhadi_links.length, 1);
  for (const l of LISTS) {
    assert.ok(fresh(l).length, l);
    assert.deepEqual(seed(l).filter((r) => DEAD[l].includes(r.id)), [], l);
    for (const r of fresh(l)) {
      assert.equal(media.resolveMedia(r.url).kind, 'official-embed', r.url);
      assert.match(r.checked, /^HTTP 200 \(YouTube oEmbed, embedding allowed, /, r.title);
    }
  }
  assert.ok(!seed('videos_links').some((r) => /sikhlive\.com/.test(r.url)), 'no SikhLive page is left in Videos');
  assert.ok(seed('speeches_links').filter((r) => /sikhlive\.com/.test(r.url)).every((r) => /^Audio/.test(r.group)), 'the SikhLive pages left in Speeches are the audio ones');
});

test('the new videos are sorted by name in each group', () => {
  const by = {};
  for (const r of fresh('videos_links')) (by[r.group] = by[r.group] || []).push(r.title);
  assert.deepEqual(Object.keys(by), ['The Golden Temple', 'Katha videos: Sant Singh Ji Maskeen', 'Katha videos: Bhai Pinderpal Singh Ji', 'Sikh song videos']);
  for (const [g, t] of Object.entries(by)) assert.deepEqual(t, [...t].sort((a, b) => a.localeCompare(b, 'en')), g);
});

test('a running server: the dead rows go (a copy is kept), the videos come once, the owner’s own rows stay', () => inDir((d) => {
  for (const l of LISTS) write(d, `${l}.json`, [...DEAD[l].map(dead), { id: 'mine', title: 'Mine', url: 'https://www.youtube.com/watch?v=aaaaaaaaaaa' }]);
  const r = takeOutDead(d, SEED);
  for (const l of LISTS) {
    assert.deepEqual(r[l], { removed: DEAD[l].length, added: fresh(l).length }, l);
    assert.deepEqual(read(d, `${l}.json`).map((x) => x.id), [...fresh(l).map((x) => x.id), 'mine'], l);
    assert.deepEqual(read(d, `${l}-dead.json`).map((x) => x.id), DEAD[l]);
  }
  assert.ok(fs.existsSync(path.join(d, 'version.json')), 'the app is told to refresh');
  assert.deepEqual(takeOutDead(d, SEED), {}, 'the next start changes nothing');
  // One the owner deletes stays away; one the owner renames keeps its name.
  const rows = read(d, 'videos_links.json').slice(1); rows[0].title = 'My name';
  write(d, 'videos_links.json', rows);
  assert.deepEqual(takeOutDead(d, SEED), {});
  assert.deepEqual(read(d, 'videos_links.json'), rows);
  // npm run seed:links agrees: it neither brings the dead rows back nor adds a video twice.
  execFileSync(process.execPath, [path.join(__dirname, 'scripts', 'seed-links.js'), 'videos_links'], { env: { ...process.env, DATA_DIR: d } });
  const after = read(d, 'videos_links.json');
  assert.equal(after.filter((x) => x.site === 'YouTube').length, fresh('videos_links').length - 1);
  assert.ok(!after.some((x) => DEAD.videos_links.includes(x.id)));
}));

test('Parsang Bibi Rajni: the whole recording takes the cut one’s place, name and Shown choice', () => inDir((d) => {
  const cut = { ...dead(DEAD.dhadi_links[0]), title: 'My name', group: 'Kavishr', status: 'hidden' };
  const a = { id: 'a', title: 'A', url: 'https://sikhlive.com/a.htm' }, b = { id: 'b', title: 'B', url: 'https://sikhlive.com/b.htm' };
  write(d, 'dhadi_links.json', [a, cut, b]);
  assert.deepEqual(takeOutDead(d, SEED).dhadi_links, { removed: 1, added: 1 });
  const rows = read(d, 'dhadi_links.json');
  assert.deepEqual(rows.map((r) => r.id), ['a', 'yt-kglek2xyvig', 'b']);
  assert.deepEqual([rows[1].title, rows[1].group, rows[1].status, rows[1].site], ['My name', 'Kavishr', 'hidden', 'YouTube']);
  assert.equal(media.resolveMedia(rows[1].url).kind, 'official-embed');
  assert.deepEqual(read(d, 'dhadi_links-dead.json'), [cut], 'the old row is kept');
}));

test('Parsang Bibi Rajni: where the owner deleted the cut one, nothing is added', () => inDir((d) => {
  const rows = [{ id: 'a', title: 'A', url: 'https://sikhlive.com/a.htm' }];
  write(d, 'dhadi_links.json', rows);
  assert.deepEqual(takeOutDead(d, SEED), {});
  assert.deepEqual(read(d, 'dhadi_links.json'), rows);
}));

test('a row whose address the owner changed is not taken out; a video the owner already has is not added twice', () => inDir((d) => {
  const first = fresh('videos_links')[0];
  write(d, 'videos_links.json', [{ ...dead(DEAD.videos_links[1]), url: 'https://example.org/working' }, { id: 'own', title: 'Own', url: first.url }]);
  assert.deepEqual(takeOutDead(d, SEED).videos_links, { removed: 0, added: fresh('videos_links').length - 1 });
  assert.equal(read(d, 'videos_links.json').filter((x) => x.url === first.url).length, 1);
}));

test('a new server, and a damaged file, are left as they are', () => inDir((d) => {
  fs.writeFileSync(path.join(d, 'speeches_links.json'), '{broken');
  assert.deepEqual(takeOutDead(d, SEED), {});
  assert.ok(!fs.existsSync(path.join(d, 'videos_links.json')), 'the server itself copies the list');
  assert.equal(fs.readFileSync(path.join(d, 'speeches_links.json'), 'utf8'), '{broken');
  write(d, 'videos_links.json', seed('videos_links').slice(1));
  assert.deepEqual(takeOutDead(d, SEED), {}, 'a row deleted on a new server before the next start stays deleted');
}));

test('the server does it at the start, before any list is read', () => {
  const src = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
  const at = src.indexOf("require('./deadlinks').takeOutDead(DATA_DIR, SEED_DIR)");
  assert.ok(at > src.indexOf("require('./linksmove')") && at < src.indexOf('function load(c)'));
});
console.log(`${n} dead link tests passed.`);
