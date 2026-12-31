// Tests for the official links (backend/officiallinks.js): the seven starter lists (one per folder) from SikhNet Play and SikhLive.com,
// their rules (links only, credit, owner to ask, no media files), the counts, the switches, the dashboard lists with
// Play and Check link, /api/links/:list and the seed. Run: node officiallinks.test.js (npm run test:official-links).
const { pickPort } = require('./testport.js');
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn, execFileSync } = require('child_process');
const L = require('./officiallinks');
const AP = require('./adminplay');
const { moveStoredLinks } = require('./linksmove');
const FOLDER_FLAGS = ['feat_katha', 'feat_videos', 'feat_speeches', 'feat_dhadi', 'feat_history'];
const ON_BY_DEFAULT = ['feat_katha', 'feat_videos', 'feat_history', 'feat_amritvela', 'feat_sources', 'feat_rakhya', 'feat_meditative']; // feat_sources (Kirtan and Paath link lists) since 20 Dec 2026
// The seven folders of SikhNet Play and SikhLive.com. amritvela_links (single recordings) has its own tests below.
const FOLDERS = L.NAMES.filter((n) => !['amritvela_links', 'rakhya_links', 'meditative_links'].includes(n));
const HISTORY = ['The 10 Guru Sahib', 'Gurus family and early Sikhs', 'Early Gursikhs', 'Chronology', 'Bhakti movement and Bhagats', 'Sikh life', 'Warriors and martyrs'];

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const seed = (n) => JSON.parse(read(`src/data/seed/${n}.json`));

test('the seven folders: one list each, its own switch and sections', () => {
  assert.deepEqual(L.NAMES, ['kirtan_links', 'katha_links', 'videos_links', 'speeches_links', 'dhadi_links', 'paath_links', 'history_links', 'amritvela_links', 'rakhya_links', 'meditative_links']);
  assert.equal(L.LISTS.kirtan_links.flag, 'feat_sources');
  assert.equal(L.LISTS.katha_links.flag, 'feat_katha');
  assert.equal(L.LISTS.videos_links.flag, 'feat_videos');
  assert.equal(L.LISTS.speeches_links.flag, 'feat_speeches');
  assert.equal(L.LISTS.dhadi_links.flag, 'feat_dhadi');
  assert.equal(L.LISTS.paath_links.flag, 'feat_sources');
  assert.equal(L.LISTS.history_links.flag, 'feat_history');
  assert.deepEqual(L.LISTS.videos_links.sections, ['Videos', 'Gatka', 'Turban tying']);
  // Gatka and Turban tying wait for review (feat_gatka_turban): left out of the app's list until the switch shows them.
  const vrows = [{ id: 'v', title: 'V', section: 'Videos', url: 'https://x.org/v', credit: 'X' }, { id: 't', title: 'T', section: 'Turban tying', url: 'https://www.youtube.com/watch?v=abcdefghijk', credit: 'SikhNet', license: 'Written permission from the channel owner, 2026-12-02' }];
  // Owner v5, part 2.2: a Gatka or Turban tying row without a permission or licence note never reaches the app.
  assert.deepEqual(L.publicView([{ ...vrows[1], license: 'owner to ask' }]), [], 'no permission note: not published');
  assert.equal(L.publicView([vrows[1]]).length, 1, 'with a permission note: published');
  const pub = L.appView('videos_links', vrows, { feat_videos: 'on', feat_gatka_turban: 'review' }, {});
  assert.deepEqual([pub.sections, pub.items.map((r) => r.id)], [['Videos'], ['v']], 'public server: review sections hidden');
  const rev = L.appView('videos_links', vrows, { feat_videos: 'on', feat_gatka_turban: 'review' }, { REVIEW_BUILD: '1' });
  assert.deepEqual([rev.sections, rev.items.map((r) => r.id)], [['Videos', 'Gatka', 'Turban tying'], ['v', 't']], 'preview server: shown');
  const on = L.appView('videos_links', vrows, { feat_videos: 'on', feat_gatka_turban: 'on' }, {});
  assert.equal(on.items.length, 2, 'switched on: everyone');
  assert.deepEqual(L.LISTS.speeches_links.sections, ['Speeches']);
  assert.deepEqual(L.LISTS.dhadi_links.sections, ['Dhadi Vaar', 'SikhSong']);
  assert.deepEqual(L.LISTS.katha_links.sections, ['Katha', 'Browse by orator', 'Kirtan with katha']);
  assert.deepEqual(L.LISTS.history_links.sections, HISTORY);
  assert.ok(!fs.existsSync(path.join(ROOT, 'src/data/seed/media_links.json')), 'the old combined list was split, not kept beside the new ones');
  assert.deepEqual(L.MOVED.media_links, { Videos: 'videos_links', Speeches: 'speeches_links', 'Dhadi Vaar': 'dhadi_links', SikhSong: 'dhadi_links' });
});

