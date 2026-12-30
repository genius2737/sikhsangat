// One sound at a time (src/listen/oneSound.ts) and the players that use it. Run: npm run test:one-sound
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sound } from './oneSound.ts';

const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

// The one that starts stops all the others, never itself, and starts nobody.
{
  const heard = [], make = (n, family) => sound(() => heard.push(n), family);
  const kirtan = make('kirtan'), video = make('video'), letter = make('letter');
  video.starts(); assert.deepEqual(heard, ['kirtan', 'letter']);
  heard.length = 0; kirtan.starts(); assert.deepEqual(heard, ['video', 'letter']);
  // Sounds of one family go together (the harmonium's keys over its drone), and still stop the rest.
  heard.length = 0; const drone = make('drone', 'harmonium'), keys = make('keys', 'harmonium');
  keys.starts(); assert.deepEqual(heard, ['kirtan', 'video', 'letter']);
  heard.length = 0; letter.starts(); assert.deepEqual(heard, ['kirtan', 'video', 'drone', 'keys']);
  // One that is gone is not asked any more, and one that breaks keeps nobody else from stopping.
  heard.length = 0; drone.off(); keys.off(); letter.off();
  const broken = sound(() => { throw new Error('gone'); }), last = make('last');
  video.starts(); assert.deepEqual(heard, ['kirtan', 'last']);
  for (const x of [kirtan, video, broken, last]) x.off();
}

// The player inside the page: opening it stops the others, and it closes when another sound starts.
{
  const { closeInPage, inPageNow, openInPage, setInPagePlay } = await import('../inpage/store.ts');
  const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  let stopped = 0; const kirtan = sound(() => { stopped++; });
  setInPagePlay(true);
  assert.equal(openInPage(url, { title: 'A' }), true);
  assert.equal(stopped, 1, 'the kirtan stops when a video opens');
  assert.equal(inPageNow().url, url, 'and the video itself stays open');
  kirtan.starts();
  assert.equal(inPageNow(), null, 'the video closes when the kirtan starts again');
  closeInPage(); setInPagePlay(false); kirtan.off();
}

// The shared player: it says so on every start (its own play and a Play from the lock screen), pauses for the others, and a
// station or a repeat waiting to be tried again does not come back by itself after a pause (it closed the video that had
// been opened meanwhile, and played instead of it).
{
  const s = read('src/listen/PlayerProvider.tsx');
  assert.match(s, /const playNow = useCallback\(\(\) => \{ hushed\.current = false; turn\.starts\(\);/);
  assert.match(s, /if \(s\.playing\) \{ setWant\(true\); if \(!player\.paused\) \{ hushed\.current = false; turn\.starts\(\); \} \}/);
  assert.match(s, /quiet\.current = \(\) => \{ if \(itemRef\.current\) pause\(\); \};/);
  assert.equal(s.match(/const it = item, tok = playToken\.current;/g).length, 2, 'both automatic tries remember the turn they belong to');
  assert.equal(s.match(/if \(playToken\.current !== tok\) \{ setRetrying\(false\); return; \}/g).length, 2);
  assert.match(s, /const hush = useCallback\(\(\) => \{ hushes\+\+; hushed\.current = true; playToken\.current\+\+; player\.pause\(\); setWant\(false\); \}/);
  assert.match(s, /const pause = hush;/);
  assert.match(s.slice(s.indexOf('const sleepNow')), /^[^}]*hush\(\);/, 'the sleep timer ends the tries too');
  // A failure that is told only after the pause (the station was still loading): no new try, no skip to the next recording.
  assert.match(s, /if \(hushed\.current \|\| !autoRetry\(item\.kind, n\)\)/);
  assert.match(s, /if \(!item \|\| hushed\.current \|\| !roundsRef\.current/);
  assert.match(s, /failedRef\.current\.add\(item\.key\);\s+if \(hushed\.current\) return;/);
  // On the web "playing" is told at once, before a silent station fails: only a station that is really heard starts its tries afresh.
  assert.match(s, /if \(s\.playing && s\.isLoaded && \(Platform\.OS !== 'web' \|\| s\.currentTime > 1\)\) stationTries\.current = NO_TRIES;/);
  assert.doesNotMatch(s, /phase === 'playing'\) stationTries/);
  // Next ragi asks the server first: an answer that comes after a pause, or after another sound started, starts nothing.
  assert.match(read('src/listen/useRagi.ts'), /const stale = \(\) => .*hushCount\(\) !== quiet;/);
}
// A station's own frame on Radio and on Listen: the same rule, and it closes when the page is left.
for (const f of ['app/radio.tsx', 'app/(tabs)/listen.tsx']) assert.match(read(f), /useOwnPlayer\(!!embedFor, \(\) => setEmbedFor\(null\)\)/, f);
assert.match(read('src/inpage/hooks.ts'), /useFocusEffect\(useCallback\(\(\) => \(\) => shut\.current\(\), \[\]\)\)/);
// A provider's player that stands on its page (useEmbedTurn): a press in it is told, on the web by the frame taking the keys and
// on phones by a tap that is not a scroll; one that was never pressed is not put back when something else plays.
assert.match(read('src/listen/OfficialEmbed.web.tsx'), /document\.activeElement === frame\.current\) press\.current\?\.\(\)/);
assert.match(read('src/listen/OfficialEmbed.tsx'), /< 12\) onPressed\?\.\(\)/);
assert.match(read('src/inpage/hooks.ts'), /if \(used\.current\) \{ used\.current = false; setRound/);
// Every other player of the app takes its turn too: the harmonium (keys, drone, practice pattern, the ragi's line), Amritvela's two
// players, a page's own video, View, Sangrand, the film of the whole app and the lesson voices.
for (const [f, want] of [['src/harmonium/hooks.ts', /sound\(.*'lesson'\)/], ['src/harmonium/droneUi.tsx', /useOwnPlayer\(on, /], ['src/harmonium/clip.ts', /useOwnPlayer\(busy, stop\)/], ['app/amritvela.tsx', /useOwnPlayer\(mode !== 'idle' \|\| sound !== 'idle'/], ['src/pageaudio/Recordings.tsx', /useOwnPlayer\(!!video, /], ['src/inapp/ExternalPlayer.tsx', /useOwnPlayer\(mode === 'playing'/], ['app/view.tsx', /useEmbedTurn\(\)/], ['app/sangrand.tsx', /onPressed=\{pressed\}/], ['src/howto/Film.tsx', /mine\.starts\(\)/], ['src/voice/floor.ts', /lessons\.starts\(\)/]]) assert.match(read(f), want, f);
console.log('one sound at a time: ok');
