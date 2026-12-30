// More sections in the App structure editor (feat_admin_tree_more): every entry of the Dasam Bani page, the Vaaran,
// the Bhai Nand Lal Ji and Rehitnama writer groups, the Rehat Maryada texts, Sakhis, Gurus and Learn is in the tree;
// the tree's lists are the app's own lists (parity); rename, hide, reorder and undo work and reach the app; the locks
// hold; nothing moves in or out; Amrit Keertan shabads stay read-only; the switch is off by default.
// Needs Node 22.18+ (imports the app's .ts). Starts the server on a temporary data folder; nothing touches backend/data/.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');
const S = require('./structure');
const M = require('./structuremore');
const store = require('./structurestore');
const { pickPort } = require('./testport');

const ROOT = path.join(__dirname, '..');
const app = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const json = (n) => JSON.parse(fs.readFileSync(path.join(__dirname, n), 'utf8'));
let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('ok  :', name); };
const refused = (fn, re) => { let m = ''; try { fn(); } catch (e) { m = e.message; } assert.ok(re.test(m), `expected a refusal like ${re}, got "${m}"`); };

const sakhis = require('../src/data/seed/sakhis.json');
const gurus = require('../src/data/seed/gurus.json');
const inputs = { sakhis, gurus };
const banis = json('search-banis.json').banis.map((b) => ({ id: b.id, gurmukhi: b.gurmukhi, translit: b.en, hindi: b.hi }));
const headings = json('keertan-headings.json').headings.map((h) => ({ id: h.id, gurmukhi: h.gurmukhi, translit: h.en }));
const regroup = S.defaultTree(banis, headings);
const base = M.extend(regroup, inputs);
const kids = (t, f) => S.childrenOf(t, f).map((x) => x.id);

