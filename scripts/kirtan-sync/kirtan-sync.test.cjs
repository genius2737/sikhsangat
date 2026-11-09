// Tests for the kirtan line method (kirtan-lines.cjs), the shabad finder's helpers and the deploy rule.
// Run: npm run test:kirtan-sync. No audio and no model: the model's per-frame log-probs are made up from a known sung
// order (sample/shabad.json, placeholder words, not Gurbani), with music between lines and noise, so the test knows
// exactly which line is sung when. Temporary folders only; nothing touches C:\SGGS_Work or backend/data/.
const assert = require('assert/strict');
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const K = require('./kirtan-lines.cjs');
const S = require('./kirtan-sync.cjs');
const V = require('../../backend/kirtanlines.js');
const sample = require('./sample/shabad.json');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

// ---------- synthetic model output ----------
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; }; }
const VOC = 31;
function synth(units, order, music, seed = 7, opts = {}) {
  const r = rng(seed), frames = [], truth = [];
  const frame = (tok, p) => {
    const f = new Float32Array(VOC);
    for (let v = 0; v < VOC; v++) f[v] = -7 - 2 * r();
    if (tok === 0) f[0] = -0.05 - 0.1 * r();
    else { f[tok] = -0.15 - 0.5 * r(); f[0] = -2.5 - r(); }
    if (p) f[tok] = p;
    frames.push(f);
  };
  // Instruments: mostly blank, now and then a weak wrong letter (what the model does on music).
  const play = (sec) => { for (let k = 0; k < sec * 50; k++) { if (r() < 0.04) { const f = new Float32Array(VOC).fill(-7); f[4 + Math.floor(r() * 26)] = -2.2; f[0] = -1.2; frames.push(f); } else frame(0); } };
  const sing = (u, words) => {
    const start = frames.length;
    u.toks.forEach((tk, i) => {
      if (words && !words.includes(u.own[i])) return;
      const len = 2 + Math.floor(r() * 4) + (i === u.toks.length - 1 ? 20 : 0); // the last vowel is held
      for (let k = 0; k < len; k++) frame(tk);
      for (let k = 0; k < 1 + Math.floor(r() * 2); k++) frame(0);
    });
    return [start * K.FRAME, frames.length * K.FRAME];
  };
  order.forEach((k, i) => {
    play(music[i]);
    const words = opts.part && opts.part[i];
    const [a, b] = sing(units[k], words);
    truth.push({ unit: k, start: a, end: b });
  });
  play(4);
  const emis = new Float32Array(frames.length * VOC);
  frames.forEach((f, i) => emis.set(f, i * VOC));
  return { E: { emis, T: frames.length, V: VOC, duration: frames.length * K.FRAME }, truth };
}

const units = K.structure(sample.lines);
const { E, truth } = synth(units, sample.sung.order, sample.sung.music);

test('structure: the heading is left out, the rahao stanza and the stanza starts are refrains', () => {
  assert.equal(units.length, 8);
  assert.ok(!units.some((u) => u.id === 900101), 'heading line is not sung');
  assert.deepEqual(units.filter((u) => u.rahao).map((u) => u.id), [900104, 900105]);
  assert.ok(units[0].first && units[0].refrain);
  assert.deepEqual(units.filter((u) => u.stanzaStart).map((u) => u.id), [900102, 900104, 900106, 900108]);
  assert.ok(units[3].words.at(-1).rom === '' && units[3].words.some((w) => w.text === 'ਰਹਾਉ' && w.rom === ''), 'rahao and stanza numbers are shown but never aligned');
});

test('decode finds every sung line occurrence in order: repeats, a jump back to the rahao, a skipped stanza', () => {
  const r = K.decode(units, E);
  const kept = K.keep(r.occ);
  assert.deepEqual(kept.map((o) => o.unit), sample.sung.order);
  kept.forEach((o, i) => {
    assert.ok(Math.abs(o.start - truth[i].start) < 0.25, `start of occurrence ${i}: ${o.start} vs ${truth[i].start}`);
    assert.ok(Math.abs(o.end - truth[i].end) < 0.25, `end of occurrence ${i}: ${o.end} vs ${truth[i].end}`);
    assert.ok(o.conf > -0.8 && o.cover === 1);
  });
  assert.ok(!kept.some((o) => o.unit >= 6), 'the last stanza was not sung and is never shown');
  for (let i = 1; i < kept.length; i++) assert.ok(kept[i].start >= kept[i - 1].end, 'occurrences never overlap');
});

