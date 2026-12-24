// Slows down whoever guesses the dashboard password, and nobody else (H28). Each device has its own count:
//   - a device that has signed in before is known by a signed note kept in its browser. Its count is its own, so nobody
//     else's wrong tries can ever keep the owner out on it;
//   - any other device is counted by its address: 10 wrong tries in 15 minutes, then it waits.
// There is no longer a count for everyone together that shuts the door (100 wrong tries by a stranger used to lock the
// owner out). While strangers are trying hard (100 wrong tries in 15 minutes from all addresses), each try from an
// unknown device is answered 3 seconds later, which is nothing for a person and ruins guessing.
// Kept in memory: a restart forgets the counts. No password is ever kept here.
const crypto = require('crypto');

const WINDOW_MS = 15 * 60 * 1000, TRIES = 10, BUSY_AFTER = 100, WAIT_MS = 3000, MAX_WAITING = 40;

function create({ secret, now = Date.now, tries = TRIES, windowMs = WINDOW_MS, busyAfter = BUSY_AFTER, waitMs = WAIT_MS, maxWaiting = MAX_WAITING, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  const wrong = new Map(); let strangers = [], waiting = 0;
  const fresh = (list) => list.filter((t) => now() - t < windowMs);
  const sig = (id) => crypto.createHmac('sha256', secret()).update(`device:${id}`).digest('hex').slice(0, 40);
  const known = (note) => {
    const m = /^([a-f0-9]{24})\.([a-f0-9]{40})$/.exec(typeof note === 'string' ? note : '');
    return m && crypto.timingSafeEqual(Buffer.from(m[2]), Buffer.from(sig(m[1]))) ? m[1] : '';
  };
  const keyOf = (address, note) => { const id = known(note); return id ? `device:${id}` : `address:${address}`; };
  return {
    keyOf,
    // Minutes to wait, or 0 when this device may try.
    blocked(key) {
      if (wrong.size > 10000) for (const [k, v] of wrong) if (!fresh(v).length) wrong.delete(k);
      const list = fresh(wrong.get(key) || []);
      if (list.length) wrong.set(key, list); else wrong.delete(key);
      return list.length >= tries ? Math.max(1, Math.ceil((list[list.length - tries] + windowMs - now()) / 60000)) : 0;
    },
    // Before an unknown device's try is looked at, while strangers are trying hard. false: too many wait already.
    async slow(key) {
      strangers = fresh(strangers);
      if (key.startsWith('device:') || strangers.length < busyAfter) return true;
      if (waiting >= maxWaiting) return false;
      waiting++; try { await sleep(waitMs); } finally { waiting--; }
      return true;
    },
    miss(key) { wrong.set(key, [...(wrong.get(key) || []), now()].slice(-tries * 2)); if (!key.startsWith('device:')) strangers = [...strangers, now()].slice(-busyAfter * 2); },
    // A right password whose try was counted before a slow comparison: that one count is taken back.
    right(key) { const l = wrong.get(key); if (l && l.length) wrong.set(key, l.slice(0, -1)); if (!key.startsWith('device:')) strangers = strangers.slice(0, -1); },
    // After a right password: the note this device keeps, the same one when it already has a good one.
    remember(note) { if (known(note)) return note; const id = crypto.randomBytes(12).toString('hex'); return `${id}.${sig(id)}`; },
  };
}

// Compares two secrets without telling, by the time it takes, how much of them or how long they are: both are first
// turned into numbers of the same length with a key made new at every start.
const KEY = crypto.randomBytes(32);
const sameSecret = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const h = (s) => crypto.createHmac('sha256', KEY).update(s).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};

module.exports = { create, sameSecret, TRIES, BUSY_AFTER, WAIT_MS };