(async () => {
  const src = await app('src/sources/logic.ts');
  const { S: STR } = await app('src/sources/strings.ts');
  const learn = await app('src/learn/logic.ts');

  // ---------- parity: the tree's lists are the app's lists ----------
  await test("the Dasam Bani starts, Vaaran and writer groups are the app's own (src/sources/logic.ts)", () => {
    assert.deepEqual(M.DASAM_STARTS, src.DASAM_STARTS);
    assert.deepEqual(M.VAARAN, { B: { first: src.PAGES.B.first, last: src.PAGES.B.last }, S: { first: src.PAGES.S.first, last: src.PAGES.S.last } });
    for (const k of ['N', 'R']) assert.deepEqual(M.RUNS[k], src.SHABAD_RUNS[k].map((r) => [r.from, r.writer]));
  });
  await test("the labels are the screens' words in English, Punjabi and Hindi (src/sources/strings.ts)", () => {
    for (const l of ['en', 'pa', 'hi']) {
      assert.equal(M.MARYADAS[l], STR[l].maryadas);
      for (const k of [1, 7, 40]) assert.equal(S.nameOf(base.nodes[M.ID.vaar('B', k)], l), STR[l].vaarN(k));
      // Bhai Gurdas Singh Ji's is one Vaar: its 28 pages are its pauris, and the screen calls them so.
      for (const k of [1, 28]) assert.equal(S.nameOf(base.nodes[M.ID.vaar('S', k)], l), STR[l].pauriN(k));
    }
    assert.ok(!base.nodes[M.ID.vaar('B', 0)], 'the Vaaran begin with Vaar 1, as in the app');
  });
  await test("the Learn games and tiles are the app's own (src/learn/logic.ts, src/learn/pages/index.tsx)", () => {
    assert.deepEqual(M.GAMES, learn.GAMES.map((g) => [g.id, g.title]));
    const screen = read('src/learn/pages/index.tsx');
    for (const k of ['letters', 'course', 'progress']) assert.ok(screen.includes(`ct('${M.LEARN_TILES[k]}')`), M.LEARN_TILES[k]);
    assert.equal(M.LEVEL_COUNT, learn.LEVELS.length, 'the levels entry counts the levels');
    assert.equal(M.moreNodes(inputs)['r:le-levels'].detail, `Levels 1 to ${learn.LEVELS.length}`);
  });

  const t = S.resolve(base, {});
  await test('every entry of every screen is in the tree, in the screen order, under its own section', () => {
    assert.deepEqual(t.roots, ['granths', 'pothi', 'audio', 'more']);
    assert.deepEqual(kids(t, 'more'), ['s:dasam', 's:vaar-b', 's:vaar-s', 's:nandlal', 's:rehit', 's:sakhis', 's:gurus', 's:learn']);
    assert.deepEqual(kids(t, 's:dasam'), src.DASAM_STARTS.map((s) => `p:d-${s.key}`));
    assert.equal(kids(t, 's:vaar-b').length, 40); assert.equal(kids(t, 's:vaar-s').length, 28);
    assert.deepEqual(kids(t, 's:rehit'), [...src.SHABAD_RUNS.R.map((r) => `p:r-${r.from}`), 'p:r-maryadas']);
    assert.deepEqual(kids(t, 's:sakhis'), sakhis.map((x) => `r:sk-${x.id}`));
    assert.deepEqual(kids(t, 's:gurus'), gurus.map((x) => `r:gu-${x.id}`));
    assert.deepEqual(kids(t, 's:learn-games'), [...learn.GAMES.map((g) => `r:le-g-${g.id}`), 'r:le-progress']);
    for (const id of Object.keys(base.nodes)) assert.ok(S.pathsOf(t, id).length, `${id} is reachable`);
    assert.deepEqual(M.parity(t, inputs, {}), [], 'no difference');
    assert.deepEqual(M.arrange(t, 's:sakhis', sakhis, (x) => M.ID.sakhi(x.id)), sakhis, 'with no changes the app list is unchanged');
    assert.deepEqual(M.arrange(null, 's:sakhis', sakhis, (x) => M.ID.sakhi(x.id)), sakhis, 'switched off the app list is unchanged');
  });
  await test('the regroup tree is untouched: its own parity, ids and the app tree', () => {
    for (const [id, nd] of Object.entries(regroup.nodes)) assert.deepEqual(base.nodes[id], nd);
    assert.deepEqual(S.resolve(regroup, {}).roots, ['granths', 'pothi', 'audio']);
  });
  await test('a row id that does not fit the tree gets a fixed short id; a clash would be reported', () => {
    const odd = [{ id: 'Mixed_Case_ID', title: 'A' }, { id: 'x'.repeat(40), title: 'B' }];
    const ids = odd.map((r) => M.ID.sakhi(r.id));
    assert.ok(ids.every((id) => /^r:sk-h[0-9a-f]{8}$/.test(id)) && ids[0] !== ids[1]);
    assert.equal(M.ID.sakhi('Mixed_Case_ID'), ids[0], 'the same on every call (the phone builds it too)');
    assert.ok(Object.keys(S.clean({ hidden: ids }).hidden).length === 2, 'the stored file keeps them');
    assert.notEqual(M.rowKey('h0000abcd'), 'h0000abcd', 'an id shaped like a hash is hashed too');
  });

  // ---------- changes ----------
  const go = (o, op) => M.apply(base, o, op).overrides;
  await test('rename, hide and reorder reach the screens; BaniDB text is never part of it', () => {
    let o = go({}, { op: 'rename', id: 'p:b-3', names: { en: 'Third Vaar', pa: 'ਤੀਜੀ ਵਾਰ' } });
    o = go(o, { op: 'hide', ids: ['r:sk-s2', 'r:gu-g3'], hidden: true });
    o = go(o, { op: 'reorder', folder: 's:dasam', id: 'p:d-zafarnama', dir: -1 });
    o = go(o, { op: 'rename', id: 'p:r-31040', names: { en: 'Daya Singh Ji' } });
    const r = S.resolve(base, o);
    assert.equal(M.renamedAs(r, 'p:b-3', 'pa'), 'ਤੀਜੀ ਵਾਰ'); assert.equal(M.renamedAs(r, 'p:b-3', 'hi'), 'Third Vaar', 'no Hindi given: the English');
    assert.equal(M.renamedAs(r, 'p:b-4', 'en'), undefined, 'others keep the screen words');
    assert.ok(!M.arrange(r, 's:sakhis', sakhis, (x) => M.ID.sakhi(x.id)).some((x) => x.id === 's2'));
    const shownGurus = M.arrange(r, 's:gurus', gurus, (x) => M.ID.guru(x.id));
    assert.equal(shownGurus.length, 9); assert.equal(gurus.indexOf(shownGurus[2]), 3, 'Guru 4 keeps his number');
    assert.deepEqual(M.arrange(r, 's:dasam', src.DASAM_STARTS, (s) => M.ID.dasam(s.key)).map((s) => s.key), [...src.DASAM_STARTS.map((s) => s.key).filter((k) => !['charitropakhyan', 'zafarnama', 'hikayatan'].includes(k)), 'zafarnama', 'charitropakhyan', 'hikayatan'], 'moved up by one, the rest as they were');
    assert.equal(M.renamedAs(r, 'p:r-31040'), 'Daya Singh Ji');
    // The phone builds the same tree from its content and gets the same answer.
    const phone = S.resolve(M.moreTree(inputs), o);
    assert.deepEqual(kids(phone, 's:gurus'), kids(r, 's:gurus')); assert.deepEqual(kids(phone, 's:dasam'), kids(r, 's:dasam'));
    assert.ok(M.isHidden(phone, 'r:sk-s2') && !M.isHidden(phone, 'r:sk-s1'));
  });
  await test('the locks hold and each says why', () => {
    refused(() => go({}, { op: 'rename', id: 'r:sk-s1', names: { en: 'x' } }), /Sakhis list/);
    refused(() => go({}, { op: 'rename', id: 'r:gu-g1', names: { en: 'x' } }), /Gurus list/);
    refused(() => go({}, { op: 'reorder', folder: 's:gurus', id: 'r:gu-g2', dir: -1 }), /Gurus stay in their order/);
    refused(() => go({}, { op: 'hide', ids: ['r:le-letters'], hidden: true }), /first lesson/);
    for (const op of [{ op: 'rename', id: 'r:le-levels', names: { en: 'x' } }, { op: 'hide', ids: ['r:le-levels'], hidden: true }, { op: 'reorder', folder: 's:learn', id: 'r:le-levels', dir: 1 }]) refused(() => go({}, op), /levels open/);
    refused(() => go({}, { op: 'reorder', folder: 's:learn', id: 's:learn-start', dir: 1 }), /whole screen/);
    refused(() => go({}, { op: 'reorder', folder: 's:rehit', id: 'p:r-maryadas', dir: -1 }), /below the writers/);
    refused(() => go({}, { op: 'reorder', folder: 's:rehit', id: 'p:r-43000', dir: 1 }), /below the writers/);
    refused(() => go({}, { op: 'hide', ids: ['s:sakhis'], hidden: true }), /App settings/);
    refused(() => go({}, { op: 'rename', id: 'more', names: { en: 'x' } }), /no such folder/);
    refused(() => go({}, { op: 'hide', ids: ['more'], hidden: true }), /./);
  });
  await test('nothing moves into, out of or within More sections; added folders stay outside', () => {
    refused(() => go({}, { op: 'move', items: [{ id: 'p:b-1', from: 's:vaar-b' }], to: 'granths' }), /own screen/);
    refused(() => go({}, { op: 'copy', items: [{ id: 'p:b-1' }], to: 's:vaar-s' }), /own screen/);
    refused(() => go({}, { op: 'move', items: [{ id: 'bani:2', from: 'f:nitnem' }], to: 's:dasam' }), /own screen/);
    refused(() => go({}, { op: 'remove', items: [{ id: 'r:sk-s1', from: 's:sakhis' }] }), /own screen/);
    refused(() => go({}, { op: 'addFolder', parent: 's:learn', names: { en: 'Mine' } }), /cannot be added/);
    const o = go({}, { op: 'move', items: [{ id: 'bani:2', from: 'f:nitnem' }], to: 'granths' });
    assert.ok(kids(S.resolve(base, o), 'granths').includes('bani:2'), 'the rest of the tree works as before');
  });
  await test('undo, history and restore are the tree store, for More sections too', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tree-more-'));
    try {
      const st = store.create(dir, { base: () => base, apply: M.apply });
      st.change({ op: 'hide', ids: ['r:sk-s1'], hidden: true });
      st.change({ op: 'rename', id: 'p:s-2', names: { en: 'Two' } });
      st.change({ op: 'undo' });
      assert.ok(!st.data().names['p:s-2'] && st.data().hidden.includes('r:sk-s1'));
      refused(() => st.change({ op: 'rename', id: 'r:gu-g1', names: { en: 'x' } }), /Gurus list/);
      assert.equal(st.history().length, 3, 'a refused change leaves no history');
      st.change({ op: 'restore', id: st.history().at(-1).id });
      assert.deepEqual(st.data().hidden, []);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });
  await test('parity lists a change for an entry that is gone, a screen switched off, and a missing entry', () => {
    const o = go({}, { op: 'hide', ids: ['r:sk-s18'], hidden: true });
    const fewer = { sakhis: sakhis.filter((x) => x.id !== 's18'), gurus };
    const now = S.resolve(M.extend(regroup, fewer), o);
    const d = M.parity(now, fewer, o, { gurus: true });
    assert.ok(d.some((x) => x.id === 'r:sk-s18' && /no longer has/.test(x.problem)));
    assert.ok(d.some((x) => x.id === 's:gurus' && /switched off/.test(x.problem)));
    const short = S.resolve(regroup, {});
    assert.ok(M.parity(short, inputs, {}).some((x) => x.id === 'more'), 'a tree without More sections is reported');
    const bare = JSON.parse(JSON.stringify(t)); bare.nodes['s:vaar-b'].children = bare.nodes['s:vaar-b'].children.filter((x) => x !== 'p:b-7'); delete bare.nodes['p:b-7'];
    assert.ok(M.parity(bare, inputs, {}).some((x) => x.id === 'p:b-7' && /not in the tree/.test(x.problem)));
  });
  await test('Amrit Keertan: shabads read-only from BaniDB, headings compared with BaniDB', async () => {
    const calls = [];
    const fake = (body, ok = true) => async (u) => { calls.push(u); return { ok, status: ok ? 200 : 503, json: async () => body }; };
    const list = await M.keertanShabads(1, fake({ index: [{ ShabadID: 816, GurmukhiUni: ' ਡੰਡਉਤਿ ਬੰਦਨ ', PageNo: 65 }, { ShabadID: 'x' }] }));
    assert.deepEqual(list, [{ shabadId: 816, gurmukhi: 'ਡੰਡਉਤਿ ਬੰਦਨ', page: 65 }]);
    assert.equal(calls[0], 'https://api.banidb.com/v2/amritkeertan/index/1');
    await assert.rejects(M.keertanShabads(0, fake({})), /heading/);
    await assert.rejects(M.keertanShabads(1, fake({}, false)), /503/);
    const h = await M.liveHeadingIds(fake({ headers: [...headings.map((x) => ({ HeaderID: x.id })), { HeaderID: 9001 }] }));
    const d = M.headingParity(t, h.liveHeadings);
    assert.deepEqual(d.map((x) => x.id), ['k:9001']);
    assert.ok((await M.liveHeadingIds(fake({}, false))).headingError.includes('503'));
    assert.ok(!Object.values(base.nodes).some((x) => x.more && x.kind === 'keertan'), 'no shabad text is kept in the tree');
  });
  await test('the switch is registered, off by default, and documented', () => {
    assert.match(read('src/content.tsx'), /feat_admin_tree_more: 'off'/);
    assert.match(read('docs/FEATURE-SWITCHES.md'), /`feat_admin_tree_more` \| off/);
    assert.ok(fs.existsSync(path.join(ROOT, 'docs/ADMIN-TREE.md')));
    for (const f of ['app/granths/source.tsx', 'app/sakhis.tsx', 'app/gurus.tsx', 'src/learn/pages/index.tsx']) assert.ok(read(f).includes("from '@/structure/more'"), `${f} follows the tree`);
  });

  // ---------- the server ----------
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'tree-more-srv-'));
  const port = pickPort(7300, 600), B = `http://127.0.0.1:${port}`;
  const pass = 'test-' + Math.random().toString(36).slice(2);
  const srv = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT: String(port), DATA_DIR: data, ADMIN_PASSWORD: pass, HUKAMNAMA_SCHEDULER: 'off' }, stdio: 'ignore' });
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(`${B}/api/version`); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const token = (await (await fetch(`${B}/api/admin/login`, { method: 'POST', body: JSON.stringify({ password: pass }) })).json()).token;
    const auth = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    const j = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: auth, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
    await test('the server: off by default, nothing changes', async () => {
      const schema = (await j('GET', '/api/admin/schema')).j;
      assert.ok(schema.configFields.some((f) => f.key === 'feat_admin_tree_more' && f.options.join() === 'on,off') && !schema.mvpOn.includes('feat_admin_tree_more'));
      const cfg = (await j('GET', '/api/admin/config')).j;
      assert.equal(cfg.feat_admin_tree_more, 'off'); assert.equal(cfg.feat_granths_regroup, 'on');
      const view = (await j('GET', '/api/admin/structure')).j;
      assert.equal(view.roots.length, 3); assert.equal(view.more, false); assert.ok(!view.nodes['s:dasam']);
      assert.equal((await j('POST', '/api/admin/structure', { op: 'rename', id: 'p:b-1', names: { en: 'x' } })).s, 400, 'no such item while off');
      assert.equal((await j('GET', '/api/admin/structure/keertan?h=1')).s, 404);
      assert.equal((await fetch(`${B}/api/admin/structure/keertan?h=1`)).status, 401, 'needs the sign-in');
      const page = await (await fetch(`${B}/admin`)).text();
      assert.ok(page.includes('function stKeertan') && page.includes('function stLockNote'), 'the dashboard has the editor code');
    });
    await test('the server: on, the tree, the changes and the parity check', async () => {
      const cfg = (await j('GET', '/api/admin/config')).j;
      assert.equal((await j('PUT', '/api/admin/config', { ...cfg, feat_admin_tree_more: 'on' })).s, 200);
      const view = (await j('GET', '/api/admin/structure')).j;
      assert.equal(view.more, true); assert.deepEqual(view.roots, ['granths', 'pothi', 'audio', 'more']);
      assert.equal(view.nodes['p:b-1'].title, 'Vaar 1'); assert.ok(view.nodes['r:gu-g1'].lock.includes('reorder'));
      assert.equal(view.nodes['s:sakhis'].children.length, (await (await fetch(`${B}/api/content`)).json()).sakhis.length, 'the same Sakhis the app gets');
      let r = await j('POST', '/api/admin/structure', { op: 'rename', id: 'p:b-1', names: { en: 'First Vaar' } });
      assert.equal(r.s, 200, JSON.stringify(r.j)); assert.match(r.j.what, /First Vaar/);
      r = await j('POST', '/api/admin/structure', { op: 'hide', ids: ['r:gu-g10'], hidden: true });
      assert.equal(r.s, 200);
      r = await j('POST', '/api/admin/structure', { op: 'reorder', folder: 's:gurus', id: 'r:gu-g2', dir: -1 });
      assert.equal(r.s, 400); assert.match(r.j.error, /Gurus stay/);
      const content = await (await fetch(`${B}/api/content`)).json();
      const phone = S.resolve(M.moreTree({ sakhis: content.sakhis, gurus: content.gurus }), content.structure);
      assert.equal(M.renamedAs(phone, 'p:b-1'), 'First Vaar', 'the app gets the name');
      assert.ok(!M.arrange(phone, 's:gurus', content.gurus, (g) => M.ID.guru(g.id)).some((g) => g.id === 'g10'), 'the app leaves the Guru out');
      const found = (await j('GET', '/api/admin/structure/search?q=First%20Vaar')).j;
      assert.ok(found.results.some((x) => x.id === 'p:b-1'), 'the tree search finds More sections');
      const par = (await j('GET', '/api/admin/structure/parity')).j;
      assert.ok(par.more && par.differences.every((d) => /^(Hidden|Folder with nothing)/.test(d.problem)), JSON.stringify(par.differences.filter((d) => !/^(Hidden|Folder)/.test(d.problem))));
      assert.ok(par.differences.some((d) => d.id === 'r:gu-g10'), 'the hidden Guru is listed');
      await j('POST', '/api/admin/structure', { op: 'undo' });
      await j('POST', '/api/admin/structure', { op: 'undo' });
      const after = await (await fetch(`${B}/api/content`)).json();
      assert.ok(!after.structure.names['p:b-1'] && !after.structure.hidden.includes('r:gu-g10'), 'undo reaches the app');
      assert.equal((await j('GET', '/api/admin/structure/keertan?h=99999')).s, 400, 'only a heading of the tree');
    });
  } finally { srv.kill(); setTimeout(() => fs.rmSync(data, { recursive: true, force: true, maxRetries: 3 }), 500); }
  console.log(`more sections: ${passed} checks passed`);
  setTimeout(() => process.exit(0), 800);
})().catch((e) => { console.error('FAIL:', e); process.exit(1); });
