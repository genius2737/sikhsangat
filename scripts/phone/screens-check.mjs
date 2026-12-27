// Every page of the Android app opened once on an emulator (.github/workflows/phone-build.yml, job screens): does it open
// without a crash, does it have words on it, and do the Gurbani pages show Gurbani (from BaniDB, over the emulator's own
// internet). Needs adb, one running emulator and scripts/phone/standin.mjs started with ALL_ON=1.
// Run: node scripts/phone/screens-check.mjs <apk> <folder for screenshots and logs>
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [apk, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const PKG = 'com.sangatsaathi.app', ROOT = new URL('../../', import.meta.url);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const adb = (...a) => { try { return execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], timeout: 90000 }); } catch (e) { return `${e.stdout || ''}${e.stderr || ''}`; } };
const sh = (cmd) => adb('shell', cmd);
const seed = (n) => JSON.parse(readFileSync(new URL(`src/data/seed/${n}.json`, ROOT), 'utf8'));

// Pages that open only with something chosen before them. They are opened with a real one, or left out with the reason.
const WITH = { 'bani/[id]': 'bani/2', 'guru/[id]': `guru/${seed('gurus')[0].id}`, 'sakhi/[id]': `sakhi/${seed('sakhis')[0].id}` };
const LEFT_OUT = {
  _layout: 'the frame', '(tabs)/_layout': 'the frame', '+not-found': 'the page for a wrong address', oauthredirect: 'the end of a sign-in',
  'kirat/[id]': 'needs a post', 'sing/[id]': 'needs a recording with word times',
};
// On these the text itself has to be there.
// Their switch stays off until the owner has approved their texts (backend/review.js), or has set a paid key (Ask): here they
// must say so, and nothing else.
const WAITS = new Set(['about-sikhism', 'historic-gurdwaras', 'personalities', 'terms', 'sangrand', 'ask']);
const GURBANI = new Set(['bani/[id]', 'hukamnama', 'daily-hukamnama', 'daily-quote', 'sggs', '(tabs)/nitnem', 'learn/letters']);
// One letter to a box here, each with a name of its own: no two Gurmukhi letters stand together.
const SINGLE = new Set(['learn/letters']);
// The pages that show only a way back when nothing is chosen are opened once more with something real: a lesson, a game, a
// part of a Granth (BaniDB, over the emulator's own internet), the test tones, each page of Settings.
const CHOSEN = [
  'harmonium/step?id=what', 'harmonium/step?id=parts', // the second is still closed for a new learner, and says so
   'harmonium/lesson?code=H7', 'harmonium/play?id=al-01', 'harmonium/game-play?id=al-01&speed=1', 'harmonium/tutor-play?level=T1', 'harmonium/tutor-play?level=T15', 'harmonium/day?n=1', 'harmonium/instrument',
  'learn/talk?l=tea', 'learn/talk?l=phone', 'learn/step?n=2', 'learn/level?n=5', ...['letter-pop', 'word-builder', 'sentence-bubbles', 'match-pairs', 'trace-it', 'sign-mixer'].map((g) => `learn/play?game=${g}`),
  'granths/source?src=D', 'granths/source?src=B', 'granths/source?src=S', 'granths/source?src=N', 'granths/source?src=R', 'granths/read?kind=page&src=D&n=39', 'granths/read?kind=page&src=B&n=1', 'granths/read?kind=bani&n=13&len=s',
  'granths/folder?id=f:banis', 'granths/folder?id=f:keertan', 'granths/rehat?id=1', 'sggs?ang=5', 'pothi/shabad?id=1', 'paath/bani?id=2', 'vyakhya/topic?key=bani:2',
  'library/artist?artist=test-tone&name=Test%20Tone', 'library/album?artist=test-tone&name=Test%20Tone&album=Test%20album', 'affirmations/list?theme=calm', 'gurdwara-map?lat=31.62&lon=74.8765&name=Test%20place',
  ...['display', 'reading', 'language', 'reminders', 'about'].map((p) => `settings?page=${p}`),
];
const CHOSEN_GURBANI = /^(granths\/read|sggs|pothi\/shabad)/;
const NOTHING = /(is not available( any more)?\.|There is no (text|Shabad) at this link|Nothing here right now|No place was given|Choose a bani (from|or)|no longer on this phone|\b0 recordings)/;
const files = readdirSync(new URL('routes', ROOT), { recursive: true }).map((f) => String(f).replace(/\\/g, '/')).filter((f) => f.endsWith('.tsx')).map((f) => f.slice(0, -4)).sort();

