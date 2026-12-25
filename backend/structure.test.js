// The app's tree (feat_granths_regroup): the regroup, rename / move / copy / hide / undo, admin search finding every bani
// and recording, app and dashboard parity, and the routes. Run: npm run test:structure. Needs Node 22.18+ (imports the
// app's .ts). Starts the server on a temporary data folder; nothing touches backend/data/.
'use strict';
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { pathToFileURL } = require('url');
const S = require('./structure');
const A = require('./structureadmin');
const store = require('./structurestore');

const ROOT = path.join(__dirname, '..');
const app = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const json = (n) => JSON.parse(fs.readFileSync(path.join(__dirname, n), 'utf8'));
const banis = json('search-banis.json').banis.map((b) => ({ id: b.id, gurmukhi: b.gurmukhi, translit: b.en, hindi: b.hi }));
const headings = json('keertan-headings.json').headings.map((h) => ({ id: h.id, gurmukhi: h.gurmukhi, translit: h.en }));
const base = S.defaultTree(banis, headings);
const ids = (t, f) => S.childrenOf(t, f).map((n) => n.id);
const throws = (op, o = {}) => { try { S.apply(base, o, op); return ''; } catch (e) { return e.message; } };

(async () => {
  // ---------- the regroup ----------
  const t = S.resolve(base, {});
  ok(same(ids(t, 'granths'), ['x:sggs', 'x:dasam', 'bani:13', 'x:sidhgosht', 'x:vaar-b', 'x:vaar-s', 'x:nandlal', 'x:rehit']), 'Granths holds only the granths and writings, Guru Granth Sahib first');
  ok(!ids(t, 'granths').some((x) => ['f:banis', 'f:keertan'].includes(x)) && ['f:banis', 'f:keertan'].every((x) => ids(t, 'pothi').includes(x)), 'Banis and Amrit Keertan are folders inside Gutkas and Pothi Sahib');
  ok(banis.length === 104 && banis.every((b) => S.pathsOf(t, `bani:${b.id}`).some((p) => p.includes('f:banis'))), 'all 104 banis are in a Banis folder');
  ok(S.pathsOf(t, 'bani:13').length >= 2, 'an item in more than one folder reports every place');

  // ---------- the app's folders are the tree's folders (parity) ----------
  const sources = await app('src/sources/logic.ts');
  const list = banis.map((b) => ({ ID: b.id, gurmukhiUni: b.gurmukhi, transliterations: { english: b.translit } }));
  const folders = sources.buildFolders(list);
  ok(same(folders.map((f) => `b:${f.id}`), ids(t, 'f:banis')) && folders.every((f) => same(f.banis.map((b) => `bani:${b.id}`), ids(t, `b:${f.id}`))), 'the Banis screen folders and the tree folders hold the same banis in the same order');
  const S_ = (await app('src/sources/strings.ts')).S, G = (await app('src/gutkas/strings.ts')).S;
  ok(['en', 'pa', 'hi'].every((l) => Object.entries(S.BANI_FOLDER_NAMES).every(([k, v]) => v[l] === S_[l].folders[k])), 'bani folder names are the ones the screens use');
  ok(['en', 'pa', 'hi'].every((l) => S.NAMES.pothi[l] === G[l].title && S.NAMES['f:nitnem'][l] === G[l].sections.nitnem && S.NAMES['f:keertan'][l] === G[l].keertan), 'section names are the ones the screens use');
  ok(A.parity(base, t, banis.map((b) => b.id), { byNode: new Map(), loose: [] }).length === 0, 'no difference between the app tree and the dashboard tree');

  // ---------- change ----------
  let o = S.apply(base, {}, { op: 'rename', id: 'f:banis', names: { en: 'All Banis', pa: '<b>ਸਭ</b>' } }).overrides;
  ok(S.nameOf(S.resolve(base, o).nodes['f:banis'], 'en') === 'All Banis' && !S.resolve(base, o).nodes['f:banis'].renamed.pa.includes('<'), 'rename is an override; markup is stripped');
  o = S.apply(base, o, { op: 'rename', id: 'bani:2', names: { en: 'Japji' } }).overrides;
  ok(S.resolve(base, o).nodes['bani:2'].gurmukhi === banis[1].gurmukhi, "renaming never touches BaniDB's name");
  o = S.apply(base, o, { op: 'move', items: [{ id: 'bani:2', from: 'f:nitnem' }], to: 'granths' }).overrides;
  let r = S.resolve(base, o);
  ok(ids(r, 'granths').includes('bani:2') && !ids(r, 'f:nitnem').includes('bani:2') && r.nodes['bani:2'].baniId === 2, 'move keeps the id, so favourites and links still work');
  o = S.apply(base, o, { op: 'copy', items: [{ id: 'f:keertan' }], to: 'granths' }).overrides;
  ok(S.pathsOf(S.resolve(base, o), 'f:keertan').length === 2, 'copy is a second place for the same item');
  o = S.apply(base, o, { op: 'remove', items: [{ id: 'f:keertan', from: 'granths' }] }).overrides;
  ok(!ids(S.resolve(base, o), 'granths').includes('f:keertan'), 'a copy can be taken away');
  ok(/only here/.test(throws({ op: 'remove', items: [{ id: 'x:nandlal', from: 'granths' }] })), 'the last copy cannot be removed');
  ok(/itself/.test(throws({ op: 'move', items: [{ id: 'f:banis', from: 'pothi' }], to: 'b:dasam' })), 'a folder cannot go inside itself');
  ok(throws({ op: 'move', items: [{ id: 'granths' }], to: 'pothi' }) && throws({ op: 'copy', items: [{ id: 'bani:999' }], to: 'pothi' }) && throws({ op: 'copy', items: [{ id: 'bani:2' }], to: 'bani:4' }) && throws({ op: 'nonsense' }), 'bad changes are refused');
  o = S.apply(base, o, { op: 'addFolder', parent: 'granths', names: { en: 'Morning' } }).overrides;
  o = S.apply(base, o, { op: 'move', items: ['bani:4', 'bani:6'].map((id) => ({ id, from: 'f:nitnem' })), to: 'u:1' }).overrides;
  ok(same(ids(S.resolve(base, o), 'u:1'), ['bani:4', 'bani:6']) && ids(S.resolve(base, o), 'granths').includes('u:1'), 'an added folder takes many items at once');
  ok(/contents/.test(throws({ op: 'deleteFolder', id: 'u:1' }, o)), 'only an empty added folder can be deleted');
  o = S.apply(base, o, { op: 'reorder', folder: 'u:1', id: 'bani:6', dir: -1 }).overrides;
  ok(same(ids(S.resolve(base, o), 'u:1'), ['bani:6', 'bani:4']), 'reorder');
  o = S.apply(base, o, { op: 'hide', ids: ['bani:6'], hidden: true }).overrides;
  ok(same(ids(S.resolve(base, o), 'u:1'), ['bani:4']), 'hidden items are not listed');
  ok(same(S.resolve(base, { names: { nope: { en: 'x' } }, children: { granths: { add: ['gone:1', 'bani:9999'] } } }).nodes.granths.children, base.nodes.granths.children), 'unknown ids in the file are skipped');

  // ---------- store: history, undo, restore ----------
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tree-'));
  let bumps = 0;
  const st = store.create(dir, { base: () => base, onChange: () => bumps++ });
  st.change({ op: 'rename', id: 'granths', names: { en: 'One' } });
  st.change({ op: 'rename', id: 'granths', names: { en: 'Two' } });
  st.change({ op: 'undo' });
  ok(st.data().names.granths.en === 'One', 'undo takes back the last change');
  st.change({ op: 'undo' });
  ok(!st.data().names.granths && bumps === 4, 'undo again goes one further back, and the app is told each time');
  st.change({ op: 'restore', id: st.history().at(-2).id });
  ok(st.data().names.granths.en === 'One' && st.history()[0].what.startsWith('Restored'), 'restore goes back to before a chosen change');
  fs.writeFileSync(path.join(dir, 'structure.json'), '{broken');
  let refused = ''; try { st.change({ op: 'undo' }); } catch (e) { refused = e.message; }
  ok(/left as it is/.test(refused) && fs.readFileSync(path.join(dir, 'structure.json'), 'utf8') === '{broken', 'an unreadable file is never overwritten');
  fs.rmSync(dir, { recursive: true, force: true });

  // ---------- search: everything, with every recording ----------
  const tracks = [{ id: 'aaaaaaaaaaaa', title: 'Japji Sahib', artist: 'Bhai A' }];
  const recs = A.recordings({
    baniIds: banis.map((b) => b.id), forBani: (id) => (id === 2 ? tracks : []),
    paathRows: () => [{ id: 'p1', baniId: '2', title: 'Japji page', artist: 'Pathi B', permission: 'pending' }],
    owned: () => [{ id: 'own-1', baniId: 4, title: 'Jaap recording', artist: 'Pathi C', approved: false }],
    sehaj: [{ no: 1, file: 'Ang 1.mp3' }], pathTracks: () => [{ id: 'bbbbbbbbbbbb', title: 'Ardas by Pathi D', artist: 'Pathi D', shown: true }],
  });
  ok(recs.byNode.get('bani:2').length === 2 && recs.byNode.get('bani:4').length === 1 && recs.byNode.get('x:sggs').length === 1 && recs.loose.length === 1, 'every kind of recording is linked, pending ones too');
  const find = (q, tree = t) => A.search(tree, recs, q);
  ok(banis.every((b) => find(b.gurmukhi).results.some((x) => x.id === `bani:${b.id}`)), 'every bani is found by its Gurmukhi name');
  ok(banis.every((b) => find(b.translit).results.some((x) => x.id === `bani:${b.id}`)), 'every bani is found by its English letters');
  ok(banis.every((b) => find(b.hindi).results.some((x) => x.id === `bani:${b.id}`)), 'every bani is found by its Hindi name');
  const japji = find('Japji').results.find((x) => x.id === 'bani:2');
  ok(japji && japji.recordings.length === 2 && japji.paths.length >= 2, 'Japji shows its recordings, the pathi one too, and every folder it is in');
  ok(find('Pathi B').results.some((x) => x.id === 'bani:2') && find('Pathi D').loose.length === 1, 'a pathi is found by name, tied to a bani or not');
  ok(find('ਜਸ').results.some((x) => x.id === 'bani:2') && find('js').results.some((x) => x.id === 'bani:2'), 'first letters find a bani');
  ok(['Granths', 'Amrit Keertan', 'Rehitnamas', 'Vaaran', 'Banis'].every((q) => find(q).total > 0), 'folders and headings are found');
  ok(headings.every((h) => find(h.gurmukhi).results.some((x) => x.id === `k:${h.id}`)), 'every Amrit Keertan heading is found');
  const before = Date.now(); for (let i = 0; i < 20; i++) find('sukhmani');
  const each = (Date.now() - before) / 20;
  ok(each < 500, `a search takes ${each.toFixed(0)} ms`);

  // ---------- routes ----------
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'tree-srv-'));
  const port = pickPort(4700, 800), B = `http://127.0.0.1:${port}`;
  fs.writeFileSync(path.join(data, 'config.json'), JSON.stringify({ feat_granths_regroup: 'off' }));
  const pass = 'test-' + Math.random().toString(36).slice(2);
  const srv = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT: String(port), DATA_DIR: data, ADMIN_PASSWORD: pass, HUKAMNAMA_SCHEDULER: 'off' }, stdio: 'ignore' });
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(`${B}/api/version`); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const token = (await (await fetch(`${B}/api/admin/login`, { method: 'POST', body: JSON.stringify({ password: pass }) })).json()).token;
    const auth = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    const get = (u) => fetch(B + u, { headers: auth });
    const post = (b) => fetch(`${B}/api/admin/structure`, { method: 'POST', headers: auth, body: JSON.stringify(b) });
    ok((await fetch(`${B}/api/admin/structure`)).status === 401, 'the tree needs sign-in');
    ok((await get('/api/admin/structure')).status === 404, 'off: there is no tree in the dashboard');
    ok((await (await fetch(`${B}/api/content`)).json()).structure === undefined, 'off: the app gets no changes');
    await fetch(`${B}/api/admin/config`, { method: 'PUT', headers: auth, body: JSON.stringify({ feat_granths_regroup: 'on', feat_admin_search: 'on' }) });
    const view = await (await get('/api/admin/structure')).json();
    ok(view.nodes['bani:2']?.title === 'Japji Sahib' && view.roots.length === 3, 'on: the dashboard gets the tree');
    const v1 = (await (await fetch(`${B}/api/version`)).json()).version;
    ok((await post({ op: 'move', items: [{ id: 'bani:2', from: 'f:nitnem' }], to: 'granths' })).status === 200, 'a move is saved');
    const content = await (await fetch(`${B}/api/content`)).json();
    ok(content.version > v1 && content.structure.children.granths.add.includes('bani:2'), 'the app gets it after a refresh');
    ok((await post({ op: 'move', items: [{ id: 'bani:2', from: 'f:nitnem' }], to: 'nowhere' })).status === 400, 'a bad change is refused with a reason');
    ok((await (await get('/api/admin/structure/search?q=Japji')).json()).results.some((x) => x.id === 'bani:2'), 'search route');
    const global = await (await get('/api/admin/search?q=Japji')).json();
    ok(global.groups.find((g) => g.id === 'tree')?.count > 0, 'Admin search lists the app folders and banis too');
    const par = await (await get('/api/admin/structure/parity')).json();
    ok(par.differences.every((d) => /^(Hidden|Folder with nothing)/.test(d.problem)), 'parity page: no missing item');
    await post({ op: 'undo' });
    ok(!(await (await fetch(`${B}/api/content`)).json()).structure.children.granths, 'undo reaches the app');
  } finally { srv.kill(); setTimeout(() => fs.rmSync(data, { recursive: true, force: true }), 500); }
  setTimeout(() => process.exit(fail ? 1 : 0), 800);
})().catch((e) => { console.error(e); process.exit(1); });
