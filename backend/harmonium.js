// Learn Harmonium (feat_harmonium): checks for the dashboard's lessons, exercises and melodies.
// checkNotation follows parseSargam in src/harmonium/logic.ts; src/harmonium/logic.test.mjs runs both on the same
// inputs, so the dashboard refuses exactly what the app would drop.
const LETTERS = { S: 0, r: 1, R: 2, g: 3, G: 4, M: 5, P: 7, d: 8, D: 9, n: 10, N: 11 };
const MAX_TOKENS = 600;
const MIDDLE_SA = 12, KEY_COUNT = 37;

function noteError(raw) {
  const m = /^([SRGMPDNrgdnm])(#?)([',]*)$/.exec(raw);
  if (!m) return 'is not a note';
  const [, letter, sharp, marks] = m;
  if (letter === 'm') return 'is not a note: write M for Ma or M# for tivra Ma';
  if (sharp && letter !== 'M') return 'only Ma can be tivra (M#)';
  if (marks.includes("'") && marks.includes(',')) return "cannot be both high (') and low (,)";
  const octave = [...marks].reduce((n, c) => n + (c === "'" ? 1 : -1), 0);
  const key = MIDDLE_SA + LETTERS[letter] + (sharp ? 1 : 0) + octave * 12;
  return key >= 0 && key < KEY_COUNT ? '' : "is outside the three octaves (lowest S, , highest S'')";
}

// Returns '' when the notation is fine, otherwise the first problem (with the note number), and the total beats.
function notation(v) {
  const tokens = String(v || '').replace(/\|\|?/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (tokens.length > MAX_TOKENS) return { error: `Too long: at most ${MAX_TOKENS} notes`, beats: 0 };
  let beats = 0, events = 0, sounding = 0;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i], where = `Note ${i + 1} "${tok}"`;
    if (tok === '-') {
      if (!events) return { error: `${where}: a hold (-) needs a note before it`, beats: 0 };
      beats += 1; continue;
    }
    const [body, len, extra] = tok.split(':');
    let b = 1;
    if (len !== undefined) {
      b = Number(len);
      if (extra !== undefined || !/^\d+(\.\d{1,2})?$/.test(len) || !(b > 0 && b <= 16)) return { error: `${where}: beats after : must be a number from 0.25 to 16`, beats: 0 };
    }
    events++; beats += b;
    if (body === '_') continue;
    for (const p of body.split('+')) {
      const e = noteError(p);
      if (e) return { error: `${where}: "${p}" ${e}`, beats: 0 };
    }
    sounding++;
  }
  if (!sounding) return { error: 'Write at least one note', beats: 0 };
  return { error: '', beats };
}
const TAAL_BEATS = { dadra: 6, rupak: 7, keherva: 8, teentaal: 16 };
const checkNotation = (v) => notation(v).error;
// A tune with a taal must fill whole cycles, so the clap guide and the tune end together.
function checkTaal(v, row) {
  const n = TAAL_BEATS[v];
  if (!n) return '';
  const { error, beats } = notation(row.notation);
  return error || beats % n === 0 ? '' : `The notation has ${beats} beats; ${v} needs a multiple of ${n} (add holds or rests)`;
}
const checkTempo = (v) => (/^\d{2,3}$/.test(v) && Number(v) >= 30 && Number(v) <= 200 ? '' : 'Tempo must be a whole number of beats per minute, 30 to 200');
const TOOLS = ['drone', 'metronome', 'taal', 'record', 'chords', 'notation'];
const checkTools = (v) => { const bad = v.split(/[,\s]+/).filter(Boolean).find((t) => !TOOLS.includes(t)); return bad ? `Unknown tool "${bad}". Use: ${TOOLS.join(', ')}` : ''; };

module.exports = { checkNotation, checkTaal, checkTempo, checkTools, notation, TAAL_BEATS, TOOLS };
