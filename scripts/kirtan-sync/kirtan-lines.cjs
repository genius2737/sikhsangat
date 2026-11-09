// Line-level timings for kirtan: which line of a shabad is sung when, from the mms-300m CTC model's per-frame
// log-probs (made once per track by emis.cjs in C:\SGGS_Work\wordsync). Pure functions, no I/O, so the tests run them
// on small synthetic data (scripts/kirtan-sync/sample/).
//
// Why a line graph: in kirtan the rahao and the first line come back many times, instruments play between lines and
// later stanzas may be left out. Paath is aligned verse after verse; kirtan cannot be. Here every line of the shabad is
// one chain of CTC letter states, and one Viterbi pass over the whole track may, at the end of any line,
//   - go on to the next line (free), sing the same line again, go back to the rahao, the first line or the start of
//     a stanza (small cost), or jump anywhere else (larger cost), so repeats in any order and skipped lines are allowed;
//   - rest in a "music" state for as long as it likes (instruments, alaap, silence, a spoken word), which pays a fixed
//     score per frame. A line sung for real fits its letters far better than that; a wrong line fits worse.
// Ragis often sing half a line and repeat it, so a line may also be entered or left at a word boundary (at a cost).
// The decoded path gives every sung line occurrence with its start, end and confidence. Weak or doubtful
// occurrences are dropped, never shown.
const R = require('./romanize.cjs');

const FRAME = 0.02; // seconds per model frame
const RAHAO = 'ਰਹਾਉ';
const VERSE_NO = /॥\s*[੦-੯]+\s*॥/; // a stanza number between double dandas
const HEADING = /ਮਹਲਾ|ਮਃ|ਮਹਲੁ|ੴ|ਸਲੋਕੁ|ਸਲੋਕ|ਪਉੜੀ|ਛੰਤ|ਅਸਟਪਦੀਆ|ਦੁਪਦੇ|ਚਉਪਦੇ|ਘਰੁ|ਰਾਗੁ/;

// Costs. Log-prob units: one frame of a well-sung letter scores about -0.1 to -0.5, the music state scores GAP.
const DEFAULTS = {
  gap: -3, // per frame in the music state (and floor for the blank there). From the word-level pilot: -2 to -4 agree.
  next: 0, same: -1, refrain: -2, far: -6, part: -3,
  // An occurrence is kept (shown in the app) only if it passes all of these.
  minConf: -1.5, // mean log-prob per letter frame (the paath threshold)
  minCover: 0.5, // share of the line's words whose letters were all sung
  minWords: 2, // at least this many words fully sung
  minSec: 0.8, maxSec: 45,
};

const isSilentWord = (w) => R.isMarkerWord(w) || w.includes(RAHAO);
const wordsOf = (gur) => String(gur || '').normalize('NFC').split(/\s+/).filter(Boolean);

// A heading line ("ਸੋਰਠਿ ਮਹਲਾ ੫ ॥", "ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥", "ਸਲੋਕ ਮਃ ੧ ॥") is shown by BaniDB but not sung as a line.
function isHeading(gur) {
  const ws = wordsOf(gur);
  return ws.length <= 7 && HEADING.test(gur) && !VERSE_NO.test(gur) && !gur.includes(RAHAO);
}

// lines: [{ id, shabad, ang, line, gur }] in BaniDB order (one or more shabads). Returns the singable lines with their
// letters, and which lines a singer commonly comes back to (the rahao lines, the first line, the start of each stanza).
function structure(lines) {
  const units = [];
  let stanzaStart = true;
  for (const l of lines) {
    if (isHeading(l.gur)) { stanzaStart = true; continue; }
    const ws = wordsOf(l.gur).map((text) => ({ text, rom: isSilentWord(text) ? '' : R.romanize(text) }));
    const toks = [], own = [];
    ws.forEach((w, i) => { for (const c of w.rom) { toks.push(R.VOCAB[c]); own.push(i); } });
    if (!toks.length) continue;
    const u = { ...l, words: ws, toks, own, lettered: ws.filter((w) => w.rom).length, rahao: l.gur.includes(RAHAO), stanzaStart, first: false };
    units.push(u);
    stanzaStart = VERSE_NO.test(l.gur);
  }
  // The rahao pada: from the start of its stanza up to and including the line with the word rahao.
  for (let i = 0; i < units.length; i++) if (units[i].gur.includes(RAHAO)) {
    for (let j = i; j >= 0; j--) { units[j].rahao = true; if (units[j].stanzaStart) break; }
  }
  const seen = new Set();
  for (const u of units) if (!seen.has(u.shabad)) { seen.add(u.shabad); u.first = true; }
  units.forEach((u) => { u.refrain = u.rahao || u.first || u.stanzaStart; });
  return units;
}

