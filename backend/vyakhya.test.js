// Vyakhya backend tests: the collections, their checks, the public view, coverage and the seed. Run: npm run test:vyakhya
// (also part of `npm test --prefix backend`). Starts the server on a temporary data folder; nothing touches backend/data/.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const V = require('./vyakhya');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const seed = (n) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'seed', n + '.json'), 'utf8'));

// ---------- the module on its own ----------
const SEED = seed('vyakhya'), SOURCES = seed('sources');
ok(V.SECTIONS[0].from === 1 && V.SECTIONS[V.SECTIONS.length - 1].to === V.LAST_ANG, 'sections run from Ang 1 to Ang 1430');
ok(V.SECTIONS.every((s, i) => i === 0 || s.from === V.SECTIONS[i - 1].to || s.from === V.SECTIONS[i - 1].to + 1), 'sections leave no gap between them');
ok(V.SECTIONS.filter((s) => /^Raag |^Sri Raag/.test(s.title)).length === 31, 'all 31 raags have an Ang range');
ok(V.NITNEM.map((b) => b.id).join() === '2,4,6,9,10,21,23', 'the seven Nitnem banis, BaniDB ids as in src/data/nitnem.ts');
const nitnemTs = fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'nitnem.ts'), 'utf8');
ok(V.NITNEM.every((b) => nitnemTs.includes(`id: ${b.id}, `) && nitnemTs.includes(`title: '${b.title}'`)), 'Nitnem ids and titles match src/data/nitnem.ts');

ok(V.isDirectAudio('https://www.gurmatveechar.com/audios/Katha/x.mp3') && !V.isDirectAudio('https://play.sikhnet.com/album/japji-sahib-0') && !V.isDirectAudio('http://x.com/a.mp3'), 'direct audio: https audio files only; album pages are not');
ok(V.checkUrl('http://x.com/a.mp3', { scope: 'bani', kind: 'audio' }) !== '', 'a link must be https');
ok(V.checkUrl('https://gurugranthdarpan.net/{ang4}.html', { scope: 'ang', kind: 'text' }) === '', '{ang4} is allowed in a written row for Angs');
ok(V.checkUrl('https://x.com/{ang}.mp3', { scope: 'ang', kind: 'audio' }) !== '', '{ang} is refused in an audio row');

const rows = [
  { id: 'a', scope: 'bani', baniId: '2', title: 'A', speaker: 'S1', language: 'pa', kind: 'audio', url: 'https://x.org/a.mp3', source: 'Src', status: 'checked' },
  { id: 'b', scope: 'bani', baniId: '2', title: 'B', speaker: 'S1', language: 'pa', kind: 'audio', url: 'https://x.org/b.mp3', source: 'Src', status: 'hidden' },
  { id: 'c', scope: 'ang', angFrom: '14', angTo: '20', title: 'C', speaker: 'S2', language: 'hi', kind: 'audio', url: 'https://y.org/c.mp3', source: 'Gone', status: 'needs review' },
  { id: 'd', scope: 'ang', angFrom: '94', angTo: '94', title: 'D', speaker: 'S3', language: 'en', kind: 'audio', url: 'https://z.org/page', source: 'Page', status: 'needs review' },
];
const sources = [
  { id: 's1', name: 'Src', kind: 'audio', url: 'https://x.org', use: 'u', permission: 'asked', permissionDate: '2026-11-01', permissionNote: 'PRIVATE NOTE', hidden: 'no' },
  { id: 's2', name: 'Gone', kind: 'audio', url: 'https://y.org', permission: 'not asked', permissionNote: 'PRIVATE', hidden: 'yes' },
  { id: 's3', name: 'Page', kind: 'audio', url: 'https://z.org', permission: 'not asked', hidden: 'no' },
];
// A numbered recording's own title gives its Angs (owner's review, 24 Dec 2026: 'Ang 0026' was saved as 26 to 39).
ok(String(V.angsOfTitle('00034 Ang 0026 - Hau Satgur Sevi Apna')) === '26,26' && String(V.angsOfTitle('00035 Ang 0026 to Ang 0027 - Bahu Bhekh')) === '26,27', 'a numbered title gives its own Angs');
ok(!V.angsOfTitle('Asa Di Vaar Katha (Ang 462 to 475)') && !V.angsOfTitle('0046 Sri Guru Granth Sahib Katha') && !V.angsOfTitle('00001 Ang 1500 - X') && !V.angsOfTitle('00001 Ang 0030 to Ang 0026 - X'), 'any other title gives none');
ok(SEED.every((r) => { const a = V.angsOfTitle(r.title); return !a || (Number(r.angFrom) === a[0] && Number(r.angTo) === a[1]); }) && SEED.filter((r) => V.angsOfTitle(r.title)).length === 15, 'every numbered seed row is saved with the Angs its title names');
{ const p = V.publicView([{ id: 'w', scope: 'ang', angFrom: '26', angTo: '39', title: '00034 Ang 0026 - X', speaker: 'S', language: 'pa', kind: 'audio', url: 'https://x.org/w.mp3', source: 'Src', status: 'needs review' }], []).items[0];
  ok(p.angFrom === '26' && p.angTo === '26', 'a live row still saved with the folder range goes out with its own Ang'); }
