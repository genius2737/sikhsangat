// Calendar events: adding the generated Sikh calendar (src/data/seed/events.json) to the dashboard's own list
// without ever changing or bringing back what the owner edited or deleted. Used by the server's start (syncCalendar),
// scripts/seed-calendar.js and tests.
//
// The seed state file remembers a fingerprint of every row the seed wrote. On the next run a stored row is
//   - left alone if the owner changed it (its fingerprint no longer matches) or deleted it (its id is remembered),
//   - refreshed if the owner never touched it and the seed now has a better version (e.g. a corrected note),
//   - added if it is new.
// The three placeholder rows of the first release (e1, e2, e3) are removed only while they are exactly as shipped.
// Until 30 December 2026 this ran only by hand (npm run seed:calendar), so a server that had its list since November went on
// showing the names of then ("Puranmashi (Poh)", in English on a Hindi page). syncCalendar does the same at each server start.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { writeAtomic, writeVersion } = require('./atomicjson');

// The fields the dashboard stores for an event; missing ones count as empty, as after a save in the dashboard.
const FIELDS = ['date', 'title', 'gurmukhi', 'category', 'note', 'checked', 'review'];
const fingerprint = (row) => crypto.createHash('sha1').update(JSON.stringify(FIELDS.map((k) => String(row && row[k] != null ? row[k] : '').trim()))).digest('hex').slice(0, 16);

// The starter rows shipped before the full calendar, exactly as they were.
const LEGACY = {
  e1: { date: '04-14', title: 'Vaisakhi', category: 'Historical', checked: 'no', note: 'Birth of the Khalsa (1699). The day can fall on 13 or 14 April; confirm it with your local Gurdwara committee.' },
  e2: { date: '01-05', title: 'Parkash Purab of Guru Gobind Singh Ji', category: 'Gurpurab', checked: 'no', note: 'Many sangats follow the lunar calendar, so the date moves each year. Replace this with the YYYY-MM-DD date for each year.' },
  e3: { date: '12-26', title: 'Shaheedi of the Chhote Sahibzade', category: 'Historical', checked: 'no', note: 'Remembering Sahibzada Zorawar Singh Ji and Sahibzada Fateh Singh Ji. Confirm the date your sangat observes.' },
};

// The first release (ea6be8c) shipped those notes with a "STARTER DATE: VERIFY BEFORE PUBLISHING. " prefix, and
// that is what the owner's data still holds; both forms count as untouched (journey check C-1, 30 Nov 2026: the
// Calendar listed Vaisakhi, Guru Gobind Singh Ji's Prakash Purab and the Chhote Sahibzade twice).
// The very first (MVP baseline, edd2784) rows had other notes and no category or checked (C-1 review).
const STARTER_PREFIX = 'STARTER DATE: VERIFY BEFORE PUBLISHING. ';
const BASELINE = {
  e1: { date: '04-14', title: 'Vaisakhi', note: 'Birth of the Khalsa (1699). Starter entry: verify dates with your local committee.' },
  e2: { date: '01-05', title: 'Parkash Purab of Guru Gobind Singh Ji', note: 'Starter entry: dates vary by calendar, please verify.' },
  e3: { date: '12-26', title: 'Shaheedi of the Chhote Sahibzade', note: 'Starter entry: verify before publishing.' },
};
function isLegacy(r) {
  const old = r && LEGACY[r.id];
  if (!old) return false;
  const fp = fingerprint(r);
  return fp === fingerprint(old) || fp === fingerprint({ ...old, note: STARTER_PREFIX + old.note }) || fp === fingerprint(BASELINE[r.id]);
}

const sameDay =(a, b) => a.date === b.date && String(a.title || '').trim().toLowerCase() === String(b.title || '').trim().toLowerCase();

// The calendar as first shipped (commit 5af0de3, 20 November 2026): { id: fingerprint }. A server that copied that list by
// itself has no record of it, so these say which of its rows are still exactly ours.
const SHIPPED = require('./calendar-shipped.json');