// Entry cost from line a (or -1: the start of the track) into line b.
function entryCost(units, a, b, P) {
  if (a < 0) return units[b].refrain ? 0 : P.far;
  if (b === a + 1 && units[b].shabad === units[a].shabad) return P.next;
  if (b === a) return P.same;
  return units[b].refrain ? P.refrain : P.far;
}

// E: { emis: Float32Array(T * V) log-probs, T, V }. Returns the decoded occurrences (all, before filtering) and the
// path score. Memory: one byte per frame and letter state for the back-pointers.
function decode(units, E, opts = {}) {
  const P = { ...DEFAULTS, ...opts };
  const { emis: em, V } = E;
  const T = E.T;
  const NU = units.length;
  if (!NU || T < 2) return { occ: [], score: 0 };
  // Layout per line: B0 t1 B1 t2 ... tn Bn (CTC). enter/leave mark word boundaries: 1 at the line start/end, 2 inside.
  const off = [];
  let S = 0;
  for (const u of units) { off.push(S); S += 2 * u.toks.length + 1; }
  if (T * S > 1.6e9) throw new Error(`too long for one pass (${T} frames x ${S} states)`);
  const lab = new Int32Array(S), skip = new Uint8Array(S), lineOf = new Int32Array(S), enter = new Uint8Array(S), leave = new Uint8Array(S);
  const exits = units.map(() => []);
  units.forEach((u, k) => {
    const o = off[k], n = u.toks.length;
    for (let j = 0; j <= 2 * n; j++) lineOf[o + j] = k;
    for (let i = 0; i < n; i++) {
      const s = o + 2 * i + 1;
      lab[s] = u.toks[i];
      if (i > 0 && u.toks[i] !== u.toks[i - 1]) skip[s] = 1;
      const firstTok = i === 0 || u.own[i - 1] !== u.own[i], lastTok = i === n - 1 || u.own[i + 1] !== u.own[i];
      if (firstTok) { const e = i === 0 ? 1 : 2; enter[s] = e; if (i === 0) enter[s - 1] = 1; }
      if (lastTok) { const e = i === n - 1 ? 1 : 2; leave[s] = e; exits[k].push(s); if (i === n - 1) { leave[s + 1] = 1; exits[k].push(s + 1); } }
    }
  });
  const cost = new Float64Array((NU + 1) * NU); // row a+1 (a = -1 is the track start), column b
  for (let a = -1; a < NU; a++) for (let b = 0; b < NU; b++) cost[(a + 1) * NU + b] = entryCost(units, a, b, P);

  const NEG = -1e30;
  let prev = new Float64Array(S).fill(NEG), cur = new Float64Array(S);
  let G = new Float64Array(NU).fill(NEG), Gn = new Float64Array(NU); // music after line u
  let G0 = 0; // music before the first line
  const bp = new Uint8Array(T * S); // 0 stay, 1 from s-1, 2 from s-2, 3 entry
  const exitAt = new Int32Array(T * NU); // best exit state of line u, as seen at frame t (from frame t-1)
  const gFrom = new Uint8Array(T * NU); // music state u at t: 0 from itself, 1 from the line's exit
  const eFrom = new Int32Array(T * NU); // entry into line v at t: from line a (>= 0), or -1 the start music
  const eViaG = new Uint8Array(T * NU); // ... via the music state after a (1) or straight from a's exit (0)
  const X = new Float64Array(NU), Ev = new Float64Array(NU), srcBest = new Float64Array(NU);
  const gapEm = (t) => { const b = em[t * V]; return b > P.gap ? b : P.gap; };

  // Frame 0: the start music, or the first letter/blank of a line.
  G0 = gapEm(0);
  for (let v = 0; v < NU; v++) {
    const c = cost[v];
    for (const s of [off[v], off[v] + 1]) prev[s] = c + em[lab[s]];
  }
  for (let t = 1; t < T; t++) {
    const row = t * NU;
    for (let u = 0; u < NU; u++) {
      let bx = NEG, bs = exits[u][0];
      for (const s of exits[u]) { const x = prev[s] + (leave[s] === 2 ? P.part : 0); if (x > bx) { bx = x; bs = s; } }
      X[u] = bx; exitAt[row + u] = bs;
      srcBest[u] = G[u] > bx ? G[u] : bx;
    }
    for (let v = 0; v < NU; v++) {
      let best = G0 + cost[v], from = -1, viaG = 0;
      for (let a = 0; a < NU; a++) {
        const x = srcBest[a] + cost[(a + 1) * NU + v];
        if (x > best) { best = x; from = a; viaG = G[a] >= X[a] ? 1 : 0; }
      }
      Ev[v] = best; eFrom[row + v] = from; eViaG[row + v] = viaG;
    }
    const ge = gapEm(t);
    for (let u = 0; u < NU; u++) {
      if (G[u] >= X[u]) { Gn[u] = G[u] + ge; gFrom[row + u] = 0; } else { Gn[u] = X[u] + ge; gFrom[row + u] = 1; }
    }
    G0 += ge;
    const base = t * V, brow = t * S;
    for (let s = 0; s < S; s++) {
      const j = s - off[lineOf[s]];
      let best = prev[s], b = 0;
      if (j > 0 && prev[s - 1] > best) { best = prev[s - 1]; b = 1; }
      if (skip[s] && prev[s - 2] > best) { best = prev[s - 2]; b = 2; }
      if (enter[s]) { const e = Ev[lineOf[s]] + (enter[s] === 2 ? P.part : 0); if (e > best) { best = e; b = 3; } }
      cur[s] = best + em[base + lab[s]];
      bp[brow + s] = b;
    }
    let tmp = prev; prev = cur; cur = tmp;
    tmp = G; G = Gn; Gn = tmp;
  }
  // End: in any music state, at the end of a word, or still in the start music (nothing sung).
  let where = { kind: 'g0' }, score = G0;
  for (let u = 0; u < NU; u++) {
    if (G[u] > score) { score = G[u]; where = { kind: 'gap', u }; }
    for (const s of exits[u]) { const x = prev[s] + (leave[s] === 2 ? P.part : 0); if (x > score) { score = x; where = { kind: 'chain', s }; } }
  }
  // Backtrack. Each entry into a line starts a new occurrence.
  const occ = [];
  let open = null;
  for (let t = T - 1; t >= 0; t--) {
    if (where.kind === 'chain') {
      const s = where.s, u = lineOf[s], j = s - off[u];
      if (!open) { open = { u, frames: [] }; occ.push(open); }
      if (j % 2 === 1) open.frames.push([t, (j - 1) >> 1]);
      const b = t > 0 ? bp[t * S + s] : 3;
      if (b === 3) {
        open = null;
        if (t === 0) break;
        const from = eFrom[t * NU + u];
        if (from < 0) where = { kind: 'g0' };
        else if (eViaG[t * NU + u]) where = { kind: 'gap', u: from };
        else where = { kind: 'chain', s: exitAt[t * NU + from] };
      } else where = { kind: 'chain', s: s - b };
    } else if (where.kind === 'gap') {
      if (t > 0 && gFrom[t * NU + where.u] === 1) where = { kind: 'chain', s: exitAt[t * NU + where.u] };
    } // g0 stays g0 to the start
  }
  occ.reverse();
  return { occ: occ.map((o) => measure(units[o.u], o.u, o.frames.reverse(), E)), score };
}

