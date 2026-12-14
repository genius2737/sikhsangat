// Bani audio gaps (feat_bani_audio_fix, off by default). Zero dependencies; used by server.js, scripts/bani-audio-audit.js
// and backend/baniaudio.test.js.
//
// A bani page plays audio from the Library when the track follows that bani. Until now only tracks with word timings were
// found, so a bani with recordings but no timings (Jaap Sahib, Rehras Sahib) showed auto-scroll only. This adds two things:
//   1. Approved Library tracks whose whole title is one name of the bani, under the heading "Nitnem and Paths"
//      (a strict match; nothing is guessed, "Kirtan (Advanced)", "Part 2", "Viakhya" never match).
//   2. Recordings the owner attaches in the dashboard (his own, or with permission), kept with LicenceNote and ProofKept
//      and shown only once the owner has ticked Approved, which needs ProofKept.
// Nothing here fetches or stores audio: a row is only an https link.
const crypto = require('crypto');

// Whole-title names, as the SikhLive.com listings spell them (lower case, letters and digits only, one space).
// Checked against the library titles of 2026-12 (see the audit CSV). Not verified by ear.
const ALIASES = {
  2: ['japji sahib', 'jap ji sahib', 'sri jap ji sahib', 'japjee sahib', 'japuji sahib'],
  4: ['jaap sahib', 'jaap sahi', 'jap sahib'],
  6: ['tav prasad savaiye', 'twaprasad swayai', 'tvaprasaad savaiye', 'tav parsad savaiye', 'tva prasaad svaiye'],
  9: ['chaupai sahib', 'choupai sahib', 'choupaee sahib', 'chaupaee sahib', 'chopay sahib', 'choupi sahib', 'benti choupai'],
  10: ['anand sahib', 'aanad sahib'],
  21: ['rehraas sahib', 'rehras sahib', 'rahiras sahib', 'sampuran rehiraas sahib'],
  23: ['sohila sahib', 'kirtan sohelia', 'kirtan sohila', 'kirtan sohela', 'keertan shoila'],
  31: ['sukhmani sahib'],
};
const HEADING = 'Nitnem and Paths';
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const ALIAS_TO_BANI = new Map(Object.entries(ALIASES).flatMap(([id, names]) => names.map((n) => [n, Number(id)])));
const baniOfTitle = (title) => ALIAS_TO_BANI.get(norm(title)) || null;

const MAX_OWNED = 500;
const OWNED_FIELDS = ['baniId', 'title', 'artist', 'url', 'credit', 'licenceNote', 'proofKept', 'approved'];
const fieldError = (field, msg) => Object.assign(new Error(msg), { field });

function httpsUrl(v) {
  try { return new URL(v).protocol === 'https:'; } catch { return false; }
}
// One owner-attached recording, checked on the server (the client is never trusted). Throws with the field named.
function cleanOwned(input, prev) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Expected an object');
  const text = (k, max, required) => {
    const v = input[k] == null ? '' : String(input[k]).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
    if (required && !v) throw fieldError(k, `${k} is required`);
    return v;
  };
  const baniId = String(input.baniId == null ? '' : input.baniId).trim();
  if (!/^[1-9]\d{0,3}$/.test(baniId)) throw fieldError('baniId', 'Use the BaniDB bani number, a whole number');
  const url = text('url', 1000, true);
  if (!httpsUrl(url)) throw fieldError('url', 'The audio link must be a valid address starting with https://');
  for (const k of ['proofKept', 'approved']) {
    if (typeof input[k] !== 'boolean') throw fieldError(k, `${k} must be true or false`);
  }
  const licenceNote = text('licenceNote', 300, true);
  // Approved only after the owner ticks it, and only with the proof kept.
  if (input.approved && !input.proofKept) throw fieldError('approved', 'Tick "Proof kept" first: a recording is shown only with its permission on file');
  const id = prev && prev.id ? prev.id : crypto.createHash('sha1').update(`${baniId}|${url}`).digest('hex').slice(0, 12);
  return { id, baniId: Number(baniId), title: text('title', 200, true), artist: text('artist', 200, true), url, credit: text('credit', 200, true),
    licenceNote, proofKept: input.proofKept, approved: input.approved };
}
const cleanOwnedList = (raw) => {
  const out = [];
  for (const r of Array.isArray(raw) ? raw : []) {
    try {
      const c = cleanOwned(r, r);
      if (!out.some((x) => x.id === c.id)) out.push(c);
    } catch { /* a row that does not pass is dropped, never shown */ }
    if (out.length >= MAX_OWNED) break;
  }
  return out;
};
// What the app may see of the owner's recordings: Approved with proof kept, as a Library-shaped track, never the licence note.
const ownedFor = (owned, baniId) => owned
  .filter((o) => o.baniId === baniId && o.approved && o.proofKept)
  .map((o) => ({ id: o.id, title: o.title, artist: o.artist, album: '', audioUrl: o.url, credit: o.credit, timed: false }));

