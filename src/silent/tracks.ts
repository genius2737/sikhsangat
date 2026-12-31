// The silent sounds of the shared player's recordings: the one that plays and the next of its list. Long recordings are big (20
// minutes are 115 MB), so only what is still needed is made, and old ones go. Pure: how a sound is made is handed in
// (./trackEnv.ts on the phone, ./trackEnv.web.ts in the browser); run by src/silent/choice.test.mjs.
import { Cannot } from './choice.ts';
export type Made = { uri: string; levels: string; seconds: number };
export type Env = {
  most: number; // seconds of the longest recording
  room: number; // seconds that can be there at once: beyond it, none is made ahead
  spare: number; // seconds of silent sound kept beyond what is needed now
  oneByOne: boolean; // the browser: two at once would need twice the memory
  length: (url: string) => Promise<number>; // before the whole file is fetched; throws Cannot('net')
  make: (url: string, gone: () => boolean) => Promise<Made>;
  there: (m: Made) => boolean; // the phone may have cleared its cache
  free: (m: Made) => void;
};
// Silent while it plays, for what is longer than `most`: the recording's own address stays in the player, and the phone moves its sound
// up on the way to the speaker. Only an Android build from 1.0.20 on has it.
export type Live = { set: (player: object, on: boolean) => boolean; bars: (player: object, seconds: number, count: number) => string };
type Job = { p: Promise<Made>; made?: Made; gone: boolean };

export function silentTracks(env: Env) {
  const jobs = new Map<string, Job>();
  const lengths = new Map<string, number>();
  let needed: string[] = [];
  let line: Promise<unknown> = Promise.resolve();

  function tidy() {
    let sum = 0;
    for (const [url, j] of jobs) if (j.made && !needed.includes(url)) sum += j.made.seconds;
    for (const [url, j] of [...jobs]) {
      if (needed.includes(url)) continue;
      if (!j.made) { j.gone = true; jobs.delete(url); } else if (sum > env.spare) { sum -= j.made.seconds; jobs.delete(url); env.free(j.made); }
    }
  }
  return {
    // What is wanted from now on; everything else is given up, and freed when there is too much of it.
    need(urls: string[]) { needed = urls; tidy(); },
    // seconds: when the player knows it already. beside: seconds of the one that plays now, when this is made ahead of its time.
    get(url: string, seconds = 0, beside = 0): Promise<Made> {
      const had = jobs.get(url);
      if (had && !(had.made && !env.there(had.made))) return had.p;
      const known = seconds > 0 ? seconds : lengths.get(url) ?? 0;
      if (known > env.most) return Promise.reject(new Cannot('long'));
      const job: Job = { gone: false, p: Promise.resolve(null as never) };
      const still = () => { if (job.gone) throw new Cannot('gone'); };
      const run = async () => {
        still();
        const sec = known || (await env.length(url));
        still();
        if (!(sec > 0) || !Number.isFinite(sec)) throw new Cannot('read');
        lengths.set(url, sec);
        if (sec > env.most) throw new Cannot('long');
        if (beside && beside + sec > env.room) throw new Cannot('later');
        const made = await env.make(url, () => job.gone);
        if (job.gone) { env.free(made); throw new Cannot('gone'); }
        job.made = made;
        return made;
      };
      job.p = env.oneByOne ? line.then(run) : run();
      jobs.set(url, job);
      line = job.p.then(() => tidy(), () => { if (jobs.get(url) === job) jobs.delete(url); });
      return job.p;
    },
  };
}