// stored: the dashboard's rows; seed: the generated rows; applied: { id: fingerprint } from the last run (null: no run yet).
// Returns the new rows, what changed, and the new `applied` map. Stored rows keep their order; new rows go at the end.
function mergeSeed(stored, seed, applied = {}) {
  const done = { ...(applied && typeof applied === 'object' && !Array.isArray(applied) ? applied : {}) };
  let rows = Array.isArray(stored) ? stored.slice() : [];
  let added = 0, updated = 0, removed = 0, kept = 0;
  // A list with the first shipped calendar in it but no record: a shipped row that is missing was deleted by the owner.
  const copied = !applied && rows.some((r) => r && SHIPPED[r.id]);

  rows = rows.filter((r) => {
    if (isLegacy(r)) { removed++; return false; }
    return true;
  });

  const index = new Map(rows.map((r, i) => [String(r.id), i]));
  for (const s of Array.isArray(seed) ? seed : []) {
    if (!s || !s.id || !s.date || !s.title) continue;
    const fp = fingerprint(s);
    const at = index.get(s.id);
    if (at !== undefined) {
      const now = fingerprint(rows[at]);
      const mine = done[s.id] || (now === SHIPPED[s.id] ? now : undefined);
      // Copied by the server on its first start (exactly the seed row): ours, so later runs may refresh it.
      if (!mine && now === fp) { done[s.id] = fp; continue; }
      if (mine && now === mine) {
        if (mine !== fp) { rows[at] = { ...rows[at], ...s }; updated++; }
        done[s.id] = fp;
      } else kept++; // edited by the owner, or added by hand under the same id: never overwritten
      continue;
    }
    if (done[s.id]) { kept++; continue; } // the owner deleted it
    if (copied && SHIPPED[s.id]) { kept++; done[s.id] = fp; continue; } // deleted before there was a record
    if (rows.some((r) => sameDay(r, s))) { kept++; done[s.id] = fp; continue; } // the owner already has this day
    rows.push({ ...s });
    index.set(s.id, rows.length - 1);
    done[s.id] = fp;
    added++;
  }
  return { rows, added, updated, removed, kept, applied: done };
}

// Brings the server's own list up to date with the generated calendar, before it answers anything (server.js). The rules
// are mergeSeed's, and the record is the one `npm run seed:calendar` keeps. A list the owner emptied stays empty; a damaged
// file is left alone. Returns { added, updated, removed } when something changed, else null.
function syncCalendar(dataDir, seedDir) {
  const read = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
  try {
    const file = path.join(dataDir, 'events.json'), recFile = path.join(dataDir, 'events-seed.json');
    const stored = read(file), seed = read(path.join(seedDir, 'events.json')), rec = read(recFile);
    if (!Array.isArray(stored) || !stored.length || !Array.isArray(seed)) return null; // no list yet: the server copies the whole calendar when it is first read
    const before = rec && rec.applied && typeof rec.applied === 'object' ? rec.applied : null;
    const r = mergeSeed(stored, seed, before);
    const changed = r.added || r.updated || r.removed;
    if (changed) { writeAtomic(file, JSON.stringify(r.rows, null, 2)); writeVersion(dataDir); }
    if (!before || JSON.stringify(before) !== JSON.stringify(r.applied)) writeAtomic(recFile, JSON.stringify({ applied: r.applied, updatedAt: new Date().toISOString() }, null, 2));
    return changed ? { added: r.added, updated: r.updated, removed: r.removed } : null;
  } catch (e) { console.error('The calendar was not brought up to date:', e.code || e.message); return null; }
}

// When the calendar's dates run out (M38), so the dashboard can say so half a year before. The rows are for one year each;
// the end is the last day before the first whole month with none, so one row added by hand for a later year does not hide the gap.
// Returns { last: 'YYYY-MM-DD', warn, ended }, or null when the list has no dated rows (only days that come every year).
const WARN_MONTHS = 6;
function datesEnd(rows, now = new Date()) {
  const days = (Array.isArray(rows) ? rows : []).filter((r) => r && r.status !== 'hidden').map((r) => String(r.date || '')).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  if (!days.length) return null;
  const months = new Set(days.map((d) => d.slice(0, 7)));
  const key = (y, m) => `${y + Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, '0')}`; // m counts from 0
  const y = now.getFullYear(), m = now.getMonth();
  let n = 0;
  while (months.has(key(y, m + n))) n++;
  const today = `${key(y, m)}-${String(now.getDate()).padStart(2, '0')}`;
  const before = days.filter((d) => d.slice(0, 7) < key(y, m + n));
  const last = before.length ? before[before.length - 1] : days[days.length - 1];
  const [ly, lm, ld] = last.split('-').map(Number);
  const from = new Date(ly, lm - 1 - WARN_MONTHS, 1);
  from.setDate(Math.min(ld, new Date(from.getFullYear(), from.getMonth() + 1, 0).getDate())); // 31 August less 6 months: the last of February
  return { last, warn: now >= from, ended: last < today };
}

module.exports = { FIELDS, LEGACY, SHIPPED, fingerprint, mergeSeed, syncCalendar, datesEnd, WARN_MONTHS };
