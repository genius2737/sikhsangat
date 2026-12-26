// The owner's changes to the tree (backend/structure.js), in DATA_DIR/structure.json. Every change keeps what was there
// before in DATA_DIR/structure-history.json (the backup, and Undo / Restore), and both are written atomically.
'use strict';
const fs = require('fs');
const path = require('path');
const { writeAtomic } = require('./atomicjson');
const structure = require('./structure');

const MAX_HISTORY = 50;

// apply: the change rules, structure.apply unless More sections (backend/structuremore.js) is on.
function create(dataDir, { base, onChange = () => {}, apply = structure.apply }) {
  const file = path.join(dataDir, 'structure.json');
  const histFile = path.join(dataDir, 'structure-history.json');
  const read = (f, or) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw new Error(`${path.basename(f)} cannot be read; it was left as it is`); return or; } };
  const write = (f, v) => { writeAtomic(f, JSON.stringify(v)); };
  const data = () => structure.clean(read(file, {}));
  const history = () => { const h = read(histFile, []); return Array.isArray(h) ? h : []; };
  const save = (next, what, hist) => {
    write(histFile, [...hist, { id: `${Date.now()}-${hist.length}`, at: new Date().toISOString(), what, before: data() }].slice(-MAX_HISTORY));
    write(file, next);
    onChange();
  };
  return {
    data,
    history: () => history().map(({ id, at, what }) => ({ id, at, what })).reverse(),
    tree: () => structure.resolve(base(), data()),
    // One change (structure.apply), or { op: 'undo' } / { op: 'restore', id }: back to how it was before that change.
    change(op) {
      const hist = history();
      if (op && (op.op === 'undo' || op.op === 'restore')) {
        const h = op.op === 'undo' ? [...hist].reverse().find((x) => !x.undid && !hist.some((y) => y.undid === x.id)) : hist.find((x) => x.id === op.id);
        if (!h) throw new Error('There is nothing to undo');
        const what = `${op.op === 'undo' ? 'Undid' : 'Restored to before'}: ${h.what}`;
        write(histFile, [...hist, { id: `${Date.now()}-${hist.length}`, at: new Date().toISOString(), what, before: data(), ...(op.op === 'undo' ? { undid: h.id } : {}) }].slice(-MAX_HISTORY));
        write(file, structure.clean(h.before));
        onChange();
        return what;
      }
      const r = apply(base(), data(), op || {});
      save(r.overrides, r.what, hist);
      return r.what;
    },
  };
}

module.exports = { create, MAX_HISTORY };