// Times and confidence of one occurrence from its letter frames [t, letter index]. The confidence is the mean over the
// letters sung of each letter's mean log-prob, so a vowel held for two seconds (common in kirtan) counts once, not
// a hundred times.
function measure(u, k, frames, E) {
  const { emis: em, V } = E;
  const perWord = u.words.map(() => ({ letters: new Set() }));
  const perLetter = new Map();
  for (const [t, i] of frames) {
    const x = em[t * V + u.toks[i]];
    const a = perLetter.get(i) || { lp: 0, n: 0 };
    a.lp += x; a.n++; perLetter.set(i, a);
    perWord[u.own[i]].letters.add(i);
  }
  let lp = 0;
  for (const a of perLetter.values()) lp += a.lp / a.n;
  const letterCount = u.words.map(() => 0);
  u.own.forEach((w) => { letterCount[w]++; });
  // A word is sung only if the path went through every one of its letters.
  const full = u.words.map((w, i) => !!w.rom && perWord[i].letters.size === letterCount[i]);
  const sungWords = full.filter(Boolean).length;
  // Start and end: the first and last letter frames the model really hears (a held letter fading into the music,
  // or a weak start, is not counted as sung time).
  let f0 = -1, f1 = -1;
  for (const [t, i] of frames) if (em[t * V + u.toks[i]] >= DEFAULTS.minConf) { if (f0 < 0) f0 = t; f1 = t + 1; }
  if (f0 < 0 && frames.length) { f0 = frames[0][0]; f1 = frames[frames.length - 1][0] + 1; }
  if (f0 < 0) { f0 = 0; f1 = 0; }
  return {
    unit: k, id: u.id, shabad: u.shabad, ang: u.ang, line: u.line,
    start: +(f0 * FRAME).toFixed(2), end: +(f1 * FRAME).toFixed(2),
    conf: perLetter.size ? +(lp / perLetter.size).toFixed(3) : -9,
    frames: frames.length, letters: perLetter.size, sungWords, cover: u.lettered ? +(sungWords / u.lettered).toFixed(3) : 0,
  };
}