test('no link is listed twice: every row is in one folder only', () => {
  const seen = new Map();
  // Rakhiya de Shabad is not a folder of a source but a page by shabad: three of its recordings are on the Amritvela Trust page too.
  const shared = new Set(seed('amritvela_links').map((r) => r.url.toLowerCase()));
  assert.ok(seed('rakhya_links').filter((r) => shared.has(r.url.toLowerCase())).every((r) => /Amritvela Trust/.test(r.group)));
  for (const n of L.NAMES) for (const r of seed(n)) {
    const k = `${n === 'rakhya_links' ? 'by shabad: ' : ''}${r.url.toLowerCase()}`;
    assert.ok(!seen.has(k), `${r.url} is in ${seen.get(k)} and ${n}`);
    seen.set(k, n);
    assert.ok(L.LISTS[n].sections.includes(r.section), `${n} ${r.id}: section ${r.section}`);
  }
  const ids = L.NAMES.flatMap((n) => seed(n).map((r) => r.id));
  assert.equal(new Set(ids).size, ids.length, 'ids are unique across the folders');
});

test('every ragi and jatha, and every orator, of the official artist indexes is a browse entry', () => {
  const k = seed('kirtan_links').filter((r) => r.section === 'Browse by artist');
  const sl = k.filter((r) => r.group === 'SikhLive.com ragis and jathas');
  assert.ok(sl.length >= 50, `SikhLive.com kirtan index: ${sl.length} ragis and jathas`);
  for (const t of ['Bhai Avtar Singh Jee', 'Harjinder Singh Srinagar', 'Hazoori Ragis', 'Bhai Dya Singh (Australia)', 'Ravinder Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)']) assert.ok(sl.some((r) => r.title === t), t);
  const sn = k.filter((r) => /^SikhNet Play artists: /.test(r.group));
  assert.ok(sn.length > 1000, `SikhNet Play Artists Directory: ${sn.length} kirtan artists`);
  assert.ok(sn.every((r) => /^https:\/\/play\.sikhnet\.com\/artist\/[^/]+$/.test(r.url)), 'each links its artist page');
  const o = seed('katha_links').filter((r) => r.section === 'Browse by orator');
  for (const t of ['Sant Singh Ji Maskeen', 'Pinderpal Singh Ji (Ludh Wale)', 'Giani Thakur Singh (Patiala Wale, Damdami Taksal)', 'Giani Sant Singh Maskeen', 'Sant Jarnail Singh (Bhindranwale)']) assert.ok(o.some((r) => r.title === t), t);
  assert.ok(o.filter((r) => r.group === 'SikhNet Play orators').length >= 40);
  assert.ok(seed('dhadi_links').some((r) => r.group === 'SikhNet Play dhadi jathas and kavishars' && r.section === 'Dhadi Vaar'));
  // Artist pages only: no album or track list was copied for the SikhNet entries.
  for (const n of FOLDERS) for (const r of seed(n)) if (r.site === 'SikhNet') assert.doesNotMatch(r.url, /\/(track|album)\//, r.url);
});

test('the starter lists have no problems (links only, credit, owner to ask, checked)', () => {
  for (const n of L.NAMES) assert.deepEqual(L.problems(seed(n), n), [], n);
});

test('every row opens an official page of SikhNet Play, SikhLive.com or the History menu topics, never a media file', () => {
  for (const n of FOLDERS) {
    for (const r of seed(n)) {
      // Turban tying (owner request v4, part 2h): SikhNet's own YouTube videos, which play in YouTube's official embed.
      if (r.section === 'Turban tying' || r.site === 'YouTube') assert.match(r.url, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/, `${n} ${r.id}`);
      else assert.match(r.url, /^https:\/\/(play\.sikhnet\.com|sikhlive\.com|www\.sikh-history\.com)\//, `${n} ${r.id}`);
      assert.doesNotMatch(r.url, /\.(mp3|m4a|wav|mp4|flv|wmv|m3u8?)(\?|$)/i);
      assert.equal(r.opens, 'official page'); assert.equal(r.license, 'owner to ask');
      assert.ok(r.credit && r.site, `${r.id} credit and site`);
      assert.ok(!r.stream, 'no starter row has a stream address: none of these pages publishes one');
    }
  }
});

test('SikhNet Play: every Browse collection and the Artists Directory, grouped Listen, Simran, Katha, Paath', () => {
  const all = FOLDERS.flatMap((n) => seed(n).map((r) => ({ ...r, list: n }))).filter((r) => r.site === 'SikhNet');
  const coll = all.filter((r) => /\/collection\//.test(r.url));
  assert.equal(coll.length, 31, 'the 31 collections on play.sikhnet.com/browse');
  for (const name of ['Harmandir Sahib', 'Live Recordings', 'Simran', 'Sadhana Chants', 'Morning / Wakeup', 'Sleep', 'Gurbani Paath', 'Katha', 'English Katha', 'Classical / Raag', 'Yesteryear Classics', 'Top Gurbani Charts', 'Banis', 'Artist Nitnem', 'Shabad Gurbani Keertan Studio Recordings']) {
    assert.ok(coll.some((r) => r.title === name), name);
  }
  const where = (t) => all.find((r) => r.title === t);
  assert.equal(where('Simran').section, 'Simran'); assert.equal(where('Simran').list, 'kirtan_links');
  assert.equal(where('Katha').list, 'katha_links'); assert.equal(where('English Katha').list, 'katha_links');
  assert.equal(where('Gurbani Paath').list, 'paath_links'); assert.equal(where('Banis').list, 'paath_links');
  assert.equal(where('Harmandir Sahib').section, 'Listen');
  assert.ok(all.some((r) => r.url === 'https://play.sikhnet.com/browse/artist-directory' && r.list === 'kirtan_links'));
});

test('SikhLive.com: every main menu section is covered, each in its own place', () => {
  const urls = (n) => seed(n).map((r) => r.url);
  assert.ok(urls('kirtan_links').includes('https://sikhlive.com/Kirtan1.html'));
  assert.equal(seed('kirtan_links').filter((r) => /A%20TO%20Z%20Kirtan%20PAGES/.test(r.url)).length, 16, 'the kirtan artist index: 16 letters with a page');
  assert.ok(urls('katha_links').includes('https://sikhlive.com/katha1.html'));
  assert.equal(seed('katha_links').filter((r) => r.section === 'Kirtan with katha').length, 8);
  for (const [list, sec, page] of [['dhadi_links', 'Dhadi Vaar', 'Dhadi%20Wara.html'], ['dhadi_links', 'SikhSong', 'Sikh%20Song.html']]) {
    assert.ok(seed(list).some((r) => r.section === sec && r.url === `https://sikhlive.com/${page}`), sec);
  }
  assert.ok(seed('dhadi_links').filter((r) => r.section === 'Dhadi Vaar' && r.site === 'SikhLive.com').length > 300, 'every dhadi vaar page');
  const D = require('./deadlinks').DEAD;
  assert.equal(D.videos_links.length + D.speeches_links.length + D.dhadi_links.length + seed('speeches_links').filter((r) => r.site === 'SikhLive.com').length + seed('dhadi_links').filter((r) => r.site === 'SikhLive.com').length, 415,
    'the 415 rows of the old combined list: moved, or taken out because nothing plays on them any more (backend/deadlinks.js)');
  assert.ok(urls('paath_links').includes('https://sikhlive.com/Path.html'));
  assert.ok(urls('history_links').includes('https://sikhlive.com/History%20Menu.html'));
  // History: early Gursikhs, chronology, the Bhakti movement and Bhagat Jaidev and the other Bhagats.
  const h = seed('history_links');
  for (const g of ['Early Gursikhs', 'The 1700s', 'The Bhakti movement and the Bhagats', 'Sikh Gurus History', 'Great Sikh Warriors', 'Martyrs', 'Sikh life, part 1', 'Sikh life, part 2', 'Sikh life, part 3', 'The family of Guru Nanak Dev ji']) assert.ok(h.some((r) => r.group === g), g);
  assert.ok(h.some((r) => r.title === 'Saint Jaidev' && r.section === 'Bhakti movement and Bhagats'));
  for (const sec of L.LISTS.history_links.sections) assert.ok(h.some((r) => r.section === sec), `History section ${sec}`);
  assert.equal(h.length, 123, 'the History menu and its 122 topics, all in the one History folder');
  // The counts per section (reported in the PR and docs/SIKH-HISTORY.md).
  const per = {}; for (const r of h) per[r.section] = (per[r.section] || 0) + 1;
  assert.deepEqual(per, { 'The 10 Guru Sahib': 12, 'Gurus family and early Sikhs': 10, 'Early Gursikhs': 23, Chronology: 37, 'Bhakti movement and Bhagats': 6, 'Sikh life': 12, 'Warriors and martyrs': 23 });
  assert.deepEqual(Object.keys(per), HISTORY, 'the starter list is in section order');
  for (const t of ['Mata Tripta ji', 'Bebe Nanaki ji', 'Bibi Sullakhni ji']) assert.equal(h.find((r) => r.title === t).section, 'Gurus family and early Sikhs', t);
  for (const t of ['Bhagat Kabir Ji', 'Bhagat Ravidass ji', 'Bhagat Namdev ji', 'Baba Sheikh Farid Shakarganj']) assert.equal(h.find((r) => r.title === t).section, 'Bhakti movement and Bhagats', t);
  // Chronology: every event has a year, and they are in date order.
  const ch = h.filter((r) => r.section === 'Chronology');
  assert.ok(ch.every((r) => /^\d{4}s?$/.test(r.year)), 'every event has a year');
  const key = (y) => (/s$/.test(y) ? Number(y.slice(0, 4)) + 5 : Number(y));
  assert.ok(ch.every((r, i) => !i || key(ch[i - 1].year) <= key(r.year)), 'events by date');
  assert.ok(h.filter((r) => r.section !== 'Chronology').every((r) => !r.year), 'only events carry a year');
  // The Kirtan library list holds kirtan only.
  // (The address is checked for the site's katha, paath and dhadi folders only: a shabad title such as "Ab Main Apni
  // Katha Bakhano" in a kirtan album's address is still kirtan.)
  assert.ok(seed('kirtan_links').every((r) => !/katha|paath|dhadi|history/i.test(r.title) && !/sikhlive\.com\/katha\/|path\.html|dhadi/i.test(r.url)), 'nothing but kirtan in the Kirtan library');
});

test('Sikh-History.com refuses automated checks: its rows are shown because the live SikhLive.com History menu lists them', () => {
  const all = seed('history_links');
  const h = all.filter((r) => r.site === 'Sikh-History.com');
  assert.equal(h.length, 122);
  assert.ok(h.every((r) => r.status === 'shown' && /^Listed on the live SikhLive\.com History menu \(HTTP 2\d\d/.test(r.checked) && /403/.test(r.checked)));
  assert.ok(h.every((r) => /linked from the SikhLive\.com History menu/.test(r.credit)), 'the credit says where the link comes from');
  assert.ok(/^HTTP 2\d\d/.test(all.find((r) => r.url === 'https://sikhlive.com/History%20Menu.html').checked), 'the menu itself answered');
  assert.equal(L.publicView(all).length, 123, 'every topic reaches the app');
  // The rule: shown needs a live answer, or a listing on a live official menu. A bare 403 is never shown.
  const row = { ...h[0], id: 'x-1', url: 'https://www.sikh-history.com/x.html', title: 'X' };
  assert.deepEqual(L.problems([row], 'history_links'), []);
  assert.ok(L.problems([{ ...row, checked: 'HTTP 403' }], 'history_links').some((p) => /set it to needs review/.test(p)));
  assert.ok(L.problems([{ ...row, year: 'about 1700' }], 'history_links').some((p) => /year must be/.test(p)));
});

test('publicView: shown rows only, the owner notes stay in the dashboard, an http stream is dropped', () => {
  const rows = [
    { id: 'a', title: 'A', section: 'Katha', url: 'https://x.org/a', credit: 'X', status: 'shown', license: 'owner to ask', checked: 'HTTP 200', checkedOn: '2026-11-26', stream: 'http://x.org/s', streamFrom: 'x' },
    { id: 'b', title: 'B', section: 'Katha', url: 'https://x.org/b', credit: 'X', status: 'hidden' },
    { id: 'c', title: 'C', section: 'Katha', url: 'https://x.org/c', credit: 'X', status: 'needs review' },
    { id: 'd', title: 'D', section: 'Katha', url: 'https://x.org/d', credit: 'X', stream: 'https://x.org/live' },
  ];
  assert.deepEqual(L.publicView(rows), [
    { id: 'a', title: 'A', section: 'Katha', url: 'https://x.org/a', credit: 'X' },
    { id: 'd', title: 'D', section: 'Katha', url: 'https://x.org/d', credit: 'X', stream: 'https://x.org/live' },
  ]);
  assert.equal(L.appView('katha_links', rows, { feat_katha: 'off' }), null, 'off: nothing');
  assert.equal(L.appView('katha_links', rows, { feat_katha: 'on' }).items.length, 2);
});

test('problems: refuses media files, a missing credit, a licence other than owner to ask, a shown dead link, duplicates', () => {
  const ok = { id: 'k-1', title: 'One', section: 'Katha', site: 'SikhLive.com', url: 'https://sikhlive.com/a.htm', credit: 'SikhLive.com', opens: 'official page', status: 'shown', license: 'owner to ask', checked: 'HTTP 200', checkedOn: '2026-11-26' };
  assert.deepEqual(L.problems([ok], 'katha_links'), []);
  const bad = (r, re) => assert.ok(L.problems([{ ...ok, ...r }], 'katha_links').some((p) => re.test(p)), String(re));
  bad({ url: 'https://sikhlive.com/a.mp3' }, /never an audio or video file/);
  bad({ credit: '' }, /no credit/);
  bad({ license: 'yes' }, /owner to ask/);
  bad({ checked: 'HTTP 404 (dead)' }, /needs review/);
  bad({ section: 'Videos' }, /not one of/);
  bad({ stream: 'https://x.org/s' }, /streamFrom/);
  assert.ok(L.problems([ok, { ...ok, id: 'k-2' }], 'katha_links').some((p) => /same link/.test(p)));
});

test('the dashboard: Play opens the official page in a new tab, an official stream plays in the bar', () => {
  for (const n of L.NAMES) assert.equal(AP.LIST_KINDS[n], 'links', n);
  const r = seed('katha_links')[0];
  const info = AP.playInfo('links', r);
  assert.equal(info.mode, 'link'); assert.equal(info.open, r.url);
  assert.equal(AP.playButton(info).label, 'Open (official page, shown here)', 'an official link opens a page: the button says Open');
  const st = AP.playInfo('links', { ...r, stream: 'https://example.org/live', streamFrom: 'x' });
  assert.equal(st.mode, 'audio'); assert.equal(st.open, r.url);
  const admin = read('backend/admin.html');
  assert.match(admin, /const CHECKABLE = new Set\([^)]*'links'/, 'Check link on every row');
  assert.match(admin, /#tbl th\.act, #tbl td\.act \{ position:sticky; right:0/, 'the Play / Check link cell stays on screen');
  for (const f of FOLDER_FLAGS) assert.match(admin, new RegExp(`  ${f}: '`), `${f} is described on the Feature check page`);
  const prev = read('backend/adminpreview.js');
  for (const f of FOLDER_FLAGS) assert.match(prev, new RegExp(`flag: '${f}'`), `${f} has a Feature check row`);
});

test('a server that already ran: the old combined list moves to its folders, the owner edits kept, nothing doubled', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-move-'));
  try {
    const old = [
      { id: 'media-v', title: 'A video', section: 'Videos', url: 'https://sikhlive.com/v.htm', credit: 'SikhLive.com', status: 'hidden' },
      { id: 'media-s', title: 'A speech', section: 'Speeches', url: 'https://sikhlive.com/s.htm', credit: 'SikhLive.com' },
      { id: 'media-d', title: 'A vaar, edited by the owner', section: 'Dhadi Vaar', url: 'https://sikhlive.com/d.htm', credit: 'SikhLive.com' },
      { id: 'media-g', title: 'A song', section: 'SikhSong', url: 'https://sikhlive.com/g.htm', credit: 'SikhLive.com' },
      { id: 'owner-1', title: 'Owner row', section: '', url: 'https://example.org/o', credit: 'X' },
    ];
    fs.writeFileSync(path.join(dir, 'media_links.json'), JSON.stringify(old));
    fs.writeFileSync(path.join(dir, 'media_links-seed.json'), JSON.stringify({ applied: { 'media-v': 'fp-v', 'media-g': 'fp-g' } }));
    fs.writeFileSync(path.join(dir, 'history_links.json'), JSON.stringify([
      { id: 'history-sikhlive-sikhlive-history-menu', title: 'H', section: 'History', url: 'https://sikhlive.com/History%20Menu.html' },
      { id: 'mine', title: 'Mine', section: 'History', url: 'https://example.org/h' }]));
    const m = moveStoredLinks(dir, path.join(ROOT, 'src/data/seed'));
    assert.deepEqual(m.moved, { videos_links: 2, speeches_links: 1, dhadi_links: 2 }, JSON.stringify(m));
    const rd = (n) => JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8'));
    assert.equal(rd('videos_links.json')[0].status, 'hidden', 'the owner choices move with the row');
    assert.deepEqual(rd('dhadi_links.json').map((r) => r.id), ['media-d', 'media-g']);
    assert.ok(rd('videos_links.json').some((r) => r.id === 'owner-1'), 'a row without a known section goes to the first folder: never lost');
    assert.deepEqual(rd('dhadi_links-seed.json').applied, { 'media-g': 'fp-g' }, 'the seed record moves with the rows');
    assert.ok(!fs.existsSync(path.join(dir, 'media_links.json')) && fs.existsSync(path.join(dir, 'media_links.moved.json')), 'the old file is kept, renamed');
    const h = rd('history_links.json');
    assert.equal(h[0].section, 'The 10 Guru Sahib', 'a starter row takes its new section');
    assert.equal(h[1].section, 'The 10 Guru Sahib', 'an owner row goes to the first section');
    assert.equal(m.placed.history_links, 2);
    assert.equal(moveStoredLinks(dir, path.join(ROOT, 'src/data/seed')).changed, false, 'running it again changes nothing');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('a server that stored the old History sections: untouched starter rows move and are refreshed by the seed; owner edits stay', () => {
  const { mergeSeed, fingerprint } = require('./listenseed');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-hist-'));
  try {
    const starter = seed('history_links');
    const kabir = starter.find((r) => r.title === 'Bhagat Kabir Ji'), khalsa = starter.find((r) => r.title === 'Creation of Khalsa');
    // As the earlier release stored them: Sikh life and times, needs review, 403.
    const oldKhalsa = { ...khalsa, section: 'Sikh life and times', group: 'Sikh life and times', status: 'needs review', checked: 'HTTP 403' };
    const oldKabir = { ...kabir, status: 'needs review', checked: 'HTTP 403' };
    const edited = { ...starter.find((r) => r.title === 'The Gurmukhi Script'), section: 'Sikh life and times', status: 'hidden' };
    fs.writeFileSync(path.join(dir, 'history_links.json'), JSON.stringify([oldKhalsa, oldKabir, edited]));
    fs.writeFileSync(path.join(dir, 'history_links-seed.json'), JSON.stringify({ applied: { [oldKhalsa.id]: fingerprint(oldKhalsa), [oldKabir.id]: fingerprint(oldKabir), [edited.id]: 'the owner changed it' } }));
    moveStoredLinks(dir, path.join(ROOT, 'src/data/seed'));
    const rd = (n) => JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8'));
    const r = mergeSeed(rd('history_links.json'), starter, rd('history_links-seed.json').applied);
    const by = (t) => r.rows.find((x) => x.title === t);
    assert.equal(by('Creation of Khalsa').section, 'Sikh life'); assert.equal(by('Creation of Khalsa').group, 'Sikh life, part 1');
    assert.equal(by('Creation of Khalsa').status, 'shown', 'a moved, untouched starter row is refreshed');
    assert.equal(by('Bhagat Kabir Ji').status, 'shown', 'an untouched row in a kept section is refreshed');
    assert.equal(by('The Gurmukhi Script').status, 'hidden', 'the owner edit is kept');
    assert.equal(L.publicView(r.rows).length, starter.length - 1, 'everything else reaches the app');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('placeRows and splitMoved never touch a row already in place; one name per site', () => {
  const r = { id: 'x', section: 'Katha', title: 'T' };
  assert.equal(L.placeRows('katha_links', [r], []).rows[0], r);
  assert.deepEqual(L.splitMoved('kirtan_links', [r]), {}, 'only a split list is split');
  const ok = { id: 'k-1', title: 'Same Name', section: 'Browse by artist', site: 'SikhLive.com', url: 'https://sikhlive.com/a.htm', credit: 'SikhLive.com', opens: 'official page', status: 'shown', license: 'owner to ask', checked: 'HTTP 200', checkedOn: '2026-11-26' };
  const other = { ...ok, id: 'k-2', site: 'SikhNet', url: 'https://play.sikhnet.com/artist/same-name', credit: 'SikhNet (play.sikhnet.com)' };
  assert.deepEqual(L.problems([ok, other], 'kirtan_links'), [], 'the same ragi may have a page on each site');
  assert.ok(L.problems([ok, { ...other, site: 'SikhLive.com', credit: 'SikhLive.com' }], 'kirtan_links').some((p) => /same name/.test(p)));
});

test('nothing is downloaded, stored, copied or proxied', () => {
  const code = (read('backend/officiallinks.js') + read('src/officiallinks/logic.ts') + read('src/officiallinks/OfficialLinks.tsx')).replace(/^\s*\/\/.*$/gm, '');
  assert.doesNotMatch(code, /https?\.get\(|\.pipe\(|writeFile|createWriteStream|downloadAsync|expo-file-system/);
  assert.doesNotMatch(code, /isLooping|setInterval/);
});

// ---------- Sankat Mochan Shabad, with Rakhiya de Shabad (owner, 29 Dec 2026) ----------
test('Sankat Mochan Shabad: every recording plays in the app from its own official page', () => {
  const rows = seed('rakhya_links');
  assert.deepEqual(L.problems(rows, 'rakhya_links'), []);
  assert.ok(rows.every((r) => /^https:\/\/play\.sikhnet\.com\/track\//.test(r.url) && /^https:\/\/www\.sikhnet\.com\/gurbani\/audio\/play\/\d+$/.test(r.stream) && r.group && r.duration));
  assert.equal(new Set(rows.map((r) => r.stream)).size, rows.length, 'no recording twice');
  const set = JSON.parse(read('src/data/sankat_mochan.json')).rows, protect = [...read('src/rakhya/logic.ts').matchAll(/\{ id: (\d+), ang: (\d+)/g)];
  assert.equal(protect.length, 6);
  const shabads = new Set([...set.map((r) => String(r.s)), ...protect.map((m) => m[1])]);
  for (const r of rows) {
    if (r.section === 'One shabad') assert.ok(shabads.has(r.shabad) && !r.ang, r.id);
    else assert.equal(r.section, 'All together');
  }
  // The paath is not in this list: each shabad has a recording of its own on our server (backend/rakhyapaath.test.js).
  assert.ok(set.every((r) => r.a && !r.p));
  assert.doesNotMatch(read('src/rakhya/logic.ts').replace(/^\/\/.*$/gm, ''), /[\u0A00-\u0A7F]/, 'no Gurbani is typed in the code');
  assert.equal(L.appView('rakhya_links', rows, { feat_rakhya: 'off' }), null);
  assert.ok(L.appView('rakhya_links', rows, { feat_rakhya: 'on' }).items.every((r) => r.stream && !('license' in r)));
});

// ---------- Meditative Gurbani (owner, 29 Dec 2026) ----------
test('Meditative Gurbani: 70 recordings for the official player in five folders, 49 of our own in four, none twice', () => {
  const all = seed('meditative_links'), own = all.filter(L.ownId), rows = all.filter((r) => !L.ownId(r)), media = require('./mediaresolve');
  assert.equal(rows.length, 70);
  assert.deepEqual([...new Set(rows.map((r) => r.group))], ['Naam Simran', 'Mool Mantar', 'Japji Sahib, pauri by pauri', 'Shabads for peace', 'Shabads of protection and praise']);
  assert.equal(new Set(all.map((r) => r.url)).size, 119);
  assert.deepEqual([...new Set(own.map((r) => r.group))], ['Simran, sound only', 'Long simran, sound only', 'Mool Mantar, sound only', 'Shabads, sound only']);
  assert.ok(own.every((r) => r.url === r.stream && r.id === `med-own-${L.ownId(r)}`));
  for (const r of rows) { assert.equal(media.resolveMedia(r.url).kind, 'official-embed', r.id); assert.match(r.duration, /^(\d+:)?\d{1,2}:\d\d$/); assert.ok(!r.stream); assert.doesNotMatch(r.title, /to be found/); }
  assert.equal(L.appView('meditative_links', rows, { feat_meditative: 'off' }), null);
  assert.equal(L.appView('meditative_links', rows, { feat_meditative: 'on' }).items.length, 70);
});

// ---------- Amritvela Trust recordings (owner, 2 Dec 2026) ----------
test('Amritvela Trust: links only, licence pending, no duplicate link or name with the same duration', () => {
  const rows = seed('amritvela_links');
  const media = require('./mediaresolve');
  assert.ok(rows.length > 250, `${rows.length} rows`);
  assert.ok(rows.every((r) => r.license === 'Amritvela Trust' && r.opens === 'official page' && !r.stream));
  assert.equal(new Set(rows.map((r) => r.url.toLowerCase())).size, rows.length, 'no link twice');
  const timed = rows.filter((r) => r.duration);
  assert.equal(new Set(timed.map((r) => L.nameKeyOf('amritvela_links')(r))).size, timed.length, 'no name and duration twice');
  assert.ok(timed.every((r) => /^(\d+:)?\d{1,2}:\d\d$/.test(r.duration)));
  for (const r of rows) {
    assert.doesNotMatch(r.url, /\.(mp3|m4a|wav|mp4|m3u8?)(\?|$)/i, r.id);
    const kind = media.resolveMedia(r.url).kind;
    // Official players only; SikhNet, JioSaavn, Deezer and Amazon pages are read inside the app, never played.
    assert.equal(kind, ['YouTube', 'SoundCloud', 'Spotify', 'Apple Music'].includes(r.site) ? 'official-embed' : 'blocked', `${r.id} ${r.url}`);
  }
  // SoundCloud addresses came from web search and were not checked: they wait for the owner.
  assert.ok(rows.filter((r) => r.site === 'SoundCloud').every((r) => r.status === 'needs review'));
  const app = L.appView('amritvela_links', rows, { feat_amritvela: 'on' });
  assert.ok(app.items.length && app.items.every((r) => !('license' in r) && !('status' in r)));
  assert.equal(L.appView('amritvela_links', rows, { feat_amritvela: 'off' }), null);
});

test('Amritvela Trust: the seed keeps recordings that share a name, and a second run adds nothing', () => {
  const { mergeSeed } = require('./listenseed');
  const key = L.nameKeyOf('amritvela_links');
  const row = (id, duration) => ({ id, title: 'Ram Ram', url: `https://play.sikhnet.com/track/${id}`, ...(duration ? { duration } : {}) });
  const rows = [row('a', '10:00'), row('b', '20:00'), row('c', ''), row('d', '')];
  const first = mergeSeed([], rows, {}, { nameKey: key });
  assert.equal(first.added, 4);
  assert.equal(mergeSeed(first.rows, rows, first.applied, { nameKey: key }).added, 0);
  assert.equal(mergeSeed([row('owner', '10:00')], [row('a', '10:00')], {}, { nameKey: key }).added, 0, 'same name and duration: not added again');
});

test('the downloaded-audio folder is outside the app: nothing here reads or serves it', () => {
  // Owner, 2 Dec 2026: not served publicly until PERMISSION.txt in that folder says "permission received". No code
  // serves it at all; anyone adding that must add the PERMISSION.txt check and change this test.
  const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory()
    ? (['node_modules', 'data'].includes(e.name) && d === 'backend' ? [] : walk(`${d}/${e.name}`)) : [`${d}/${e.name}`]));
  for (const f of ['app', 'src', 'backend', 'tv', 'public'].flatMap(walk)) {
    if (!/\.(js|cjs|mjs|ts|tsx|html|json)$/.test(f) || /\.test\./.test(f)) continue;
    assert.doesNotMatch(read(f), /audio-library[\\/]+amritvela/i, f);
  }
});

// ---------- the server ----------
async function serverTests() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-links-'));
  const port = pickPort(6100, 90), base = `http://localhost:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-ol' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const j = async (m, p, b, t) => {
    const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
    const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
    return { s: r.status, j: json };
  };
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-ol' })).j.token;
    let r = await j('GET', '/api/admin/schema', null, t);
    for (const f of FOLDER_FLAGS) {
      assert.deepEqual(r.j.configFields.find((x) => x.key === f).options, ['on', 'off']);
      // Katha and Videos are shipped: on by default (Listen > More to listen, and More). The rest wait for their branch.
      if (ON_BY_DEFAULT.includes(f)) assert.ok(r.j.mvpOn.includes(f), `${f} is on by default`);
      else assert.ok(!r.j.mvpOn.includes(f), `${f} is off by default`);
    }
    for (const n of L.NAMES) {
      const c = r.j.collections[n];
      assert.ok(c && c.adminList, `${n} is a dashboard list`);
      assert.deepEqual(c.columns, ['title', 'section', 'group', 'status', 'checked']);
      assert.equal(r.j.collectionFeature[n], L.LISTS[n].flag);
    }
    // Every switch off: the app gets nothing, at either address. The dashboard sees every row.
    const cfg0 = (await j('GET', '/api/admin/config', null, t)).j;
    for (const f of ON_BY_DEFAULT) assert.equal(cfg0[f], 'on', `${f} on in a new install`);
    assert.equal((await j('GET', '/api/links/katha_links')).s, 200, 'Katha reaches the app by default');
    r = await j('PUT', '/api/admin/config', { ...cfg0, ...Object.fromEntries(ON_BY_DEFAULT.map((f) => [f, 'off'])) }, t); assert.equal(r.s, 200, JSON.stringify(r.j));
    for (const n of L.NAMES) {
      assert.equal((await j('GET', `/api/links/${n}`)).s, 404, `${n} off`);
      assert.equal((await j('GET', `/api/${n}`)).s, 404, `${n} off at /api/${n}`);
      r = await j('GET', `/api/admin/${n}`, null, t);
      assert.equal(r.s, 200); assert.equal(r.j.length, seed(n).length, `${n}: the starter list is copied on first start`);
    }
    r = await j('GET', '/api/content'); for (const n of L.NAMES) assert.ok(!(n in r.j), `${n} is not in /api/content`);
    const cfg = (await j('GET', '/api/admin/config', null, t)).j;
    r = await j('PUT', '/api/admin/config', { ...cfg, ...Object.fromEntries(FOLDER_FLAGS.map((f) => [f, 'on'])), feat_sources: 'on' }, t); assert.equal(r.s, 200, JSON.stringify(r.j));
    r = await j('GET', '/api/links/katha_links');
    assert.equal(r.s, 200); assert.deepEqual(r.j.sections, ['Katha', 'Browse by orator', 'Kirtan with katha']);
    assert.equal(r.j.items.length, L.publicView(seed('katha_links')).length);
    assert.ok(r.j.items.every((x) => !('license' in x) && !('status' in x) && !('checked' in x)), 'owner notes stay in the dashboard');
    // Meditative Gurbani: one of our own recordings is sent only while the server holds it (kirtan-local.json) and it is not deleted.
    const med = async () => (await j('GET', '/api/links/meditative_links')).j.items;
    await j('PUT', '/api/admin/config', { ...(await j('GET', '/api/admin/config', null, t)).j, feat_meditative: 'on' }, t);
    assert.equal((await med()).length, 70, 'no list of our own: none of them');
    const KL = require('./kirtanlocal'), [a] = seed('meditative_links').map(L.ownId).filter(Boolean);
    fs.writeFileSync(path.join(dir, KL.FILE), JSON.stringify({ format: KL.FORMAT, root: dir, items: [], more: [{ id: a, file: 'x.mp3', kind: 'simran', by: '', series: 'Naam Simran', title: 'Simran' }] }));
    assert.deepEqual((await med()).filter((x) => x.stream).map((x) => x.id), [`med-own-${a}`]);
    r = await j('GET', '/api/links/history_links'); assert.equal(r.j.items.length, 123, 'every History topic reaches the app');
    assert.deepEqual(r.j.sections, HISTORY);
    assert.equal(r.j.items.find((x) => x.title === 'Creation of Khalsa').group, 'Sikh life, part 1');
    assert.equal(r.j.items.find((x) => x.title === 'Invasion of Babar').year, '1521', 'the year reaches the app');
    for (const n of ['videos_links', 'speeches_links', 'dhadi_links']) {
      r = await j('GET', `/api/links/${n}`); assert.equal(r.s, 200, n); assert.equal(r.j.items.length, L.publicView(seed(n)).filter((x) => x.section !== 'Turban tying').length, n); // turban tying waits for review
    }
    assert.equal((await j('GET', '/api/links/media_links')).s, 404, 'the old combined list is gone from the app');
    assert.equal((await j('GET', '/api/links/nope')).s, 404);
    // The owner adds a row with an official stream: the app gets it.
    r = await j('POST', '/api/admin/katha_links', { title: 'Owner row', section: 'Katha', url: 'https://example.org/k', credit: 'Example', opens: 'official page', status: 'shown', stream: 'https://example.org/live', streamFrom: 'example.org, 2026-11-26' }, t);
    assert.equal(r.s, 201, JSON.stringify(r.j));
    r = await j('GET', '/api/links/katha_links'); assert.ok(r.j.items.some((x) => x.title === 'Owner row' && x.stream === 'https://example.org/live' && !('streamFrom' in x)));
    r = await j('POST', '/api/admin/katha_links', { title: 'No section', url: 'https://example.org/n', credit: 'X' }, t); assert.equal(r.s, 400, 'a section is required');
  } catch (e) { console.error(logs); throw e; } finally { srv.kill(); }
  // The seed script, on a server that already ran: adds nothing twice, never brings back a row the owner deleted.
  try {
    const run = () => execFileSync(process.execPath, [path.join(__dirname, 'scripts', 'seed-links.js')], { env: { ...process.env, DATA_DIR: dir } }).toString();
    let out = run();
    assert.match(out, /katha_links: 0 added/, out);
    const f = path.join(dir, 'katha_links.json');
    const rows = JSON.parse(fs.readFileSync(f, 'utf8'));
    fs.writeFileSync(f, JSON.stringify(rows.slice(1)));
    out = run(); assert.match(out, /katha_links: 0 added/, 'a deleted row is not added back');
    assert.equal(JSON.parse(fs.readFileSync(f, 'utf8')).length, rows.length - 1);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

(async () => {
  let n = 0;
  for (const [name, fn] of tests) { fn(); n++; console.log('ok  :', name); }
  await serverTests(); n++; console.log('ok  : the server: off by default, the dashboard lists, /api/links/:list, the owner\'s rows, the seed');
  console.log(`\n${n} official links tests passed`);
})().catch((e) => { console.error(e); process.exit(1); });
