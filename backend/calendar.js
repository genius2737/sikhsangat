// Calendar events: adding the generated Sikh calendar (src/data/seed/events.json) to the dashboard's own list
// without ever changing or bringing back what the owner edited or deleted. Used by scripts/seed-calendar.js and tests.
//
// The seed state file remembers a fingerprint of every row the seed wrote. On the next run a stored row is
//   - left alone if the owner changed it (its fingerprint no longer matches) or deleted it (its id is remembered),
//   - refreshed if the owner never touched it and the seed now has a better version (e.g. a corrected note),
//   - added if it is new.
// The three placeholder rows of the first release (e1, e2, e3) are removed only while they are exactly as shipped.
const crypto = require('crypto');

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

// stored: the dashboard's rows; seed: the generated rows; applied: { id: fingerprint } from the last run.
// Returns the new rows, what changed, and the new `applied` map. Stored rows keep their order; new rows go at the end.
function mergeSeed(stored, seed, applied = {}) {
  const done = { ...(applied && typeof applied === 'object' && !Array.isArray(applied) ? applied : {}) };
  let rows = Array.isArray(stored) ? stored.slice() : [];
  let added = 0, updated = 0, removed = 0, kept = 0;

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
      const mine = done[s.id];
      // Copied by the server on its first start (exactly the seed row): ours, so later runs may refresh it.
      if (!mine && fingerprint(rows[at]) === fp) { done[s.id] = fp; continue; }
      if (mine && fingerprint(rows[at]) === mine) {
        if (mine !== fp) { rows[at] = { ...s }; updated++; }
        done[s.id] = fp;
      } else kept++; // edited by the owner, or added by hand under the same id: never overwritten
      continue;
    }
    if (done[s.id]) { kept++; continue; } // the owner deleted it
    if (rows.some((r) => sameDay(r, s))) { kept++; done[s.id] = fp; continue; } // the owner already has this day
    rows.push({ ...s });
    index.set(s.id, rows.length - 1);
    done[s.id] = fp;
    added++;
  }
  return { rows, added, updated, removed, kept, applied: done };
}

module.exports = { FIELDS, LEGACY, fingerprint, mergeSeed };