const pv = V.publicView(rows, sources);
ok(pv.items.map((r) => r.id).join() === 'a,d', 'public view leaves out hidden rows and rows of a hidden source');
ok(pv.items[0].sourceUrl === 'https://x.org' && pv.items[0].checked === 'yes' && pv.items[1].checked === 'no', 'each item carries its source address and whether a granthi checked it');
ok(!JSON.stringify(pv).includes('PRIVATE') && pv.sources.every((s) => Object.keys(s).join() === 'id,name,kind,url'), 'sources go out with id, name, kind and address only (no permission notes)');
ok(pv.sources.map((s) => s.name).join() === 'Src,Page', 'hidden sources are not sent');
const cv = V.coverage(rows, sources);
ok(cv.missingBanis.length === 6 && !cv.missingBanis.includes('Japji Sahib'), 'coverage: banis without audio katha are listed (Japji has one)');
ok(cv.missingSections.includes('Sri Raag (Ang 14 to 93)') && !cv.missingSections.includes('Raag Majh (Ang 94 to 150)'), 'coverage: a hidden source does not count; an Ang inside a raag counts for it');
ok(cv.pageOnlySections.includes('Raag Majh (Ang 94 to 150)'), 'coverage: a range with audio only on a source page is listed apart');
ok(cv.needsReview === 2, 'coverage: counts the links still waiting for a granthi');

// ---------- the seed ----------
ok(Array.isArray(SEED) && SEED.length >= 30, 'the seed has starter rows');
ok(SEED.every((r) => r.status === 'needs review'), 'every seed row waits for a granthi ("needs review")');
ok(SOURCES.every((s) => /^https:\/\//.test(s.url) && s.hidden === 'no'), 'every source has an https official address');
ok(['SikhNet Play', 'Gurmat Veechar', 'Sri Guru Granth Darpan'].every((n) => SOURCES.some((s) => s.name === n)), 'the three named sources are listed');
// 20 Dec 2026: the owner reports his permission from Gurmat Veechar and Sri Guru Granth Darpan (saved pages); SikhNet Play's row is unchanged.
ok(['Gurmat Veechar', 'Sri Guru Granth Darpan'].every((n) => SOURCES.some((s) => s.name === n && s.permission === 'approved' && s.permissionDate === '2026-12-20' && s.permissionNote)), 'Gurmat Veechar and Darpan: permission approved, with its date and note');
ok(SOURCES.some((s) => s.name === 'SikhNet Play' && s.permission === 'not asked'), 'SikhNet Play: permission not asked yet');
ok(SEED.every((r) => SOURCES.some((s) => s.name === r.source)), 'every seed row names a listed source');
const hosts = { 'SikhNet Play': ['play.sikhnet.com'], 'Gurmat Veechar': ['www.gurmatveechar.com'], 'Sri Guru Granth Darpan': ['gurugranthdarpan.net'], 'SikhLive.com': ['sikhlive.com', 'www.sikhlive.com'] };
ok(SEED.every((r) => (hosts[r.source] || []).includes(new URL(r.url.replace(/\{ang4?\}/g, '1')).hostname)), 'every seed link is on its own source\'s address');
ok(V.NITNEM.every((b) => SEED.some((r) => r.scope === 'bani' && r.baniId === String(b.id) && r.kind === 'audio' && V.isDirectAudio(r.url))), 'audio first: every Nitnem bani has audio katha that plays in the app');
ok(SEED.some((r) => r.speaker === 'Giani Sant Singh Maskeen' && r.baniId === '2') && SEED.some((r) => r.speaker === 'Giani Sant Singh Maskeen' && r.baniId === '4'), 'Japji Sahib and Jaap Sahib katha by Giani Sant Singh Maskeen');
ok(SEED.some((r) => r.source === 'Sri Guru Granth Darpan' && r.kind === 'text' && r.scope === 'ang' && r.angFrom === '1' && r.angTo === '1430' && r.url.includes('{ang4}')), 'written vyakhya: one link to the Darpan page for every Ang');
ok(SEED.filter((r) => r.kind === 'text').every((r) => r.source === 'Sri Guru Granth Darpan'), 'written vyakhya comes from Darpan only');
ok(SEED.every((r) => Object.keys(r).join() === 'id,scope,baniId,angFrom,angTo,title,speaker,language,kind,url,source,status'), 'seed rows hold only the schema fields (no text, no meanings)');
ok(SEED.every((r) => r.title.length < 160 && !/[਀-੿]/.test(r.title)), 'seed titles are short labels, with no Gurbani text');
ok(!SEED.some((r) => /\b(kabit|tetees)\b/i.test(r.title) && r.baniId === '6'), 'Tav-Prasad Savaiye lists no other Savaiye');
ok(new Set(SEED.map((r) => r.id)).size === SEED.length && new Set(SEED.map((r) => r.url)).size === SEED.length, 'seed ids and links are unique');

// ---------- the server ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-vy-'));
const port = pickPort(4900, 90);
const base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})) }; };

