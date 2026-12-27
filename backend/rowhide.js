// Hide / Show for rows of lists that had no hide of their own (feat_admin_parity), kept in DATA_DIR/hidden.json:
//   { "<collection>": ["<row id>", ...] }
// The dashboard keeps every row; the app gets the rows that are not listed. Lists with their own status or review
// field (Radio, Kirtan Portals, official links, Sakhis, announcements, Paath audio, TV lists) use that instead.
// Zero dependencies; used by server.js, tested by backend/adminparity.test.js.
const HIDEABLE = ['gurus', 'events', 'names', 'learn_words', 'learn_sentences', 'learn_passages', 'speak_lines', 'harmonium_exercises', 'harmonium_melodies'];

function clean(input) {
  const out = {};
  for (const c of HIDEABLE) {
    const ids = input && Array.isArray(input[c]) ? [...new Set(input[c].filter((x) => typeof x === 'string' && x && x.length <= 80))] : [];
    if (ids.length) out[c] = ids;
  }
  return out;
}
function set(hidden, collection, id, on) {
  const bad = (field, msg) => Object.assign(new Error(msg), { field });
  if (!HIDEABLE.includes(collection)) throw bad('collection', 'Rows of this list cannot be hidden here');
  if (typeof id !== 'string' || !id || id.length > 80) throw bad('id', 'A row id is required');
  const ids = new Set((hidden && hidden[collection]) || []);
  if (on) ids.add(id); else ids.delete(id);
  return clean({ ...hidden, [collection]: [...ids] });
}
function visible(hidden, collection, rows) {
  const ids = hidden && hidden[collection];
  if (!ids || !ids.length) return rows;
  const out = new Set(ids);
  return rows.filter((r) => !out.has(r.id));
}
module.exports = { HIDEABLE, clean, set, visible };