const plain = (s) => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, '&');
let said = ''; // what the phone answered when it was asked to read the screen
let ownStuck = 0;
function words(again = 0) {
  said = sh('rm -f /sdcard/ui.xml; uiautomator dump /sdcard/ui.xml').trim();
  const xml = sh('cat /sdcard/ui.xml');
  // A message of the slow emulator itself ("Pixel Launcher isn't responding") stood over every page once: Wait is pressed.
  const who = xml.match(/text="([^"]*) (?:isn(?:'|&apos;|’)t responding|keeps stopping|has stopped)/)?.[1], b = xml.match(/text="Wait"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/)?.slice(1).map(Number);
  if (who && again < 3) {
    console.log(`the phone says: ${who} does not answer`);
    if (/Sangat Saathi/.test(who)) ownStuck++;
    if (b) sh(`input tap ${(b[0] + b[2]) / 2} ${(b[1] + b[3]) / 2}`); else sh('input keyevent KEYCODE_BACK');
    sh('sleep 2');
    return words(again + 1);
  }
  if (!xml.includes(`package="${PKG}"`)) said += ` | on the screen: ${[...new Set([...xml.matchAll(/ package="([^"]*)"/g)].map((m) => m[1]))].join(' ')} ${plain([...xml.matchAll(/ text="([^"]+)"/g)].map((m) => m[1]).join(' / ')).slice(0, 200)}`;
  return [...xml.matchAll(/<node ([^>]*?)\/?>/g)].filter((m) => m[1].includes(`package="${PKG}"`)).map((m) => plain((m[1].match(/ text="([^"]*)"/) || [0, ''])[1] || (m[1].match(/content-desc="([^"]*)"/) || [0, ''])[1])).filter(Boolean);
}
const bounds = (what) => { const xml = sh('cat /sdcard/ui.xml'); const n = [...xml.matchAll(/<node ([^>]*?)\/?>/g)].find((m) => what.test(plain((m[1].match(/content-desc="([^"]*)"/) || [0, ''])[1]))); return n ? n[1].match(/bounds="([^"]*)"/)[1].match(/\d+/g).map(Number) : null; };
const alive = () => sh(`pidof ${PKG}`).trim();
const crashes = () => adb('logcat', '-d', '-b', 'crash').split('\n').filter((l) => /FATAL|Exception|Fatal signal|Error:/.test(l));

let bad = 0, looked = 0;
// The first pages with nothing to read are shown small on the run's page (test data only), so the reason can be seen.
function see(why) {
  console.log(`cannot read ${why}`);
  console.log(`::warning title=Every page, cannot read::${why.replace(/\s+/g, ' ').slice(0, 900)}`);
  try {
    writeFileSync('/tmp/see.png', execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28, timeout: 60000 }));
    execFileSync('convert', ['/tmp/see.png', '-resize', '270x', '-quality', '45', '/tmp/see.jpg']);
    console.log(`::notice title=Picture::${readFileSync('/tmp/see.jpg').toString('base64')}`);
  } catch (e) { console.log(`no picture: ${String(e.message).slice(0, 200)}`); }
}
const rows = [];
const say = (good, page, more) => {
  if (!good) bad++;
  console.log(`${good ? 'ok  ' : 'FAIL'}  ${page}  [${more.replace(/\s+/g, ' ').slice(0, 170)}]`);
  rows.push([good, page, more]);
};
console.log(`Android API ${sh('getprop ro.build.version.sdk').trim()}`);
adb('reverse', 'tcp:8790', 'tcp:8790');
sh('settings put global window_animation_scale 0; settings put global transition_animation_scale 0; svc power stayon true; input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard');
console.log(adb('install', '-r', apk).trim());
for (const p of ['POST_NOTIFICATIONS', 'ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'RECORD_AUDIO']) sh(`pm grant ${PKG} android.permission.${p}`);
adb('logcat', '-c');
sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
for (let i = 0; i < 10 && words().length < 8; i++) await wait(2000);
// The emulator starts with all movement off, like a phone with "Remove animations" chosen. If the home page cannot be read
// so, what it keeps telling a screen reader is shown, and the pages are opened with the phone's movement on.
const events = () => sh('timeout 5 uiautomator events').split('\n').filter((l) => /EventType/.test(l)).slice(-6).map((l) => l.replace(/;\s*(MovementGranularity|Action|ContentChangeTypes: \[\]|BeforeText|FromIndex|ToIndex|ScrollX|ScrollY|MaxScrollX|MaxScrollY|AddedCount|RemovedCount|ParcelableData|Enabled|Password|Checked|FullScreen|Scrollable|ItemCount|CurrentItemIndex)[^;]*/g, '')).join(' // ');
if (!words().length) {
  see(`the home page with movement off: ${said} | ${sh('settings get global animator_duration_scale').trim()} | events: ${events()}`);
  sh('settings put global animator_duration_scale 1'); sh(`am force-stop ${PKG}`); sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
  for (let i = 0; i < 10 && words().length < 8; i++) await wait(2000);
  const n = words().length;
  if (!n) see(`the home page with movement on: ${said} | events: ${events()}`);
  console.log(`::warning title=Every page, reading::with movement on the home page has ${n} words`);
}

// Holds two keys, one after the other, up to 25 seconds each, and says after how many seconds the phone heard the app (-1: never;
// -2: it was sounding already, or did not fall silent when the finger was lifted). A busy emulator can take many seconds to
// hand a touch on; what counts is that a held key sounds and a lifted one stops.
function holdKeys([x1, y1, x2, y2]) {
  const sounds = `dumpsys audio | grep 'state:started' | grep -q '/${alive()} '`;
  const silent = () => /SILENT/.test(sh(`i=0; while [ $i -lt 24 ]; do ${sounds} || { echo SILENT; break; }; sleep 0.5; i=$((i+1)); done`));
  return [0.3, 0.6].map((at) => {
    const x = Math.round(x1 + (x2 - x1) * at), y = Math.round(y1 + (y2 - y1) * 0.85);
    if (!silent()) return -2;
    const t = sh(`s=$(date +%s); input motionevent DOWN ${x} ${y}; while [ $(($(date +%s) - s)) -lt 25 ]; do ${sounds} && { echo HEARD $(($(date +%s) - s)); break; }; sleep 0.5; done; input motionevent UP ${x} ${y}`).match(/HEARD (\d+)/);
    return !t ? -1 : silent() ? Number(t[1]) : -2;
  });
}
let opened = 0;
const twoLetters = (w) => w.some((x) => /[\u0A00-\u0A7F]{2}/.test(x)), manyLetters = (w) => new Set(w.filter((x) => /^[\u0A00-\u0A7F]$/.test(x))).size >= 20;
// Opens one page. need: what must be on it besides words. Returns true when the check should go on with the next one.
async function visit(f, path, need, chosen) {
  const stuckBefore = ownStuck;
  // Nobody has a hundred pages open behind each other: the app starts again after every ten.
  if (++opened % 10 === 0) { sh(`am force-stop ${PKG}`); sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`); await wait(6000); }
  const before = crashes().length;
  sh(`am start -W -a android.intent.action.VIEW -d 'sangatsaathi://${path}' ${PKG}`);
  let w = [], text = '', off = false;
  const has = () => !need || need(w);
  for (let i = 0; i < (need ? 9 : 5); i++) { await wait(1500); w = words(); text = w.join(' | '); off = /is not switched on in this version/.test(text); if (w.length >= (off ? 1 : 3) && has() && !(chosen && NOTHING.test(text)) && i > 0) break; }
  // A harmonium on the page: two keys are held one after the other, and the phone must hear the app play. On a lesson page the
  // keys may wait for the lesson to begin, so there it is only told; the page has to stay open.
  let keys = '';
  const noTrack = () => Number(sh("logcat -d | grep -c 'Cannot create AudioTrack'").trim()) || 0, had = /^harmonium/.test(path) ? noTrack() : 0;
  const must = path === 'harmonium/instrument', board = /^harmonium\//.test(path) ? bounds(/^Harmonium keyboard/) : null;
  if (board) {
    const after = holdKeys(board);
    keys = after.every((n) => n >= 0) ? `two keys heard after ${after.join(' and ')} s, ` : must ? 'KEYS NOT HEARD, ' : 'keys pressed, not heard, ';
    if (after.some((n) => n < 0)) {
      // Was it the page, or what stood behind it? The same page once more in an app started anew. It is only told: the page above has failed or not.
      const own = sh(`logcat -d --pid=${alive()} -t 400`).split('\n').filter((l) => /ReactNativeJS|Exo|AudioTrack|AudioFlinger|Exception|Skipped|Davey|expo/i.test(l)).slice(-8).map((l) => l.slice(19)).join(' // ');
      const load = sh('cat /proc/loadavg').trim();
      sh(`am force-stop ${PKG}`); sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`); await wait(9000);
      sh(`am start -W -a android.intent.action.VIEW -d 'sangatsaathi://${path}' ${PKG}`); await wait(6000); words();
      const anew = bounds(/^Harmonium keyboard/);
      console.log(`::warning title=Every page, keys::${path}: after ${after.join(' and ')} s (-1: not heard, -2: did not stop), keyboard ${board.join(' ')}; in a new app after ${anew ? holdKeys(anew).join(' and ') : 'no keyboard'} s, keyboard ${anew?.join(' ')}; load ${load}; log: ${own.slice(0, 1500)}`);
    }
  } else if (must) keys = 'NO KEYBOARD, ';
  // Android gives an app 40 sound tracks. One more, and a key or a recording stays silent: a fault on every harmonium page.
  if (/^harmonium/.test(path) && noTrack() > had) keys = `NO SOUND TRACK LEFT, ${keys}`;
  try { writeFileSync(join(out, `${path.replace(/\W+/g, '-')}.png`), execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28, timeout: 60000 })); } catch {}
  const fell = crashes().length > before || !alive();
  const not = ownStuck > stuckBefore || (off && !WAITS.has(f)) || /could not be loaded|Unmatched Route/.test(text) || (chosen && NOTHING.test(text)) || /^(KEYS NOT|NO)/.test(keys);
  if (!w.length && looked++ < 3) see(`${f}: ${said} | ${sh('dumpsys window').match(/mCurrentFocus=.*/)?.[0]} | events: ${events()}`);
  say(!fell && !not && w.length >= (off ? 1 : 3) && has(), `/${path}`, fell ? `the app closed: ${crashes().slice(before, before + 4).join(' ')}` : `${keys}${off ? 'waits for approval, ' : ''}${w.length} words${need ? (has() ? ', Gurmukhi shown' : ', NO Gurmukhi') : ''}: ${text}`);
  if (looked >= 4 && !rows.some((x) => x[0])) { console.log('FAIL  none of the first pages could be read: the rest is not opened'); bad++; return false; }
  if (fell) { sh(`am force-stop ${PKG}`); sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`); await wait(6000); }
  return true;
}
// LOOKING (temporary, 27 Dec 2026): the second harmonium key is not heard on a slow emulator. Holds keys on one page and tells
// what the phone and the player did.
if (process.env.LOOKING === '1') {
  const told = [];
  const pix = (x, y) => { const o = adb('shell', `screencap /sdcard/s.raw; W=$(od -An -tu4 -N4 /sdcard/s.raw | tr -d ' '); od -An -tu1 -j $((16 + (${y} * W + ${x}) * 4)) -N4 /sdcard/s.raw`).trim().replace(/\s+/g, ','); return o; };
  const hold = (b, at, name) => {
    const x = Math.round(b[0] + (b[2] - b[0]) * at), y = Math.round(b[1] + (b[3] - b[1]) * 0.85), pid = alive();
    const players = () => sh(`dumpsys audio | grep '/${pid} '`).split('\n').map((l) => `${(l.match(/piid:(\d+)/) || [])[1]}:${(l.match(/state:(\w+)/) || [])[1]}`).filter((l) => !/undefined/.test(l)).join(' ');
    const count = () => { const p = players(); return `${p.split(' ').length} (${['started', 'paused', 'stopped', 'idle'].map((w) => `${w} ${(p.match(new RegExp(`:${w}`, 'g')) || []).length}`).join(' ')}) playing: ${p.split(' ').filter((x) => /started/.test(x)).join(' ')}`; };
    adb('logcat', '-c'); const before = pix(x, y), had = count();
    sh(`input motionevent DOWN ${x} ${y}`);
    let heard = -1; const t = Date.now();
    while (Date.now() - t < 9000) { if (/:started/.test(players())) { heard = Date.now() - t; break; } }
    const during = pix(x, y), now = `${count()}`; adb('shell', 'sleep 1.5'); const later = count();
    sh(`input motionevent UP ${x} ${y}`);
    let quiet = -1; const u = Date.now();
    while (Date.now() - u < 6000) { if (!/:started/.test(players())) { quiet = Date.now() - u; break; } }
    const log = adb('logcat', '-d', `--pid=${pid}`).split('\n').filter((l) => !/OpenGLRenderer|Choreographer|MediaSession|HWUI|Gralloc|EGL/.test(l) && l.length > 34).map((l) => `${l.slice(9, 18)} ${l.slice(31)}`);
    told.push(`${name} key ${at}: heard ${heard} ms, quiet ${quiet} ms, key colour ${before} -> ${during}, sounds before: ${had}, while held: ${now}, 2 s later: ${later}${heard < 0 || !/started/.test(later) ? `; log: ${log.slice(0, 14).join(' // ').slice(0, 1500)}` : ''}`);
    console.log(told.at(-1));
  };
  const go2 = async (path, name) => { sh(`am start -W -a android.intent.action.VIEW -d 'sangatsaathi://${path}' ${PKG}`); await wait(6000); words(); const b = bounds(/^Harmonium keyboard/); if (!b) { told.push(`${name}: no keyboard`); return; } for (const at of [0.3, 0.6, 0.3, 0.6, 0.45, 0.8, 0.1]) hold(b, at, name); };
  told.length = 0;
  const colours = (x, y) => pix(x, y);
  const quick = async (path, name) => {
    sh(`am start -W -a android.intent.action.VIEW -d 'sangatsaathi://${path}' ${PKG}`); await wait(6000); words(); const b = bounds(/^Harmonium keyboard/); if (!b) { told.push(`${name}: no keyboard`); return; }
    for (let i = 0; i < 6; i++) told.push(`${name} holdKeys ${i + 1}: ${holdKeys(b).join(' and ')}`);
    const X = (at) => Math.round(b[0] + (b[2] - b[0]) * at), y = Math.round(b[1] + (b[3] - b[1]) * 0.85), pid = alive();
    const on = `dumpsys audio | grep '/${pid} ' | grep 'state:started' | sed 's/.*piid:\\([0-9]*\\).*/\\1/' | tr '\\n' ','`;
    for (const gap of [0, 0, 0.1, 0.3, 0.6]) {
      adb('logcat', '-c');
      const said = sh(`input motionevent DOWN ${X(0.3)} ${y}; sleep 1; input motionevent UP ${X(0.3)} ${y}; sleep ${gap}; input motionevent DOWN ${X(0.6)} ${y}; for i in 1 2 3 4 5 6; do echo "[$(${on})]"; sleep 0.4; done`).replace(/\n/g, ' ');
      const c = colours(X(0.6), y); sh(`input motionevent UP ${X(0.6)} ${y}`);
      const log = adb('logcat', '-d', `--pid=${pid}`).split('\n').filter((l) => /AudioTrack|Exo|Media|Focus|ReactNativeJS/.test(l) && l.length > 34).map((l) => `${l.slice(9, 18)} ${l.slice(31, 130)}`);
      told.push(`${name} gap ${gap}: ${said}; key colour ${c}; ${log.slice(0, 6).join(' // ')}`); await wait(1500);
    }
  };
  await quick('harmonium/instrument', 'quick'); await quick('harmonium/step?id=what', 'quick step'); await quick('harmonium/instrument', 'quick again');
  const all = told.join('\n'); for (let i = 0; i < 9 && i * 3700 < all.length; i++) console.log(`::notice title=Looking ${i + 1}::${all.slice(i * 3700, (i + 1) * 3700).replace(/%/g, '%25').replace(/\n/g, '%0A')}`);
  process.exit(1);
}
let go = true;
const open = async (paths) => { for (const path of paths) go = go && await visit(path.split('?')[0], path, CHOSEN_GURBANI.test(path) ? twoLetters : null, true); };
await open(CHOSEN.filter((p) => p.startsWith('harmonium/')));
for (const f of files) {
  if (LEFT_OUT[f]) { console.log(`--    ${f}  (${LEFT_OUT[f]})`); continue; }
  go = go && await visit(f, (WITH[f] || f).replace(/^\(tabs\)\//, '').replace(/(^|\/)index$/, ''), SINGLE.has(f) ? manyLetters : GURBANI.has(f) ? twoLetters : null, false);
}
await open(CHOSEN.filter((p) => !p.startsWith('harmonium/')));
console.log(`--    memory at the end: ${(sh(`dumpsys meminfo ${PKG}`).match(/TOTAL PSS:\s*(\d+)/) || [])[1]} KB`);
writeFileSync(join(out, 'crash.txt'), adb('logcat', '-d', '-b', 'crash'));
writeFileSync(join(out, 'logcat.txt'), adb('logcat', '-d'));
const js = adb('logcat', '-d').split('\n').filter((l) => /ReactNativeJS/.test(l) && / E /.test(l)).map((l) => l.replace(/^.*ReactNativeJS\s*:?\s*/, ''));
console.log(`errors the app wrote to the log (${js.length}): ${[...new Set(js)].slice(0, 12).join(' // ').slice(0, 1500)}`);
const slow = adb('logcat', '-d').split('\n').filter((l) => l.includes(`ANR in ${PKG}`)).length;
if (slow || ownStuck) { bad++; console.log(`FAIL  the app did not answer ${Math.max(slow, ownStuck)} times`); }
console.log(bad ? `\n${bad} pages failed of ${rows.length}` : `\nAll ${rows.length} pages opened`);
process.exit(bad ? 1 : 0);