// The occurrences the app may show: confident, mostly sung, of a sensible length.
function keep(occ, opts = {}) {
  const P = { ...DEFAULTS, ...opts };
  return occ.filter((o) => o.conf >= P.minConf && o.cover >= P.minCover && o.sungWords >= P.minWords && o.end - o.start >= P.minSec && o.end - o.start <= P.maxSec);
}

// Comparison score of one text against the audio: kept letters, each weighted by how much better than the threshold
// it fits. Extra or missing lines both lose; a wrong shabad keeps almost nothing.
const fitScore = (kept, opts = {}) => kept.reduce((a, o) => a + o.letters * (o.conf - (opts.minConf ?? DEFAULTS.minConf)), 0);
const keptSeconds = (kept) => kept.reduce((a, o) => a + (o.end - o.start), 0);

// ---------- what the model hears (for finding the shabad) ----------
const SYMBOL = Object.fromEntries(Object.entries(R.VOCAB).map(([k, v]) => [v, k]));
// Greedy CTC letters per frame range, joined without spaces (spaces carry no meaning for the matching).
function heard(E, f0 = 0, f1 = E.T) {
  const { emis: em, V } = E;
  let out = '', last = -1;
  for (let t = Math.max(0, f0); t < Math.min(E.T, f1); t++) {
    let m = 0;
    for (let v = 1; v < V; v++) if (em[t * V + v] > em[t * V + m]) m = v;
    if (m !== last && m >= 4) out += SYMBOL[m];
    last = m;
  }
  return out;
}
// Frames where the model hears a letter, widened by `pad` frames each side: a rough map of where someone sings.
function voiced(E, pad = 12) {
  const { emis: em, V, T } = E;
  const on = new Uint8Array(T);
  for (let t = 0; t < T; t++) {
    let m = 0;
    for (let v = 1; v < V; v++) if (em[t * V + v] > em[t * V + m]) m = v;
    if (m >= 4) for (let k = Math.max(0, t - pad); k <= Math.min(T - 1, t + pad); k++) on[k] = 1;
  }
  return on;
}
// Share of the voiced frames that fall inside a kept occurrence (widened by `pad` frames).
function coverage(kept, on, pad = 15) {
  const T = on.length, inK = new Uint8Array(T);
  for (const o of kept) for (let t = Math.max(0, Math.round(o.start / FRAME) - pad); t < Math.min(T, Math.round(o.end / FRAME) + pad); t++) inK[t] = 1;
  let v = 0, c = 0;
  for (let t = 0; t < T; t++) if (on[t]) { v++; if (inK[t]) c++; }
  return v ? c / v : 0;
}

