// Fills a new data folder with rich test data: through the server's own routes and seed scripts where there is one, else in
// the files the owner's PC tools make. Every text is a plain test sentence. Gurbani only from the repo's own data.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import { spawnSync } from 'node:child_process'; import { createRequire } from 'node:module';
import { startServer, HELPER } from './server.mjs';
// The switches of this private copy. Nothing in the repo changes.
const ON = ['feat_admin_search', 'feat_admin_parity', 'feat_granths_regroup', 'feat_admin_tree_more', 'feat_bani_audio_fix', 'feat_audio_clean', 'feat_admin_volume', 'feat_local_library', 'feat_amritvela_local', 'feat_amritvela', 'feat_points', 'feat_accounts', 'feat_kirat', 'feat_feedback', 'feat_news', 'feat_news_alerts', 'feat_library', 'feat_pothi', 'feat_kirtan_library', 'feat_daily_hukamnama', 'feat_gurmukhi_sound', 'feat_gurmukhi_record', 'feat_harmonium_shabads', 'feat_harmonium', 'feat_sing_guide', 'feat_onboarding', 'feat_ask_ai', 'feat_titles_i18n', 'feat_tv', 'feat_listen', 'feat_radio', 'feat_sehaj', 'feat_calendar', 'feat_vyakhya', 'feat_keyboard', 'feat_keypads'];
export function png(w = 16, h = 16) {
  const seedRnd = (i) => (Math.imul(i + 1, 2654435761) >>> 13) & 255, T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = (b) => { let c = 0xffffffff; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const ch = (n, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(n, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; }, i = Buffer.alloc(13); i.writeUInt32BE(w, 0); i.writeUInt32BE(h, 4); i[8] = 8;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]), ch('IHDR', i), ch('IDAT', zlib.deflateSync(Buffer.from(Array.from({ length: h * (w + 1) }, (_, i) => (i % (w + 1) ? seedRnd(i) : 0))))), ch('IEND', Buffer.alloc(0))]);
}
export const mp3 = () => Buffer.concat([Buffer.from('ID3\x03\0\0\0\0\0\0', 'latin1'), Buffer.alloc(2000, 7)]);
export async function seed({ repo, dir, port, standin }) {
  const require = createRequire(path.join(repo, 'backend/x.js')), L = require('./library'), LL = require('./locallibrary');
  const put = (f, v) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), typeof v === 'string' || Buffer.isBuffer(v) ? v : JSON.stringify(v)); };
  put('config.json', Object.fromEntries(ON.map((k) => [k, 'on'])));
  for (const s of ['seed-calendar.js', 'seed-names.js', 'seed-links.js', 'seed-review.js']) { const r = spawnSync(process.execPath, [path.join(repo, 'backend/scripts', s)], { cwd: repo, env: { ...process.env, DATA_DIR: dir }, encoding: 'utf8' }); if (r.status) throw new Error(s + ': ' + r.stderr + r.stdout); }
  for (const l of ['radio', 'kirtan']) spawnSync(process.execPath, [path.join(repo, 'backend/scripts/seed-listen.js'), l], { cwd: repo, env: { ...process.env, DATA_DIR: dir } });
  // The Library: 175 made-up tracks. Some have no licence note, some no artist, sixty odd have a ragi field that is no name.
  const url = (p) => `https://sikhlive.com/${p.split('/').map(encodeURIComponent).join('/')}`, ragas = ['Raag Bilaval', 'Raag Asa', 'Raag Sorath', 'Raag Gauri', ''], tracks = [];
  const add = (p, x) => tracks.push(L.cleanTrack({ id: L.trackId(url(p)), heading: 'Kirtan and Shabads', artist: 'Unknown', album: 'Test album', title: 'Test track', url: url(p), page: '', credit: 'Source: SikhLive.com', license: 'Written permission (test)', approved: true, ...x }));
  for (let i = 0; i < 90; i++) add(`Kirtan/T/${i}.mp3`, { artist: `Bhai Test${'ABCDEF'[i % 6]} Singh`, title: `Test track ${i + 1}${ragas[i % 5] ? ` (${ragas[i % 5]})` : ''}`, page: i < 12 ? 'https://sikhlive.com/test-page' : '' });
  for (let i = 0; i < 60; i++) add(`Kirtan/V/${i}.mp3`, { artist: `Kirtan Vol ${i + 1}`, title: `Volume track ${i + 1}`, page: i < 2 ? 'https://sikhlive.com/test-page-2' : '' });
  for (let i = 0; i < 3; i++) add(`Kirtan/W/${i}.mp3`, { artist: 'Bhai Testq Singh', title: `Same page ${i + 1}`, page: 'https://sikhlive.com/test-page-2' });
  for (let i = 0; i < 8; i++) add(`Paath/P/${i}.mp3`, { heading: 'Nitnem and Paths', artist: i % 2 ? 'Giani Test Singh' : 'Unknown', title: i ? `Test paath ${i + 1}` : 'Japji Sahib test reading' });
  for (let i = 0; i < 60; i++) add(`Songs/S/${i}.mp3`, { heading: 'Katha', title: `Test talk ${i + 1}`, license: i < 5 ? '' : 'Written permission (test)', credit: i < 5 ? 'Source: Test site' : 'Source: SikhLive.com' });
  put('library.json', L.makeLibrary(tracks));
  // Line timings and tune guides, in the shape the PC tools write; the lines are the repo's own placeholder words.
  const sample = JSON.parse(fs.readFileSync(path.join(repo, 'scripts/kirtan-sync/sample/kirtan-file.json'), 'utf8')), words = sample.lines.map((x) => x.gur);
  const rec = (id, sa, shabad) => { let t = 2; const TUNE = { 101: [[0, 8], [2, 4], [4, 4], [5, 8], [4, 4], [2, 4], [0, 12]], 102: [[7, 8], [9, 4], [7, 4], [5, 4], [4, 4], [2, 8], [0, 16]], 103: [[4, 4], [5, 4], [7, 8], [12, 8], [11, 4], [9, 4], [7, 12]] }, sequence = [], segments = [];
    for (const l of [102, 102, 101, 102, 103, 102, 101, 102]) { const p = TUNE[l].flatMap(([n, k]) => Array.from({ length: k }, (_, j) => Math.round((sa + n + 0.2 * Math.sin(j * 3)) * 10))), end = Math.round((t + p.length * 0.1) * 100) / 100; sequence.push({ line_id: l, ang: 600, line: l - 100, start: t, end, conf: 0.8 }); segments.push({ line_id: l, start: t, end, p }); t = end + 1.5; }
    return { kirtan: { ...sample, id, bani_or_shabad: `shabad ${shabad}`, method: 'test', avg_conf: 0.8, lines: [101, 102, 103].map((l, i) => ({ id: l, shabad, ang: 600, line: l - 100, gur: words[i] })), sequence, grade: 'A', deployable: 'yes', duration: Math.ceil(t) }, pitch: { id, kind: 'sing-pitch', version: 1, step: 0.1, deployable: 'yes', segments } }; };
  for (let i = 0; i < 9; i++) { const id = tracks[i].id, r = rec(id, 60 + (i % 3), 7000 + (i < 7 ? i : i - 7)); put(`wordsync/${id}.json`, r.kirtan); put(`singpitch/${id}.json`, r.pitch); }
  put(`wordsync/${tracks[9].id}.json`, { ...sample, id: tracks[9].id, grade: 'C', deployable: 'no' }); put(`wordsync/${tracks[10].id}.json`, { ...sample, id: tracks[10].id, grade: 'B' });
  // Kirtan Pothi: 40 Shabad numbers with test tracks, 6 of them with a suggestion that waits.
  put('pothi.json', { shabads: Object.fromEntries(Array.from({ length: 40 }, (_, i) => [String(9001 + i), { label: `test line ${i + 1} of the pothi`, source: i % 9 === 8 ? 'A' : 'G', tracks: [tracks[i].id, tracks[i + 40].id], suggested: i < 6 ? [{ id: tracks[80 + i].id, by: 'title', score: 0.8 }] : [], ang: 600 }])) });
  put('kirtan-removed.json', { removed: tracks.slice(90, 145).map((t) => ({ id: 'library:' + t.id, title: t.title, ragi: t.artist, at: Date.now() })), gone: [] });
  // The owner's own folders: six tiny files, and the Amritvela index.
  const music = path.join(dir, 'music'); fs.mkdirSync(music); const items = [];
  for (let i = 0; i < 6; i++) { const f = `Ragi ${i % 2 + 1}/test ${i + 1}.mp3`; put('music/' + f, mp3()); items.push({ id: LL.itemId(f), file: f, ragi: `Bhai Own${'AB'[i % 2]} Singh`, title: `Own recording ${i + 1}`, bytes: 2010 }); }
  put(LL.FILE, { format: LL.FORMAT, root: music, items });
  const av = (n, st, note = '', proof = '') => `Test recording ${n},Bhai Test Singh,2026-01-01,120,16,,,,av${n}.mp3,${st},${note},${proof}`;
  put('amritvela-audio/amritvela-index.csv', ['Title,Artist,RecordingDate,DurationSec,Bytes,SHA256,SourcePage,DownloadLink,File,Status,LicenceNote,ProofKept', av(1, 'Approved', 'Test note', 'test folder'), av(2, 'Not approved'), av(3, 'Not approved')].join('\r\n') + '\r\n'); for (const n of [1, 2, 3]) put(`amritvela-audio/av${n}.mp3`, mp3());
  const s = await startServer({ repo, dir, port, standin }), must = async (p, what) => { const r = await p; if (r.s >= 400) throw new Error(`${what}: ${r.s} ${r.text.slice(0, 300)}`); return r.j; };
  try {
    await must(s.owner('POST', '/helpers', HELPER), 'helper');
    const post = (b) => ({ description: 'Test words for a test post.', city: 'Hyderabad', country: 'India', contactName: 'Test Person', phone: '+91 90000 00000', whatsapp: '', email: 'test@example.com', consent: true, ...b }), kinds = [['hiring', 'food'], ['seeking', 'food'], ['business', 'other'], ['service', 'other'], ['request', 'food'], ['seva-offer', 'langar'], ['satsang', ''], ['ardas-request', '']], ids = [];
    // Kirat: made straight in the store's own words through the public route; the route's own limits (a few an hour) need a different visitor each time.
    const meta = (await s.call('GET', '/api/kirat')).j; let n = 0;
    const as = () => ({ headers: { 'X-Forwarded-For': `10.0.0.${++n}` } });
    for (let i = 0; i < 22; i++) { const [type] = kinds[i % 8], cats = type.startsWith('seva') ? meta.sevaCategories : meta.categories; let photos = [];
      if (i % 8 === 0) { const r = await s.call('POST', '/api/kirat/photos', png(40 + i, 40), { headers: { 'Content-Type': 'image/png', ...as().headers } }); if (r.s >= 400) throw new Error('photo ' + r.text); photos = [r.j.id]; const q = await s.call('POST', '/api/kirat/photos', png(44 + i, 40), { headers: { 'Content-Type': 'image/png', ...as().headers } }); photos.push(q.j.id); }
      const b = type === 'ardas-request' ? { type, title: `Test ardas request ${i + 1}`, description: 'Test words for a test post.', firstName: 'Testa', consent: true } : post({ type, title: `Test post ${i + 1}`, category: ['business', 'service'].includes(type) ? 'other' : cats[0].id, ...(type === 'business' ? { customCategory: `Test trade ${i + 1}` } : {}), ...(type === 'service' ? { customType: `Test service kind ${i + 1}` } : {}), ...(type === 'satsang' ? { venue: 'Test hall', startsOn: new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10), startTime: '18:30' } : {}), photos, ...(i === 1 ? { videoUrl: 'https://www.youtube.com/watch?v=abcdefghijk' } : {}) });
      ids.push((await must(s.call('POST', '/api/kirat/posts', b, as()), 'kirat ' + type)).id); }
    for (const i of [8, 9, 10, 11, 12, 13, 14, 15]) await must(s.owner('POST', `/kirat/${ids[i]}/approve`), 'approve');
    for (const i of [16, 17]) await must(s.owner('POST', `/kirat/${ids[i]}/reject`, { reason: 'Test reason' }), 'reject');
    for (const i of [8, 9, 10]) await must(s.call('POST', `/api/kirat/posts/${ids[i]}/report`, { reason: meta.reasons[0].id, note: 'Test report' }, as()), 'report');
    for (let i = 0; i < 9; i++) await must(s.call('POST', '/api/feedback', { category: ['bug', 'idea', 'audio'][i % 3], text: `Test feedback message ${i + 1}`, contact: i % 2 ? 'test@example.com' : '', screen: 'home', appVersion: '1.0', language: 'en' }, as()), 'feedback');
    // Accounts, points and the board.
    for (let i = 0; i < 6; i++) { const a = await must(s.call('POST', '/api/account/signup', { username: `tester${i}`, password: 'correct horse 42' }, as()), 'account'), H = { token: a.token, ...as() };
      const now = Date.now(); await must(s.call('POST', '/api/points/events', { events: Array.from({ length: i + 1 }, (_, k) => ({ id: `evt${i}x${String(k).padStart(8, '0')}`, type: 'paath', baniId: 2, ts: now - (k * 60 + 30) * 60000, durationSec: 900, tz: 'Asia/Kolkata', tzOffsetMin: 330 })) }, H), 'points');
      if (i < 5) await must(s.call('PUT', '/api/points/profile', { optIn: true, nickname: `Test Name ${i}`, country: i % 2 ? 'in' : 'ca' }, H), 'profile'); }
    for (const [code, k] of [['AB3K9Q', 2], ['ZZ7HWX', 1]]) for (let i = 0; i < k; i++) await must(s.call('POST', `/api/tv/${code}/lists`, { name: `Test list ${i + 1}`, lines: ['I can do this.', 'Be kind.'] }, as()), 'tv');
    const list = async (c) => (await s.owner('GET', '/' + c)).j;
    for (const c of ['radio', 'kirtan']) { const rows = (await list(c)).filter((r) => r.opens === 'official page'); for (const r of rows.slice(0, 2)) for (let i = 0; i < 2; i++) await s.call('POST', '/api/listen/failed', { list: c, id: r.id, reason: 'timeout' }, as()); }
    for (const t of tracks.slice(0, 2)) await s.call('POST', '/api/listen/failed', { list: 'library', id: t.id, reason: 'timeout' }, as());
    // More rows than one screen draws at once.
    for (let i = 0; i < 3; i++) await must(s.owner('POST', '/announcements', { title: `Test announcement ${i + 1}`, body: 'Test words.', active: 'yes' }), 'announcement');
    // Changes: more than one page of them.
    for (let i = 0; i < 60; i++) { const c = (await s.owner('GET', '/config')).j; await must(s.owner('PUT', '/config', { changes: { tagline: `Test tagline ${i + 1}` }, was: { tagline: c.tagline } }), 'config'); }
    const G = (await s.owner('GET', '/gurmukhi-sound')).j.items.filter((x) => x.kind === 'letter').slice(0, 4);
    for (const [i, g] of G.entries()) if (i < 3) { await must(s.owner('PUT', '/gurmukhi-sound/' + g.key, { audio: mp3().toString('base64'), speaker: 'Test speaker', licence: 'Test note' }), 'sound'); if (i === 2) await must(s.owner('POST', `/gurmukhi-sound/${g.key}/approve`, { approved: true }), 'sound ok'); }
    for (const x of ['Test Reader', 'Test Reader Two']) await must(s.owner('POST', '/gurmukhi-sound/recorders', { name: x, canPublish: false }), 'recorder');
    const oneBani = (await s.owner('GET', '/bani-audio')).j; await must(s.owner('PUT', '/bani-audio', { action: 'save', row: { baniId: String(oneBani.gaps[0].baniId), title: 'Test attached reading', artist: 'Giani Test Singh', url: 'https://example.org/test.mp3', credit: 'Test credit', licenceNote: 'Test note', proofKept: true, approved: false } }), 'bani');
    for (const [k, id, en] of [['album', 'Test album', 'Test album'], ['track', tracks[0].id, 'Test track 1']]) await must(s.owner('PUT', '/titles', { kind: k, id, en, pa: 'ਮੇਜ', hi: 'मेज़' }), 'title');
    // News from the stand-in feeds, alerts from the stand-in model, two own items, a photo.
    await must(s.owner('POST', '/news/fetch'), 'news'); for (const i of [1, 2]) await must(s.owner('POST', '/news/own', { title: `Test own news ${i}`, text: 'Test words.', link: '', topic: 'panth' }), 'own'); await must(s.owner('POST', '/news/gallery', { image: 'data:image/png;base64,' + png(60, 40).toString('base64'), caption: 'Test photo', credit: 'Test credit' }), 'gallery');
    await must(s.owner('POST', '/news/sources', { name: 'Test paper', lang: 'English', site: 'https://paper.example.org/', feed: 'https://paper.example.org/feed', terms: 'Test terms', robotsChecked: true }), 'source');
    for (const d of ['2026-11-25', new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10)]) await s.owner('POST', '/hukamnama/refetch', { date: d });
    await must(s.owner('POST', '/kirtan-ragis/move', { ids: ['library:' + tracks[20].id], name: 'Bhai Moved Singh' }), 'move'); await must(s.owner('POST', '/kirtan-ragis/merge', { names: ['Bhai TestE Singh', 'Bhai TestF Singh'], canonical: 'Bhai TestE Singh' }), 'merge');
    await must(s.owner('PUT', '/library', { kind: 'track', name: tracks[30].id, value: false }), 'hide');
    await must(s.owner('PUT', '/library/credits', { id: tracks[31].id, artist: 'Bhai Edited Singh' }), 'credit');
    for (const c of ['harmonium_exercises', 'gurus', 'names']) { const r = await list(c); if (r[1]) await must(s.owner('PUT', '/hidden', { collection: c, id: r[1].id, hidden: true }), 'hidden'); }
    const done = { tracks: tracks.length, kirat: ids.length, log: s.log() }; await s.stop();
    // The stand-in model chooses one alert; six more like it, with plain titles, so that every alert button has one to press.
    const f = path.join(dir, 'news-alerts.json'), j = JSON.parse(fs.readFileSync(f)), a = j.alerts[0]; if (!a) throw new Error('no alert was chosen: ' + done.log.slice(-600));
    j.alerts.push(...[1, 2, 3, 4, 5, 6].map((n) => ({ ...a, id: `testalert${n}`, event: `test alert ${n}`, title: `Test alert ${n}`, link: `https://paper.example.org/alert-${n}`, items: a.items.map((x) => ({ ...x, id: `testitem${n}`, title: `Test alert ${n}` })), status: 'waiting' }))); fs.writeFileSync(f, JSON.stringify(j));
    return done;
  } finally { await s.stop().catch(() => {}); }
}
