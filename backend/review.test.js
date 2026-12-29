// node backend/review.test.js: the switches of the sections waiting for review (backend/review.js), the dashboard
// fields for them, and the seed script that adds their starter rows (backend/scripts/seed-review.js).
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const R = require('./review');
const { mergeReview, LISTS } = require('./scripts/seed-review');

let n = 0;
const ok = (fn, name) => { fn(); n++; console.log('ok  :', name); };
const seed = (c) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'seed', c + '.json'), 'utf8'));
const PUBLIC = {}, PREVIEW = { REVIEW_BUILD: '1' };

ok(() => {
  assert.deepEqual(R.KEYS, ['feat_sakhis_more', 'feat_historic_gurdwaras', 'feat_personalities', 'feat_sikh_terms', 'feat_about_sikhism', 'feat_guru_facts', 'feat_pictures', 'feat_questions', 'feat_journeys', 'feat_topics', 'feat_sangrand', 'feat_gatka_turban']);
  assert.deepEqual(R.VALUES, ['review', 'on', 'off']);
}, 'seven switches, one per new section; review, on or off');

ok(() => {
  assert.equal(R.visible('review', PUBLIC), false);
  assert.equal(R.visible('review', PREVIEW), true);
  assert.equal(R.visible('on', PUBLIC), true);
  assert.equal(R.visible('off', PREVIEW), false);
  assert.equal(R.visible(undefined, PREVIEW), false);
}, 'review: seen only by the preview build (REVIEW_BUILD=1), never by public users');

ok(() => {
  const c = { feat_sikh_terms: 'review', feat_personalities: 'on', feat_sakhis: 'on' };
  const noAudio = { sangrand_audio_url: '', sangrand_audio_title: '' };
  assert.deepEqual(R.publicConfig(c, PUBLIC), { feat_sikh_terms: 'off', feat_personalities: 'on', feat_sakhis: 'on', ...noAudio });
  assert.deepEqual(R.publicConfig(c, PREVIEW), { ...c, ...noAudio }, 'the preview app gets "review" and shows the review note');
}, 'the public app gets a review switch as off');

ok(() => {
  for (const c of ['historic_gurdwaras', 'personalities', 'sikh_terms', 'about_sikhism', 'guru_facts', 'pictures', 'questions', 'journeys', 'topics']) {
    const flag = R.FLAGS.find((f) => f.collection === c).key;
    const rows = seed(c);
    assert.deepEqual(R.gateRows(c, rows, { [flag]: 'review' }, PUBLIC), [], `${c}: public, in review: nothing sent`);
    assert.equal(R.gateRows(c, rows, { [flag]: 'review' }, PREVIEW).length, rows.length, `${c}: preview`);
    assert.equal(R.gateRows(c, rows, { [flag]: 'on' }, PUBLIC).length, 0, `${c}: switched on, but no item approved yet: nothing for the public (owner v5, rule 7)`);
    assert.equal(R.gateRows(c, rows.map((r) => ({ ...r, review: 'checked' })), { [flag]: 'on' }, PUBLIC).length, rows.length, `${c}: approved items, switch on`);
    assert.ok(rows.length && rows.every((r) => r.review === 'needs review' && (r.sources || (c === 'pictures' && r.page && r.licence))), `${c}: every starter row needs review and records its sources`);
  }
}, 'the new lists reach the app only when their switch shows them');

ok(() => {
  const rows = seed('sakhis');
  const pub = R.gateRows('sakhis', rows, { feat_sakhis_more: 'review' }, PUBLIC);
  assert.equal(pub.length, 10, 'the ten approved English stories');
  assert.ok(pub.every((r) => !('bodyPa' in r) && !('bodyHi' in r) && !('titlePa' in r)), 'no Punjabi or Hindi yet');
  assert.equal(R.gateRows('sakhis', rows, { feat_sakhis_more: 'review' }, PREVIEW).length, 57);
  assert.ok(R.gateRows('sakhis', rows, { feat_sakhis_more: 'on' }, PUBLIC).every((r) => r.bodyPa && r.bodyHi));
  assert.equal(R.gateRows('gurus', [{ id: 'g' }], {}, PUBLIC).length, 1, 'other lists unchanged');
}, 'sakhis: new stories and the Punjabi and Hindi text wait for feat_sakhis_more');