(async () => {
  for (let i = 0; i < 400; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }
  let r = await j('GET', '/api/content');
  ok(r.j.config.feat_vyakhya === 'off', 'feat_vyakhya is off by default');
  ok(Array.isArray(r.j.vyakhya) && r.j.vyakhya.length === SEED.length && Array.isArray(r.j.sources), 'content carries the Vyakhya rows and sources');
  ok(r.j.sources.every((s) => !('permissionNote' in s) && !('permission' in s)), 'content: sources without permission notes');
  r = await j('GET', '/api/sources'); ok(r.s === 200 && r.j.every((s) => Object.keys(s).join() === 'id,name,kind,url'), 'GET /api/sources: public fields only');
  r = await j('GET', '/api/vyakhya'); ok(r.s === 200 && r.j.items.length === SEED.length && r.j.items.every((x) => x.speaker && x.source && x.sourceUrl), 'GET /api/vyakhya: every item names its speaker and source, with the source address');

  r = await j('POST', '/api/admin/login', { password: 'testpw' }); const t = r.j.token;
  r = await j('GET', '/api/admin/schema', null, t);
  ok(r.j.collections.vyakhya && r.j.collections.sources && r.j.collectionFeature.vyakhya === 'feat_vyakhya', 'dashboard: Vyakhya links and sources are managed collections');
  ok(!r.j.mvpOn.includes('feat_vyakhya') && r.j.configFields.some((f) => f.key === 'feat_vyakhya' && f.options.join() === 'on,off'), 'dashboard: the Vyakhya switch is listed and off by default');
  r = await j('GET', '/api/admin/sources'); ok(r.s === 401, 'the full sources list needs a sign-in');
  r = await j('GET', '/api/admin/sources', null, t); ok(r.s === 200 && r.j.some((s) => 'permission' in s), 'signed in: sources with their permission status');

  const good = { scope: 'bani', baniId: '2', title: 'T', speaker: 'Sp', language: 'pa', kind: 'audio', url: 'https://www.gurmatveechar.com/audios/x.mp3', source: 'Gurmat Veechar' };
  r = await j('POST', '/api/admin/vyakhya', good, t); const vid = r.j.id;
  ok(r.s === 201 && r.j.status === 'needs review', 'add a link: status starts at "needs review"');
  r = await j('POST', '/api/admin/vyakhya', { ...good, baniId: '' }, t); ok(r.s === 400 && r.j.field === 'baniId', 'a bani row needs its bani id');
  r = await j('POST', '/api/admin/vyakhya', { ...good, baniId: '99' }, t); ok(r.s === 400 && r.j.field === 'baniId', 'only Nitnem bani ids');
  r = await j('POST', '/api/admin/vyakhya', { ...good, scope: 'ang', baniId: '', angFrom: '20', angTo: '10' }, t); ok(r.s === 400 && r.j.field === 'angTo', 'To Ang must not be before From Ang');
  r = await j('POST', '/api/admin/vyakhya', { ...good, scope: 'ang', baniId: '', angFrom: '1431', angTo: '1431' }, t); ok(r.s === 400 && r.j.field === 'angFrom', 'Angs stop at 1430');
  r = await j('POST', '/api/admin/vyakhya', { ...good, url: 'http://x.com/a.mp3' }, t); ok(r.s === 400 && r.j.field === 'url', 'links must be https');
  r = await j('POST', '/api/admin/vyakhya', { ...good, speaker: '' }, t); ok(r.s === 400 && r.j.field === 'speaker', 'every row names its speaker');
  r = await j('POST', '/api/admin/vyakhya', { ...good, source: '' }, t); ok(r.s === 400 && r.j.field === 'source', 'every row names its source');
  r = await j('POST', '/api/admin/sources', { name: 'gurmat veechar', kind: 'audio', url: 'https://example.org' }, t); ok(r.s === 201, 'sources: a new one can be added');
  r = await j('POST', '/api/admin/sources', { name: 'Gurmat Veechar', kind: 'audio', url: 'https://example.org' }, t); ok(r.s === 400 && r.j.field === 'name', 'sources: each name once');
  r = await j('POST', '/api/admin/sources', { name: 'X', kind: 'audio', url: 'https://x.org', permissionDate: '9 Nov' }, t); ok(r.s === 400 && r.j.field === 'permissionDate', 'sources: the permission date is YYYY-MM-DD');

  r = await j('GET', '/api/admin/review', null, t); ok(r.j.feat_vyakhya === SEED.length + 1, 'dashboard warns how many links still need a granthi before switching on');
  r = await j('GET', '/api/admin/vyakhya/coverage', null, t);
  ok(r.s === 200 && r.j.missingBanis.length === 0 && Array.isArray(r.j.missingSections) && Array.isArray(r.j.pageOnlySections), 'dashboard: coverage of banis and Ang ranges');
  r = await j('GET', '/api/admin/vyakhya/coverage'); ok(r.s === 401, 'coverage needs a sign-in');

  // Hiding a source takes all its rows out of the app at once.
  r = await j('GET', '/api/admin/sources', null, t); const gv = r.j.find((s) => s.name === 'Gurmat Veechar');
  r = await j('PUT', '/api/admin/sources/' + gv.id, { ...gv, hidden: 'yes' }, t); ok(r.s === 200, 'hide a source');
  r = await j('GET', '/api/vyakhya'); ok(!r.j.items.some((x) => x.source === 'Gurmat Veechar') && !r.j.sources.some((s) => s.name === 'Gurmat Veechar'), 'a hidden source and its rows leave the app');
  r = await j('PUT', '/api/admin/vyakhya/' + vid, { ...good, status: 'hidden' }, t); ok(r.s === 200 && r.j.status === 'hidden', 'a row can be hidden');

  // Export and import include both collections, and import checks them.
  r = await j('GET', '/api/admin/export', null, t); const exp = r.j;
  ok(Array.isArray(exp.collections.vyakhya) && Array.isArray(exp.collections.sources) && exp.collections.sources.some((s) => 'permissionNote' in s), 'export includes Vyakhya links and sources (with permission notes)');
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { vyakhya: [{ ...good, scope: 'ang', baniId: '' }] } }, t);
  ok(r.s === 400 && /Vyakhya/.test(r.j.error), 'import refuses a bad Vyakhya row and changes nothing');
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { vyakhya: exp.collections.vyakhya, sources: exp.collections.sources } }, t);
  ok(r.s === 200 && r.j.counts.vyakhya === exp.collections.vyakhya.length, 'import takes an exported file back');

  // The dashboard page still parses and shows the coverage card.
  const html = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
  const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
  let parses = true; try { new Function(script); } catch (e) { parses = false; console.error(e.message); }
  ok(parses, 'admin.html script parses');
  ok(/renderCoverage/.test(script) && /Still without audio katha/.test(script) && /feat_vyakhya:/.test(script), 'admin.html shows what still lacks audio katha and describes the switch');

  srv.kill();
  if (fail) { console.error(logs); process.exit(1); }
  console.log('\nok  : all Vyakhya backend tests passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
