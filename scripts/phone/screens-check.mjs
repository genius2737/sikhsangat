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
const WAITS = new Set(['about-sikhism', 'historic-gurdwaras', 'personalities', 'sangrand', 'ask']);
const GURBANI = new Set(['bani/[id]', 'hukamnama', 'daily-hukamnama', 'daily-quote', 'sggs', '(tabs)/nitnem', 'learn/letters']);
const files = readdirSync(new URL('routes', ROOT), { recursive: true }).map((f) => String(f).replace(/\\/g, '/')).filter((f) => f.endsWith('.tsx')).map((f) => f.slice(0, -4)).sort();

const plain = (s) => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, '&');
let said = ''; // what the phone answered when it was asked to read the screen
function words() {
  said = sh('rm -f /sdcard/ui.xml; uiautomator dump /sdcard/ui.xml').trim();
  const xml = sh('cat /sdcard/ui.xml');
  if (!xml.includes(`package="${PKG}"`)) said += ` | on the screen: ${[...new Set([...xml.matchAll(/ package="([^"]*)"/g)].map((m) => m[1]))].join(' ')} ${plain([...xml.matchAll(/ text="([^"]+)"/g)].map((m) => m[1]).join(' / ')).slice(0, 200)}`;
  return [...xml.matchAll(/<node ([^>]*?)\/?>/g)].filter((m) => m[1].includes(`package="${PKG}"`)).map((m) => plain((m[1].match(/ text="([^"]*)"/) || [0, ''])[1] || (m[1].match(/content-desc="([^"]*)"/) || [0, ''])[1])).filter(Boolean);
}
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

let opened = 0;
for (const f of files) {
  if (LEFT_OUT[f]) { console.log(`--    ${f}  (${LEFT_OUT[f]})`); continue; }
  const path = (WITH[f] || f).replace(/^\(tabs\)\//, '').replace(/(^|\/)index$/, '');
  // Nobody has a hundred pages open behind each other: the app starts again after every ten.
  if (++opened % 10 === 0) { sh(`am force-stop ${PKG}`); sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`); await wait(6000); }
  const before = crashes().length;
  sh(`am start -W -a android.intent.action.VIEW -d 'sangatsaathi://${path}' ${PKG}`);
  let w = [], text = '', off = false;
  const need = GURBANI.has(f), has = () => w.some((x) => /[\u0A00-\u0A7F]{2}/.test(x));
  for (let i = 0; i < (need ? 9 : 5); i++) { await wait(1500); w = words(); text = w.join(' | '); off = /is not switched on in this version/.test(text); if (w.length >= (off ? 1 : 3) && (!need || has()) && i > 0) break; }
  try { writeFileSync(join(out, `${f.replace(/\W+/g, '-')}.png`), execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28, timeout: 60000 })); } catch {}
  const fell = crashes().length > before || !alive();
  const not = (off && !WAITS.has(f)) || /could not be loaded|Unmatched Route/.test(text);
  if (!w.length && looked++ < 3) see(`${f}: ${said} | ${sh('dumpsys window').match(/mCurrentFocus=.*/)?.[0]} | events: ${events()}`);
  say(!fell && !not && w.length >= (off ? 1 : 3) && (!need || has()), `/${path}`, fell ? `the app closed: ${crashes().slice(before, before + 4).join(' ')}` : `${off ? 'waits for approval, ' : ''}${w.length} words${need ? (has() ? ', Gurmukhi shown' : ', NO Gurmukhi') : ''}: ${text}`);
  if (looked >= 4 && !rows.some((x) => x[0])) { console.log('FAIL  none of the first pages could be read: the rest is not opened'); bad++; break; }
  if (fell) { sh(`am force-stop ${PKG}`); sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`); await wait(6000); }
}
writeFileSync(join(out, 'crash.txt'), adb('logcat', '-d', '-b', 'crash'));
writeFileSync(join(out, 'logcat.txt'), adb('logcat', '-d'));
const js = adb('logcat', '-d').split('\n').filter((l) => /ReactNativeJS/.test(l) && / E /.test(l)).map((l) => l.replace(/^.*ReactNativeJS\s*:?\s*/, ''));
console.log(`errors the app wrote to the log (${js.length}): ${[...new Set(js)].slice(0, 12).join(' // ').slice(0, 1500)}`);
console.log(bad ? `\n${bad} pages failed of ${rows.length}` : `\nAll ${rows.length} pages opened`);
process.exit(bad ? 1 : 0);