test('half a line sung (up to the pause) is still found as that line', () => {
  const part = { 1: [0, 1, 2] }; // the second occurrence sings only the first three words of its line
  const s = synth(units, [3, 3, 0], [3, 3, 3], 11, { part });
  const kept = K.keep(K.decode(units, s.E).occ);
  assert.deepEqual(kept.map((o) => o.unit), [3, 3, 0]);
  assert.ok(kept[1].cover < 1 && kept[1].cover >= 0.5 && kept[1].sungWords === 3);
});

test('a wrong text keeps (almost) nothing on the same audio, and fits far worse', () => {
  const right = K.keep(K.decode(units, E).occ), wrongU = K.structure(sample.other.lines);
  const wrong = K.keep(K.decode(wrongU, E).occ);
  assert.ok(wrong.length <= 1, `wrong text kept ${wrong.length}`);
  assert.ok(K.fitScore(right) > 10 * Math.max(1, K.fitScore(wrong)));
});

test('only music: nothing is sung, nothing is kept', () => {
  const s = synth(units, [], [], 3);
  assert.equal(K.keep(K.decode(units, s.E).occ).length, 0);
});

test('weak, too short or mostly unsung occurrences are dropped', () => {
  const base = { conf: -0.5, cover: 1, sungWords: 4, start: 10, end: 14, letters: 20, frames: 80 };
  assert.equal(K.keep([base]).length, 1);
  assert.equal(K.keep([{ ...base, conf: -1.6 }]).length, 0);
  assert.equal(K.keep([{ ...base, cover: 0.4 }]).length, 0);
  assert.equal(K.keep([{ ...base, sungWords: 1 }]).length, 0);
  assert.equal(K.keep([{ ...base, end: 10.5 }]).length, 0);
  assert.equal(K.keep([{ ...base, end: 70 }]).length, 0);
});

test('heard letters find the right shabad in the index (trigram ranking)', () => {
  const gi = K.buildGramIndex([...sample.lines, ...sample.other.lines]);
  const ranked = K.rankShabads(gi, K.heard(E));
  assert.equal(ranked[0].shabad, 9001);
  assert.ok(K.coverage(K.keep(K.decode(units, E).occ), K.voiced(E)) > 0.8);
});

test('grades: A, B and C from the measures', () => {
  const m = { avgConf: -0.6, cover: 0.7, controlRatio: 9, margin: 0.3, occurrences: 20 };
  assert.equal(K.grade(m), 'A');
  assert.equal(K.grade({ ...m, avgConf: -0.95 }), 'B');
  assert.equal(K.grade({ ...m, margin: 0.6 }), 'B');
  assert.equal(K.grade({ ...m, margin: 0.8 }), 'C', 'another shabad fits almost as well: never deployed');
  assert.equal(K.grade({ ...m, controlRatio: 2 }), 'C', 'an unrelated text fits almost as well: never deployed');
  assert.equal(K.grade({ ...m, cover: 0.2 }), 'C');
  assert.equal(K.grade({ ...m, occurrences: 3 }), 'C');
});

test('the timing file: kind kirtan, line ids, times, grade and deployable; accepted by the backend check', () => {
  const kept = K.keep(K.decode(units, E).occ);
  const f = K.buildFile({ id: 'abcdef123456', name: 'Shabad 9001', source: 'BaniDB shabad 9001', method: 'test', duration: E.duration, kept, lines: sample.lines, grade: 'A', deployable: true, metrics: {} });
  assert.equal(f.kind, 'kirtan');
  assert.equal(f.deployable, 'yes');
  assert.equal(f.sequence.length, sample.sung.order.length);
  assert.ok(f.sequence.every((o) => f.lines.some((l) => l.id === o.line_id) && o.end > o.start));
  assert.ok(!f.lines.some((l) => l.id === 900101 || l.id === 900108), 'only lines that are sung are in the file');
  const c = V.checkKirtanLines(JSON.parse(JSON.stringify(f)), 'abcdef123456');
  assert.equal(c.sequence.length, f.sequence.length);
  assert.ok(V.servable(c));
});

