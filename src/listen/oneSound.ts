// One sound at a time in the whole app (the check of 30 December 2026). Every player says so here when it starts, and all
// the others stop: the shared player (PlayerProvider), a provider's own player on the page (YouTube, SoundCloud), a video,
// the voice that reads a letter, a recording of the learner. None of them starts again by itself.
// `family`: sounds that belong together and may sound at once (a harmonium lesson: its keys, its drone and the voice that reads it).
// Pure, no React: run by src/listen/oneSound.test.mjs. In a screen: useOwnPlayer (src/inpage/hooks.ts).
type One = { stop: () => void; family: string };
const all = new Set<One>();

export type Sound = { starts: () => void; off: () => void };
export function sound(stop: () => void, family = ''): Sound {
  const me: One = { stop, family };
  all.add(me);
  return {
    starts() {
      for (const x of [...all]) if (x !== me && !(family && x.family === family)) { try { x.stop(); } catch { /* one that is gone already stops nobody else */ } }
    },
    off() { all.delete(me); },
  };
}
