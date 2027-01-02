// When the phone app asks for its update, and what came of it. Pure: the phone's own parts (expo-updates, the clock, whether the app is
// open, the internet) are handed in by asker.ts, and asking.test.mjs hands in its own.
// Each time the app is opened expo-updates asks by itself, once. Our server stands behind a tunnel that is now and then away for a moment,
// and a download can break off; that one try was then lost without a word (31 December 2026). So:
//  - after a try that failed: again after a minute, then 3, 10 and 30 minutes, then each hour; sooner when the internet is back or the
//    person comes back to the app;
//  - after a good one: each hour, so an app that is never closed gets its update too;
//  - only while the app is open in front, one try at a time, and nothing is fetched twice.
export type Asked = 'no' | 'newest' | 'offline' | 'server' | 'broke' | 'unfit';
export type Native = {
  starting: boolean; // expo-updates' own try at the start is still going on
  busy: boolean; // it is asking or fetching at this moment
  pendingId: string; // the update that is on the phone and waits for the next start; '' none
  checkFailed: boolean; downloadFailed: boolean; // the last try of its kind
  checkedAt: number; // the last answer, 0 none
};
export type Found = { isAvailable: boolean; isRollBackToEmbedded?: boolean; reason?: string; manifest?: unknown };
export type Parts = {
  now: () => number;
  after: (ms: number, run: () => void) => () => void; // the answer takes it back
  open: () => boolean;
  online: () => Promise<boolean>;
  native: () => Native;
  check: () => Promise<Found>;
  fetch: () => Promise<{ isNew: boolean; isRollBackToEmbedded?: boolean }>;
  file?: () => Promise<boolean>; // the newest app file the server gives out (appFile.ts); false: it did not say
  changed: () => void;
};
export type Look = { asked: Asked; at: number; checking: boolean; getting: boolean; readyId: string };

const MINUTE = 60_000;
export const AGAIN_MS = [1, 3, 10, 30, 60].map((m) => m * MINUTE);
export const HOUR_MS = 60 * MINUTE;
export const BACK_MS = 3_000; // the internet came back: a moment for it to settle
export const GAP_MS = 30_000; // never sooner than this after the try before, but by hand
export const LOST_MS = 90_000; // a try that is no longer going on and never answered is given up, or it would stand in the way of every later one

const idOf = (m: unknown) => String((m as { id?: unknown } | null | undefined)?.id ?? '').toLowerCase();

export function makeAsker(p: Parts) {
  let asked: Asked = 'no', at = 0, failed = false, step = 0, due = 0, last = -Infinity;
  let running: Promise<void> | null = null, getting = false, began = false, proving = false;
  let fileKnown = !p.file, fileFails = 0;
  const born = p.now();
  let unfit = ''; // the waiting update that did not start on this phone
  let untimer: (() => void) | null = null;

  const answered = <T,>(job: Promise<T>) => new Promise<T>((yes, no) => {
    let stop = () => {};
    const arm = () => { stop = p.after(LOST_MS, () => { const n = p.native(); if (n.busy || n.starting) arm(); else no(new Error('no answer')); }); };
    arm();
    job.then((v) => { stop(); yes(v); }, (e) => { stop(); no(e); });
  });
  // A phone's clock that was ahead and is put right: what was due is never further off than an hour.
  const clock = () => { const now = p.now(); if (due > now + HOUR_MS) due = now + HOUR_MS; if (last > now) last = now; };
  const plan = () => {
    untimer?.(); untimer = null;
    if (running || !p.open()) return;
    clock();
    untimer = p.after(began ? Math.max(0, due - p.now()) : LOST_MS, () => { untimer = null; wake(); });
  };
  const ended = (how: Asked) => {
    const good = how === 'newest' || how === 'unfit';
    asked = how; at = p.now(); last = at;
    failed = !good; step = good ? 0 : step + 1;
    due = at + (good ? HOUR_MS : AGAIN_MS[Math.min(step, AGAIN_MS.length) - 1]);
  };
  const why = async (): Promise<Asked> => ((await p.online().catch(() => true)) ? 'server' : 'offline');
  const askFile = async () => {
    if (!p.file) return;
    fileKnown = await p.file().catch(() => false);
    fileFails = fileKnown ? 0 : fileFails + 1;
    if (!fileKnown) due = Math.min(due, p.now() + AGAIN_MS[Math.min(fileFails, AGAIN_MS.length - 1)]);
  };

  async function once() {
    let found: Found;
    last = p.now();
    try { found = await answered(p.check()); } catch { ended(await why()); return; }
    const waits = p.native().pendingId;
    if (found.reason === 'updatePreviouslyFailed') { unfit = waits || unfit; ended('unfit'); }
    else if ((found.isAvailable && !(waits && idOf(found.manifest) === waits)) || found.isRollBackToEmbedded) {
      getting = true; p.changed();
      try { await answered(p.fetch()); ended('newest'); } catch { ended((await why()) === 'offline' ? 'offline' : 'broke'); } finally { getting = false; }
    } else ended('newest');
    await askFile();
  }
  function run(): Promise<void> {
    if (running) return running;
    untimer?.(); untimer = null;
    running = once().catch(() => ended('server')).finally(() => { running = null; proving = false; plan(); p.changed(); });
    p.changed();
    return running;
  }

  // Something changed (the clock, the app came to the front, expo-updates said something): is there anything to do?
  function wake() {
    const n = p.native();
    if (running) return;
    if (!began && n.starting && (n.busy || p.now() - born < 5 * MINUTE)) { plan(); return; }
    if (!began) { // expo-updates' own try at the start is over: what came of it?
      began = true;
      const now = p.now();
      if (n.pendingId) { proving = true; due = now; } // on the phone already; asked once whether it is one that can start here
      else if (n.checkFailed || n.downloadFailed) { ended(n.downloadFailed ? 'broke' : 'server'); if (!n.downloadFailed) why().then((w) => { if (asked === 'server' && step === 1) { asked = w; p.changed(); } }); }
      else if (n.checkedAt) { ended('newest'); at = n.checkedAt; }
      else due = now + AGAIN_MS[0]; // started anew by "Use it now": no try was made
      if (p.open() && !proving) askFile().then(() => { plan(); p.changed(); });
      p.changed();
    }
    if (p.open() && p.now() >= due) void run(); else plan();
  }

  // Back in the app, or back online, after a try that failed: the steps begin again from the first.
  const sooner = (gap: number) => {
    clock();
    if (began && !running && (failed || !fileKnown)) { step = 0; due = Math.min(due, Math.max(p.now() + gap, last + GAP_MS)); }
    wake();
  };
  return {
    wake,
    front: () => sooner(0),
    back: () => sooner(BACK_MS),
    byHand: () => { if (!began) began = proving = true; return run(); },
    look: (): Look => {
      const n = p.native(), fit = n.pendingId && n.pendingId !== unfit && !proving ? n.pendingId : '';
      return { asked, at, checking: !!running && !getting, getting, readyId: fit };
    },
  };
}