test('title clues: words, skeleton match, Ang; a title that is only the singer gives none', () => {
  assert.deepEqual(S.titleWords('Gobind Hum Aise Apradhi', 'Bhai Niranjan Singh'), ['gobind', 'hum', 'aise', 'apradhi']);
  assert.deepEqual(S.titleWords('Budha Hoya Sheikh Farid (Baba Farid)', 'Jagjit Singh'), ['budha', 'hoya', 'sheikh', 'farid']);
  assert.deepEqual(S.titleWords('Bhai Ravinder Singh', 'Ravinder Singh (Hazoori Ragi)'), []);
  assert.deepEqual(S.titleWords('Track-1', 'Bhai Prakash Singh Jee'), []);
  assert.equal(S.titleScore('gobi(n)dh ham aaise aparaadhhee ||', ['gobind', 'hum', 'aise', 'apradhi']), 4);
  assert.equal(S.titleScore('kavan kaaj siraje jag bheetar', ['gobind', 'hum', 'aise', 'apradhi']), 0);
  assert.equal(S.angInTitle('Shabad Ang 671 live'), 671);
  assert.equal(S.angInTitle('Ang 1431'), null);
  assert.equal(S.angInTitle('Angad Dev Ji'), null);
});

test('deploy copies only A/B deployable files and never overwrites paath timings', () => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-kirtan-work-')), data = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-kirtan-data-'));
  const k = path.join(work, 'kirtan'), out = path.join(data, 'wordsync');
  fs.mkdirSync(out, { recursive: true });
  const file = (id, extra) => { fs.mkdirSync(path.join(k, id), { recursive: true }); fs.writeFileSync(path.join(k, id, 'lines.json'), JSON.stringify({ ...require('./sample/kirtan-file.json'), id, ...extra })); };
  file('aaaaaaaaaaaa', {});
  file('bbbbbbbbbbbb', { grade: 'C', deployable: 'no' });
  file('cccccccccccc', { grade: 'B', deployable: 'no' });
  file('dddddddddddd', {}); // a paath file is already there
  file('eeeeeeeeeeee', { grade: 'B' }); // an older kirtan file is there: replaced
  file('ffffffffffff', { sequence: [] }); // invalid
  const paath = JSON.stringify({ id: 'dddddddddddd', bani_or_shabad: 'paath', method: 'paath', avg_conf: -0.5, sequence: [] });
  fs.writeFileSync(path.join(out, 'dddddddddddd.json'), paath);
  fs.writeFileSync(path.join(out, 'eeeeeeeeeeee.json'), JSON.stringify({ kind: 'kirtan', id: 'eeeeeeeeeeee', old: true }));
  const run = (args) => spawnSync(process.execPath, [path.join(__dirname, 'deploy-kirtan.cjs'), '--data-dir', data, ...args], { env: { ...process.env, KIRTAN_WORK: work }, encoding: 'utf8' });
  let r = run(['--dry-run']);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!fs.existsSync(path.join(out, 'aaaaaaaaaaaa.json')), 'a dry run copies nothing');
  r = run([]);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(path.join(out, 'aaaaaaaaaaaa.json')));
  assert.ok(!fs.existsSync(path.join(out, 'bbbbbbbbbbbb.json')) && !fs.existsSync(path.join(out, 'cccccccccccc.json')) && !fs.existsSync(path.join(out, 'ffffffffffff.json')));
  assert.equal(fs.readFileSync(path.join(out, 'dddddddddddd.json'), 'utf8'), paath, 'the paath file is untouched');
  assert.equal(JSON.parse(fs.readFileSync(path.join(out, 'eeeeeeeeeeee.json'), 'utf8')).grade, 'B');
  assert.match(r.stdout, /2 copied, 0 unchanged, 2 not A\/B or not deployable, 1 skipped \(other timings there\), 1 refused/);
  r = run([]);
  assert.match(r.stdout, /0 copied, 2 unchanged/);
  fs.rmSync(work, { recursive: true, force: true }); fs.rmSync(data, { recursive: true, force: true });
});

console.log(`\n${n} kirtan-sync method tests passed`);