// Letter trigrams of a text (letters only), used to find candidate shabads in the SGGS index from what was heard.
function grams(s, n = 3) {
  const g = new Set();
  for (let i = 0; i + n <= s.length; i++) g.add(s.slice(i, i + n));
  return g;
}
const lineLetters = (gur) => wordsOf(gur).filter((w) => !isSilentWord(w)).map((w) => R.romanize(w)).join('');

// index: { shabads: Map(shabadId -> [lines]) }. Ranks shabads by weighted trigram overlap with the heard letters.
// Cheap and rough; every candidate is then checked against the audio with decode().
function buildGramIndex(lines) {
  const byShabad = new Map();
  for (const l of lines) { if (!byShabad.has(l.shabad)) byShabad.set(l.shabad, []); byShabad.get(l.shabad).push(l); }
  const shGrams = new Map(), df = new Map();
  for (const [sh, ls] of byShabad) {
    const g = new Set();
    for (const l of ls) if (!isHeading(l.gur)) for (const x of grams(lineLetters(l.gur))) g.add(x);
    shGrams.set(sh, g);
    for (const x of g) df.set(x, (df.get(x) || 0) + 1);
  }
  const N = byShabad.size;
  const idf = new Map([...df].map(([k, v]) => [k, Math.log(1 + N / v)]));
  const post = new Map(); // gram -> shabads
  for (const [sh, g] of shGrams) for (const x of g) { if (!post.has(x)) post.set(x, []); post.get(x).push(sh); }
  return { byShabad, shGrams, idf, post };
}
function rankShabads(gi, heardText, top = 20) {
  const hg = grams(heardText);
  const score = new Map();
  for (const x of hg) {
    const w = gi.idf.get(x);
    if (!w) continue;
    for (const sh of gi.post.get(x)) score.set(sh, (score.get(sh) || 0) + w);
  }
  return [...score].map(([sh, s]) => ({ shabad: sh, score: s / Math.sqrt(gi.shGrams.get(sh).size) }))
    .sort((a, b) => b.score - a.score).slice(0, top);
}

// ---------- grade ----------
// A: confident, most of the singing is explained, the shabad clearly beats the next candidate and an unrelated control
//    text. B: usable but weaker on one of these. C: everything else (never deployed).
const GRADE = {
  A: { conf: -0.8, cover: 0.55, control: 4, margin: 0.5, lines: 6 },
  B: { conf: -1.1, cover: 0.35, control: 2.5, margin: 0.7, lines: 4 },
};
function grade(m) {
  const ok = (g) => m.avgConf >= g.conf && m.cover >= g.cover && m.controlRatio >= g.control && m.margin <= g.margin && m.occurrences >= g.lines;
  return ok(GRADE.A) ? 'A' : ok(GRADE.B) ? 'B' : 'C';
}
const avgConf = (kept) => { const n = kept.reduce((a, o) => a + o.letters, 0); return n ? kept.reduce((a, o) => a + o.conf * o.letters, 0) / n : -9; };

// The timing file (DATA_DIR/wordsync/<id>.json, kind "kirtan"). Only kept occurrences; the text of each line is the
// BaniDB text from our own SGGS index, so the app needs nothing else to show it.
function buildFile({ id, name, source, method, duration, kept, lines, grade: g, deployable, metrics }) {
  const used = new Set(kept.map((o) => o.id));
  return {
    id, kind: 'kirtan', bani_or_shabad: `${name} [${source}]`, method,
    avg_conf: +avgConf(kept).toFixed(3), threshold: DEFAULTS.minConf, duration: +duration.toFixed(2),
    grade: g, deployable: deployable ? 'yes' : 'no', metrics,
    lines: lines.filter((l) => used.has(l.id)).map((l) => ({ id: l.id, shabad: l.shabad, ang: l.ang, line: l.line, gur: l.gur })),
    sequence: kept.map((o) => ({ line_id: o.id, ang: o.ang, line: o.line, start: o.start, end: o.end, conf: o.conf })),
  };
}

module.exports = {
  FRAME, DEFAULTS, GRADE, RAHAO, isHeading, isSilentWord, wordsOf, structure, entryCost, decode, keep, fitScore, keptSeconds,
  heard, voiced, coverage, grams, lineLetters, buildGramIndex, rankShabads, grade, avgConf, buildFile,
};