ok(() => {
  const src = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
  assert.match(src, /review\.FLAGS\.map\(\(f\) => \(\{ key: f\.key[^]*options: review\.VALUES, default: 'review'/);
  assert.match(src, /return review\.gateRows\(c, load\(c\), loadConfig\(\)\);/);
  assert.match(src, /config: review\.publicConfig\(/);
  for (const c of ['historic_gurdwaras', 'personalities', 'sikh_terms', 'about_sikhism', 'guru_facts', 'pictures', 'questions', 'journeys', 'topics']) assert.match(src, new RegExp(`\\n  ${c}: \\{ label: `), `${c} is editable in the dashboard`);
  for (const k of ['titlePa', 'bodyPa', 'titleHi', 'bodyHi', 'sources']) assert.match(src, new RegExp(`key: '${k}'`), `sakhi field ${k}`);
  const story = { id: 's', title: 'T', audio: 'https://a.b/1.mp3', audioPa: 'https://a.b/2.mp3' };
  assert.ok(!('audio' in R.gateRows('sakhis', [story], { feat_sakhis_more: 'on' }, PUBLIC)[0]), 'no reader named: the recording is not sent');
  assert.equal(R.gateRows('sakhis', [{ ...story, audioBy: 'A' }], { feat_sakhis_more: 'on' }, PUBLIC)[0].audioPa, story.audioPa);
  assert.deepEqual(Object.keys(R.gateRows('sakhis', [{ ...story, audioBy: 'A' }], { feat_sakhis_more: 'off' }, PUBLIC)[0]), ['id', 'title', 'audio', 'audioBy']);
}, 'the dashboard: a switch per section (default review), each list editable, sakhis in three languages');

ok(() => {
  const r = mergeReview([{ id: 's1', title: 'Mine', bodyPa: '' }, { id: 'x', title: 'Owner row' }],
    [{ id: 's1', title: 'Seed', bodyPa: 'ਪ', bodyHi: 'ह' }, { id: 's11', title: 'New' }], {}, ['bodyPa', 'bodyHi']);
  assert.deepEqual(r.rows, [{ id: 's1', title: 'Mine', bodyPa: 'ਪ', bodyHi: 'ह' }, { id: 'x', title: 'Owner row' }, { id: 's11', title: 'New' }]);
  assert.deepEqual([r.added, r.filled], [1, 1]);
  const again = mergeReview([{ id: 's1', title: 'Mine' }], [{ id: 's11', title: 'New' }], r.applied);
  assert.equal(again.rows.length, 1, 'a row the owner deleted is not added back');
  assert.deepEqual(LISTS, ['sakhis', 'historic_gurdwaras', 'personalities', 'sikh_terms', 'about_sikhism', 'guru_facts', 'pictures', 'questions', 'journeys', 'topics']);
}, 'seed:review adds new rows, fills only empty translations, never brings back a deleted row');

// Review queue (owner v5, part 2.1)
ok(() => {
  const data = { personalities: [{ id: 'p1', name: 'A', review: 'needs review', sources: 'x' }, { id: 'p2', name: 'B', review: 'checked', sources: 'x' }, { id: 'p3', name: 'C', review: 'hidden' }],
    sakhis: [{ id: 's1', title: 'Old', review: '' }, { id: 's2', title: 'New', review: 'needs review' }] };
  const vids = [{ id: 'v1', title: 'Gatka 1', section: 'Gatka', status: 'needs review', license: 'owner to ask' }, { id: 'v2', title: 'Plain', section: 'Videos', status: 'shown' }];
  const q = R.queue((c) => data[c] || [], { feat_personalities: 'on' }, vids, PUBLIC);
  const p = q.sections.find((s) => s.collection === 'personalities');
  assert.deepEqual([p.total, p.waiting, p.approved, p.hidden, p.value], [3, 1, 1, 1, 'on']);
  const s = q.sections.find((x) => x.collection === 'sakhis');
  assert.deepEqual(s.items.map((i) => i.id), ['s2'], 'an older approved English sakhi is not a new item');
  const g = q.sections.find((x) => x.collection === 'videos_links');
  assert.deepEqual(g.items.map((i) => [i.id, i.permission]), [['v1', false]], 'Gatka rows only, with their permission state');
  assert.equal(q.waiting, 3);
}, 'queue: counts per section; waiting, approved and hidden');

ok(() => {
  const rows = seed('pictures'), q = R.queue((c) => (c === 'pictures' ? rows : []), {}, [], PUBLIC).sections.find((s) => s.collection === 'pictures');
  assert.deepEqual(q.items.filter((i) => i.guru).map((i) => i.guru), Array.from({ length: 10 }, (_, i) => `g${i + 1}`));
  assert.deepEqual([...new Set(q.items.filter((i) => i.guru).map((i) => i.file))], ['pic-g1', 'pic-g2'], 'nine come from one sheet, fetched once');
  // The dashboard's one window for them: the button that approves sleeps until every painting is there to be seen, and only a press of it approves.
  const page = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8'), win = page.slice(page.indexOf("if ($('#rqGurus'))"), page.indexOf("$$('[data-one]')"));
  assert.match(win, /askYes'\)\.disabled = true;[^]*if \(all\) \$\('#askYes'\)\.disabled = false;[^]*if \(!\(await answer\)\) return;[^]*action: 'approve'[^]*flag: 'feat_pictures', value: 'on'/);
  assert.match(page, /function ask\([^]{0,120}\$\('#askYes'\)\.disabled = false/, 'the next question starts with its button awake');
}, 'the paintings of the Gurus: seen together, approved with one press, never by themselves');

ok(() => {
  const rows = [{ id: 'a', review: 'needs review' }, { id: 'b', review: 'needs review' }, { id: 'c', review: 'checked' }];
  const r = R.applyAction('personalities', rows, ['a', 'b'], 'approve');
  assert.deepEqual(r.rows.map((x) => x.review), ['checked', 'checked', 'checked']); assert.equal(r.changed, 2);
  assert.deepEqual(R.applyAction('personalities', rows, ['c'], 'hide').rows[2].review, 'hidden');
  assert.throws(() => R.applyAction('personalities', rows, ['a'], 'delete'));
  const v = R.applyAction('videos_links', [{ id: 'x', status: 'needs review', license: 'owner to ask' }, { id: 'y', status: 'needs review', license: 'CC BY 4.0, channel description' }], ['x', 'y'], 'approve');
  assert.deepEqual(v.refused, ['x'], 'a video without a permission note is never approved');
  assert.deepEqual(v.rows.map((x) => x.status), ['needs review', 'shown']);
}, 'approve, hide and bulk approve; videos need a permission or licence note');

ok(() => {
  const rows = [{ id: 'a', review: 'needs review' }, { id: 'b', review: 'checked' }, { id: 'c', review: 'hidden' }];
  assert.deepEqual(R.gateRows('personalities', rows, { feat_personalities: 'on' }, PUBLIC).map((r) => r.id), ['b'], 'public: approved only');
  assert.deepEqual(R.gateRows('personalities', rows, { feat_personalities: 'review' }, PREVIEW).map((r) => r.id), ['a', 'b'], 'preview: waiting and approved, never hidden');
}, 'a hidden item reaches nobody; a waiting one only the preview build');

ok(() => {
  const url = 'https://media.example.org/sangrand/vaisakh.mp3';
  assert.equal(R.publicConfig({ sangrand_audio_url: url, sangrand_audio_permission: '' }, PUBLIC).sangrand_audio_url, '', 'no permission note: no audio');
  const c = R.publicConfig({ sangrand_audio_url: url, sangrand_audio_title: 'Reading', sangrand_audio_permission: 'Our own recording, 2026' }, PUBLIC);
  assert.deepEqual([c.sangrand_audio_url, c.sangrand_audio_title, 'sangrand_audio_permission' in c], [url, 'Reading', false], 'with a note: the audio, never the note');
  assert.ok(R.publicConfig({ sangrand_audio_url: 'https://youtu.be/dQw4w9WgXcQ', sangrand_audio_permission: 'x' }, PUBLIC).sangrand_audio_url.startsWith('https://www.youtube-nocookie.com/embed/'), 'an allowed player, as its nocookie embed');
  assert.ok(R.sangrandAudioCheck('http://media.example.org/a.mp3'), 'plain http is refused');
  assert.ok(R.sangrandAudioCheck('https://vimeo.com/1'), 'a player off the allowlist is refused');
  assert.equal(R.sangrandAudioCheck(''), '', 'empty: the text reading only');
}, 'Sangrand audio: a hosted file or an allowed player, only with a permission note; the text stays');

console.log(`\n${n} review switch tests passed`);
