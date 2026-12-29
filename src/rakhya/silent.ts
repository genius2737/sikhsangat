// The silent paath (owner, 29 Dec 2026): the same recording, so soft that it is felt more than heard or not heard at all, going on
// behind everything else. Pure, no React: run by src/rakhya/silent.test.mjs. The player: src/rakhya/Silent.tsx; why these levels: docs/RAKHYA.md.
export type Loud = 'aloud' | 'soft' | 'softer' | 'silent';
// The level under the app's normal sound: 12, 24 and 40 dB lower. An ordinary recording, turned down: nothing hidden in it.
// Softly was 20 dB lower at first: from a phone's own small speaker that was as good as gone (owner, 29 Dec 2026, on his phone).
export const LEVEL: Record<Loud, number> = { aloud: 1, soft: 0.25, softer: 0.063, silent: 0.01 };
export const LOUDS: Loud[] = ['aloud', 'soft', 'softer', 'silent'];
export const cleanLoud = (v: unknown): Loud => (LOUDS.includes(v as Loud) ? (v as Loud) : 'aloud');

// The recording loops by itself (no gap, and no need for the app to be awake at each end). So the times are counted by how long
// it has really been playing. once: seconds of one time through at normal speed; rate: how fast it plays.
export type Quiet = { tag: string; title: string; url?: string; total: number; done: number; heard: number; once: number; rate: number };
export function played(q: Quiet, ms: number): { next: Quiet; counted: number; over: boolean } {
  const heard = q.heard + (Math.max(0, ms) / 1000) * q.rate;
  const all = Math.floor(heard / q.once + 1e-6);
  const counted = Math.max(0, Math.min(all - q.done, q.total - q.done));
  const next = { ...q, heard, done: q.done + counted };
  return { next, counted, over: next.done >= q.total };
}