// Strict title matches among the tracks the library shows (index "on": approved, licensed, not hidden).
const titleTracks = (shownTracks, baniId) => shownTracks
  .filter((t) => t.heading === HEADING && baniOfTitle(t.title) === baniId)
  .map((t) => ({ id: t.id, title: t.title, artist: t.artist, album: t.album || '', audioUrl: t.url, credit: t.credit, timed: false }));

// timed (from baniTracks) first, then title matches and the owner's, no repeats.
function mergeTracks(timed, matched, owned) {
  const seen = new Set();
  const out = [];
  for (const t of [...timed.map((x) => ({ ...x, timed: true })), ...matched, ...owned]) {
    if (seen.has(t.id)) continue;
    seen.add(t.id);
    out.push(t);
  }
  return out;
}

// The audit: for every bani, why it has or lacks audio. banis: [{ ID, transliteration, gurmukhiUni }].
// all: every library row ({ id, heading, title, approved, license, url }); shownIds: ids the app shows;
// timedIds: bani id -> track ids with valid word timings; hasLicence: the library's own check.
function audit({ banis, all, shownIds, timedByBani, owned = [] }) {
  const byId = new Map(all.map((t) => [t.id, t]));
  return banis.map((b) => {
    const id = Number(b.ID);
    const timed = (timedByBani.get(id) || []).filter((tid) => shownIds.has(tid));
    const timedHidden = (timedByBani.get(id) || []).filter((tid) => !shownIds.has(tid));
    const rows = all.filter((t) => t.heading === HEADING && baniOfTitle(t.title) === id);
    const shown = rows.filter((t) => shownIds.has(t.id));
    const unapproved = rows.filter((t) => !shownIds.has(t.id));
    const own = owned.filter((o) => o.baniId === id);
    const ownOn = ownedFor(own, id);
    let audio = 'none', why = '';
    if (timed.length) { audio = 'audio with word timing'; }
    else if (shown.length || ownOn.length) { audio = 'audio without timing (auto-scroll follows)'; why = 'no timing file for this bani: the page shows the recording and auto-scroll, no lit words'; }
    else if (timedHidden.length) { why = 'a timing file exists but its track is not Approved or is hidden'; }
    else if (unapproved.length) { why = 'library rows exist but none is Approved with a licence note'; }
    else if (own.length) { why = 'an attached recording is waiting for the owner to tick Approved with proof kept'; }
    else { why = Object.keys(ALIASES).includes(String(id)) ? 'no library row with this title' : 'no library row (title match is only defined for the main banis)'; }
    void byId;
    return { baniId: id, name: b.transliteration || '', gurmukhi: b.gurmukhiUni || '', timedTracks: timed.length, approvedTitleMatches: shown.length,
      attachedApproved: ownOn.length, unapprovedRows: unapproved.length, status: audio, reason: why };
  });
}

module.exports = { ALIASES, HEADING, norm, baniOfTitle, cleanOwned, cleanOwnedList, ownedFor, titleTracks, mergeTracks, audit, OWNED_FIELDS, MAX_OWNED };
