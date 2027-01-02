// The Android app on an emulator, driven the way a person uses it (.github/workflows/phone-build.yml): does it start, are
// Next and Previous on the lock screen and in the notification, does Sankat Mochan go on sounding when How loud is changed,
// does the background voice start, give way and stop, and does the Gurbani alarm warn when the phone does not allow exact
// alarms. Needs adb, one running emulator and the server of scripts/phone/standin.mjs.
// Run: node scripts/phone/emulator-check.mjs <apk> <folder for screenshots and logs>
// Each check prints ok or FAIL; one FAIL makes the run red, and the rest still runs.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [apk, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const PKG = 'com.sangatsaathi.app';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const adb = (...a) => { try { return execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000 }); } catch (e) { return `${e.stdout || ''}${e.stderr || ''}`; } };
const sh = (cmd) => adb('shell', cmd);
const SDK = Number(sh('getprop ro.build.version.sdk'));

let bad = 0, shots = 0;
const say = (good, name, more = '') => {
  if (!good) bad++;
  console.log(`${good ? 'ok  ' : 'FAIL'}  ${name}${more ? `  [${more}]` : ''}`);
  if (!good) console.log(`::error title=Android ${SDK}::${name} ${more.replace(/\s+/g, ' ').slice(0, 300)}`);
  return good;
};
const save = (name, text) => writeFileSync(join(out, name), text);
// Into the run's own log as well, folded, so a failure can be read without the files.
const tell = (name, text) => console.log(`::group::${name}\n${String(text).slice(0, 9000)}\n::endgroup::`);
// And a line that is shown on the run's page whole ("scr" lines), for what a failure needs to be understood.
const note = (name, text) => console.log(`scr   ${name}: ${String(text).replace(/\s+/g, ' ').slice(0, 2200)}`);
function shot(name) {
  try { writeFileSync(join(out, `${String(++shots).padStart(2, '0')}-${name}.png`), execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28, timeout: 60000 })); } catch {}
}
async function until(test, ms = 15000, step = 700) {
  const end = Date.now() + ms;
  for (;;) { const v = await test(); if (v || Date.now() > end) return v; await wait(step); }
}

// ---- the screen, as a screen reader hears it ----
const plain = (s) => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, '&');
// "Pixel Launcher isn't responding": the slow emulator's own programs, whose message stands over the app. Wait is pressed, as a
// person would. The same message about the app itself is a fault.
let waits = 0, ownStuck = 0, renewed = false;
// The phone's own home screen can hang for a whole run. After 20 messages it is ended once, and the phone starts it anew.
function renewHome() {
  renewed = true; waits = 0;
  const app = (sh('cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.HOME').match(/^([\w.]+)\/\S+\s*$/m) || [])[1];
  console.log(`the home screen is started anew: ${app}`);
  if (app && app !== PKG) sh(`am force-stop ${app}`);
}
function stuck(xml) {
  const who = xml.match(/text="([^"]*) (?:isn(?:'|&apos;|’)t responding|keeps stopping|has stopped)/)?.[1], b = xml.match(/text="Wait"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/)?.slice(1).map(Number);
  if (!who) return false;
  if (++waits > 20) { if (renewed || !/Launcher/i.test(who)) return false; renewHome(); }
  console.log(`the phone says: ${who} does not answer`);
  if (/Sangat Saathi/.test(who)) ownStuck++;
  if (b) sh(`input tap ${(b[0] + b[2]) / 2} ${(b[1] + b[3]) / 2}`); else sh('input keyevent KEYCODE_BACK');
  sh('sleep 2');
  return true;
}
function nodes() {
  for (let i = 0; i < 4; i++) {
    sh('rm -f /sdcard/ui.xml; uiautomator dump /sdcard/ui.xml');
    const xml = sh('cat /sdcard/ui.xml');
    if (!xml.includes('<hierarchy')) continue;
    if (stuck(xml)) { i--; continue; }
    return [...xml.matchAll(/<node ([^>]*?)\/?>/g)].map((m) => {
      const at = Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((x) => [x[1], plain(x[2])]));
      const b = (at.bounds || '').match(/\d+/g)?.map(Number) || [0, 0, 0, 0];
      return { text: at.text || '', desc: at['content-desc'] || '', on: at.checked === 'true', pkg: at.package, box: /EditText/.test(at.class || ''), clickable: at.clickable === 'true', enabled: at.enabled === 'true', b, x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, h: b[3] - b[1] };
    });
  }
  return [];
}
const hits = (n, what) => (what instanceof RegExp ? what.test(n.text) || what.test(n.desc) : n.text === what || n.desc === what);
const [W, H] = (sh('wm size').match(/(\d+)x(\d+)/) || [0, 1080, 2400]).slice(1).map(Number);
const find = (what, list = nodes()) => { const all = list.filter((n) => hits(n, what) && n.h > 0); return all.find((n) => n.clickable) || all[0]; };
const seen = (what, ms = 15000) => until(() => find(what), ms);
// One pull of the page upwards (to see further down), as a thumb does it: beside a text box, not starting on one.
function pull(list = []) {
  const on = (y) => list.some((n) => n.box && W / 2 > n.b[0] && W / 2 < n.b[2] && y > n.b[1] - 12 && y < n.b[3] + 12);
  const from = [0.7, 0.62, 0.76, 0.55].map((f) => Math.round(H * f)).find((y) => !on(y)) || Math.round(H * 0.7);
  sh(`input swipe ${W / 2} ${from} ${W / 2} ${from - Math.round(H * 0.35)} 500`);
}
// Looks for it down the page, then from the top. Kept away from the edges, where a bar may lie over it.
async function look(what, pages = 8) {
  const well = (n) => n && n.y > H * 0.14 && n.y < H * 0.78;
  let n = await seen(what, 4000), l = nodes();
  for (const pass of [1, 2]) {
    if (pass === 2) { if (n) return n; for (let i = 0; i < 6; i++) sh(`input swipe ${W / 2} ${H * 0.3} ${W / 2} ${H * 0.75} 120`); await wait(1000); l = nodes(); n = find(what, l); }
    let was = '';
    for (let i = 0; i < pages && !well(n); i++) {
      if (n && n.y <= H * 0.14) sh(`input swipe ${W / 2} ${H * 0.4} ${W / 2} ${H * 0.6} 400`); else pull(l);
      await wait(900);
      l = nodes(); n = find(what, l);
      if (!l.length) continue; // the screen was moving and could not be read: not the end of the page
      const now = l.map((x) => `${x.text}${x.y}`).join(); if (now === was) break; was = now; // the end of the page
    }
  }
  return n;
}
const press = (n) => sh(`input tap ${Math.round(n.x)} ${Math.round(n.y)}`);
// "Very high sound": what a person has to know about the silent sound stands before it the first time it is chosen, anywhere in the app,
// and never again after "I understand" (src/silent/Warning.tsx, 31 December 2026). Silent is chosen only once that is pressed, so a
// check that went on without it listened to the ordinary voice. Gives the button of that first time.
let warned = false;
async function silentWarning(where) {
  const yes = await seen(/^I understand$/, warned ? 2500 : 10000);
  if (warned) { say(!yes, `${where}: what to know about the silent sound is not asked again`); if (yes) { press(yes); await wait(1500); } return undefined; }
  const l = nodes();
  say(!!yes && !!find(/^Very high sound/, l) && !!find(/^Cancel$/, l), `${where}: the first time, it says what to know, with I understand and Cancel`, l.map((x) => x.text || x.desc).filter(Boolean).join(' | ').slice(0, 280));
  shot('silent-warning'); warned = !!yes;
  return yes;
}
async function tap(what, pages = 8) {
  const n = await look(what, pages);
  if (!n) { say(false, `there is ${what} to press`, nodes().map((x) => x.text || x.desc).filter(Boolean).join(' | ').slice(0, 280)); shot('not-found'); const l = nodes().filter((x) => x.text || x.desc); tell('the screen', l.map((x) => `${x.text} | ${x.desc} | ${x.b}`).join('\n')); console.log(`scr   ${l.map((x) => `${x.text || x.desc}@${x.b[1]}`).join(' | ').slice(0, 1800)}`); return false; }
  press(n); await wait(1200); return true;
}
const open = async (path) => { sh(`am start -W -a android.intent.action.VIEW -d 'sangatsaathi://${path}' ${PKG}`); await wait(3000); };
const home = async () => { sh('input keyevent KEYCODE_HOME'); await wait(1500); };
const front = () => (sh('dumpsys activity activities').match(/(?:topResumedActivity|mResumedActivity|ResumedActivity)[=:].*/) || [''])[0].includes(PKG);

// ---- what the phone knows about the sound ----
const NEXT = 32n, PREV = 16n, FORWARD = 64n, BACK = 8n;
function sessions() {
  const text = sh('dumpsys media_session');
  return text.split(/\n(?=    \S.*\(userId=\d+\))/).slice(1).filter((s) => s.includes(`package=${PKG}`)).map((s) => {
    const actions = BigInt((s.match(/actions=(\d+)/) || [0, 0])[1]);
    const state = (s.match(/state=PlaybackState \{state=(\w+)/) || [0, ''])[1];
    return {
      raw: s, name: s.trim().split('\n')[0], voice: s.includes('SangatBgVoice'), active: /active=true/.test(s),
      playing: state === 'PLAYING' || state === '3', state: { 0: 'NONE', 1: 'STOPPED', 2: 'PAUSED', 3: 'PLAYING', 6: 'BUFFERING' }[state] || state,
      at: Number((s.match(/state=PlaybackState \{[^}]*?position=(\d+)/) || [0, -1])[1]) / 1000, // where it was when it last told the phone
      title: (s.match(/description=([^,\n]*)/) || [0, ''])[1], next: !!(actions & NEXT), previous: !!(actions & PREV), seconds: !!(actions & (FORWARD | BACK)) || /SEEK_(FORWARD|BACKWARD)/i.test(s),
    };
  });
}
// expo-audio makes an empty session for every player the app has; the one on the phone's screen is the one with a title.
const shown = () => sessions().filter((s) => s.title && !/^(null)?$/.test(s.title) && !['', 'NONE', '0'].includes(s.state) && !s.voice);
const kirtan = () => shown()[0];
const plays = () => { const k = kirtan(); return !!k && k.playing; }, quiet = () => { const k = kirtan(); return !!k && !k.playing; }; // one look each: between two looks the track can change
const voice = () => sessions().find((s) => s.voice);
const show = (s) => (s ? `${s.title || '-'} ${s.state} next=${s.next} previous=${s.previous}` : 'no session');
// A key of a headset or a car. Android 12's own test command does not reach the app, so there it is a real key press.
const KEYS = { play: 126, pause: 127, next: 87, previous: 88 };
const key = (k) => sh(SDK >= 33 ? `cmd media_session dispatch ${k}` : `input keyevent ${KEYS[k]}`);
// Previous goes to the start of a track that has played more than 3 seconds, and to the one before it when pressed again.
// By the track's own place, not by a fixed wait: on a busy Android 16 emulator a track that had just come was not yet 3 seconds in after four
// seconds, so the first press went back one track already and the second one too far (run 53342721220).
function place() {
  const m = kirtan()?.raw.match(/state=PlaybackState \{[^}]*?[ ,{]position=(-?\d+)[^}]*?[ ,{]speed=([\d.]+)[^}]*?[ ,{]updated=(\d+)/);
  return m ? (Number(m[1]) + Math.max(0, Number(sh('cat /proc/uptime').split(' ')[0]) * 1000 - Number(m[3])) * Number(m[2])) / 1000 : 0;
}
const back = async () => { await wait(4000); await until(() => place() > 4, 12000); key('previous'); await wait(1000); key('previous'); };
const service = (name) => { const t = sh(`dumpsys activity services ${PKG}`); const at = t.indexOf(name); return at < 0 ? '' : t.slice(at, at + 2500); };
const inFront = (name) => /isForeground=true/.test(service(name));
const notes = () => sh('dumpsys notification --noredact').split(/\n(?=    NotificationRecord\()/).filter((n) => n.includes(`pkg=${PKG}`) && n.includes('NotificationRecord('));
const dies = () => adb('logcat', '-d', '-b', 'crash').split('\n').filter((l) => l.includes(PKG) || /FATAL|Exception/.test(l));
const alive = () => sh(`pidof ${PKG}`).trim();

// Somebody calls. The phone rings when mCallState is 1.
async function ring() {
  const said = adb('emu', 'gsm', 'call', '5550100').trim();
  const rings = await until(() => /mCallState=1/.test(sh('dumpsys telephony.registry')), 8000);
  console.log(`the phone ${rings ? 'rings' : 'does not ring'} (${said})`);
  return rings;
}
const focus = () => { const t = sh('dumpsys audio'); const at = t.indexOf('Audio Focus stack'); return t.slice(at, at + 2500).split(/\n\s*(?:Multi Audio Focus|Stream volumes)/)[0]; };
const holds = () => new RegExp(`source:.*pack: ${PKG}`).test(focus()); // the app was given the phone's sound, so it hears of a call

const KIRTAN_ASKED = new RegExp(`source:.*pack: ${PKG.replaceAll('.', '\\.')}.*gain: GAIN_TRANSIENT`);

async function part(name, f) {
  console.log(`\n== ${name}`);
  try { await f(); } catch (e) { say(false, name, String(e && e.stack || e)); }
  shot(name.replace(/\W+/g, '-').toLowerCase());
}

console.log(`Android ${sh('getprop ro.build.version.release').trim()} (API ${SDK}), ${W}x${H}`);
adb('reverse', 'tcp:8790', 'tcp:8790');
sh('settings put global window_animation_scale 0; settings put global transition_animation_scale 0; settings put global animator_duration_scale 1');
sh('settings put secure lock_screen_show_notifications 1; settings put secure lock_screen_allow_private_notifications 1');
sh('svc power stayon true; input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard');
adb('logcat', '-c'); adb('logcat', '-G', '16M');

await part('The app starts', async () => {
  say(/Success/.test(adb('install', '-r', apk)), 'the APK installs');
  if (SDK >= 33) sh(`pm grant ${PKG} android.permission.POST_NOTIFICATIONS`);
  await wait(5000); nodes(); // a new emulator is busy with itself at first
  sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
  const n = await until(() => { const l = nodes().filter((x) => x.pkg === PKG && (x.text || x.desc)); return l.length > 8 ? l : null; }, 60000);
  say(!!n, 'the home screen has words on it', (n || []).map((x) => x.text).filter(Boolean).slice(0, 12).join(' | '));
  say(!!alive() && !dies().length, 'nothing crashed', dies().slice(0, 6).join(' '));
  save('manifest.txt', sh(`dumpsys package ${PKG}`));
});

await part('A kirtan list plays', async () => {
  await open('kirtan-library');
  await seen(/^Play: Test tone/, 60000); // the first time the list comes from the server, slowly on a new emulator
  await tap(/^See all recordings/, 20); // under the first few; before 29 Dec 2026 a tile
  await tap(/^Play: Test tone 1$/);
  const s = await until(() => { const k = kirtan(); return k && k.playing && k.next ? k : null; }, 30000);
  save('media-first.txt', sh('dumpsys media_session'));
  say(!!s && s.title === 'Test tone 1', 'the first one plays, with its title on the phone', show(kirtan()));
  say(!!s && s.next && !s.previous, 'it has Next and no Previous', show(kirtan()));
  say(shown().length === 1, 'one player, not two', sessions().map((x) => `${x.name.split(' ')[0]} ${show(x)}`).join('; '));
  // A key of a headset can reach an empty session of another player of the app instead of this one (IdleSessions.kt).
  say(!!(await until(() => { const l = sessions(); return !!l.length && !l.some((x) => /ExpoAudioBasicMediaSession/.test(x.name)); }, 5000)), 'no empty session that could catch a key', sessions().map((x) => x.name.split(' ')[0]).join('; '));
  say(inFront('AudioControlsService'), "expo-audio's playback service runs in front");
  say(notes().some((n) => /MediaStyle/.test(n)), 'the notification is there', String(notes().length));
});

// Next and Previous as a headset or a car sends them.
await part('Headset keys', async () => {
  if (SDK < 33) { tell("the phone's test command", sh('cmd media_session dispatch next')); await wait(2000); console.log(`after it: ${show(kirtan())}`); if (kirtan()?.title !== 'Test tone 1') { await back(); await wait(2500); } }
  key('next');
  let s = await until(() => { const k = kirtan(); return k && k.playing && k.title === 'Test tone 2' && k.previous ? k : null; });
  save('media-second.txt', sh('dumpsys media_session'));
  if (!say(!!s && s.next && s.previous, 'Next goes to the second, which has both buttons', show(kirtan()))) {
    tell('media_session', sh('dumpsys media_session')); tell('its log', adb('logcat', '-d', '-t', '3000').split('\n').filter((l) => /MediaSession|media_session|SangatTrack|MediaKey|MediaButton/i.test(l)).slice(-60).join('\n'));
  }
  key('next');
  s = await until(() => { const k = kirtan(); return k && k.playing && k.title === 'Test tone 3' && !k.next ? k : null; });
  if (!say(!!s && !s.next && s.previous, 'the last one has Previous and no Next', show(kirtan()))) note('the phone about it', `${focus()} ${adb('logcat', '-d', '-t', '4000').split('\n').filter((l) => /MediaFocusControl|AudioTrack|ExoPlayer|ReactNativeJS|SangatTrackButtons/.test(l)).slice(-25).map((l) => l.slice(6, 190)).join(' / ')}`);
  await back();
  s = await until(() => { const k = kirtan(); return k && k.playing && k.title === 'Test tone 2' ? k : null; });
  say(!!s, 'Previous goes back to the second', show(kirtan()));
  key('pause');
  if (!say(!!(await until(() => { const k = kirtan(); return !!k?.state && !k.playing; })), 'Pause pauses', show(kirtan()))) {
    note('after the Pause', adb('logcat', '-d', '-t', '4000').split('\n').filter((l) => /MediaSession|SangatTrack|MediaButton|MediaFocusControl/i.test(l)).slice(-25).map((l) => l.slice(6)).join(' / '));
    note('the sessions', sessions().map((x) => `${x.name} ${show(x)} active=${x.active}`).join('; '));
  }
  // Pause pressed at the very start of a track, where it was once undone (29 December 2026).
  // It stays: nothing of the app plays 2.5 seconds later, and Play goes on with that same track. Android 16 sometimes closes its
  // own media card right after such a Pause (its log: "MediaSessionRecord:stop" from systemui); the session then says NONE
  // instead of PAUSED, and is just as quiet.
  const early = [];
  for (let i = 0; i < 4; i++) {
    const to = i % 2 ? 'Test tone 2' : 'Test tone 3';
    if (i % 2) await back(); else key('next');
    const began = await until(() => { const k = kirtan(); return !!k && k.playing && k.title === to; }, 15000, 50);
    key('pause'); await wait(2500);
    const after = sessions().filter((x) => x.title && !x.voice), still = sessions().some((x) => x.playing);
    key('play');
    const again = await until(() => { const k = kirtan(); return !!k && k.playing && k.title === to; });
    early.push({ good: !!began && !still && !!again, said: `${to}: ${began ? '' : 'did not start, '}${after.map((x) => x.state).join('+') || 'no session'}${again ? '' : ', Play did not go on'}` });
  }
  say(early.every((x) => x.good), 'Pause at the very start of a track stays, four times', `${early.map((x) => x.said).join('; ')} | ${show(kirtan())}`);
  if (!early.every((x) => x.good)) note('who got the keys', adb('logcat', '-d').split('\n').filter((l) => /MediaSessionService: (Media button session|Sending KeyEvent \{ action=ACTION_DOWN)|SangatTrackButtons/.test(l)).slice(-45).map((l) => l.slice(6, 170)).join(' / '));
  // Play the moment after Pause, five times: once a late report of that Pause stopped it again (31 December 2026).
  const quick = [];
  for (let i = 0; i < 5; i++) { key('pause'); await until(quiet); key('play'); quick.push(!!(await until(() => kirtan()?.playing))); await wait(1500); }
  say(quick.every(Boolean) && kirtan()?.playing, 'Play plays again', `${quick.join()} ${show(kirtan())}`);
});

const NEXT_WORDS = /^(Next|Next track|Seek to next item|Next song|Skip to next)$/i, PREV_WORDS = /^(Previous|Previous track|Seek to previous item|Previous song|Skip to previous)$/i;
await part('The notification', async () => {
  await back(); await wait(2500);
  key('pause'); await wait(1500); // the screen reader's view needs a quiet screen
  await home(); sh('cmd statusbar expand-notifications'); await wait(2500);
  shot('notification-paused');
  const list = nodes();
  save('notification-ui.txt', list.map((n) => `${n.pkg} ${n.text} | ${n.desc} | ${n.b} ${n.enabled}`).join('\n'));
  save('notification.txt', notes().join('\n\n'));
  const before = kirtan();
  const n = find(NEXT_WORDS, list);
  say(!!n, 'the notification has a Next button', list.filter((x) => x.pkg?.includes('systemui')).map((x) => x.desc || x.text).filter(Boolean).join(' | '));
  if (n) {
    press(n);
    const s = await until(() => { const k = kirtan(); return k && k.title !== before?.title ? k : null; });
    say(!!s, 'pressing it plays the next one', `${show(before)} -> ${show(kirtan())}`);
    await wait(2500); shot('notification-playing');
    if (SDK <= 32) save('notification-old.txt', notes().join('\n\n'));
  }
  sh('cmd statusbar collapse');
});

await part('The lock screen, and a track that ends by itself', async () => {
  // To the second (40 seconds long), then the screen goes off.
  for (let i = 0; i < 4 && kirtan()?.title !== 'Test tone 2'; i++) { if (kirtan()?.title === 'Test tone 1') key('next'); else await back(); await wait(2500); }
  if (!kirtan()?.playing) key('play');
  sh('svc power stayon false; locksettings set-disabled false; input keyevent KEYCODE_SLEEP');
  const s = await until(() => { const k = kirtan(); return k && k.playing && k.title === 'Test tone 3' ? k : null; }, 70000, 2000);
  say(!!s, 'with the screen off the next one starts when a track ends', show(kirtan()));
  sh('input keyevent KEYCODE_WAKEUP'); await wait(2500); shot('lock-screen');
  // Three times over: it failed once in three runs, so one try says little. In between, the same second track is skipped again.
  const presses = [], went = [];
  for (let i = 0; i < 3; i++) {
    if (i) { key('next'); await until(() => { const k = kirtan(); return !!k && k.playing && k.title === 'Test tone 3'; }); }
    await wait(4000); presses.push(`${kirtan()?.title} at ${kirtan()?.at}`); key('previous'); await wait(1000); presses.push(`${kirtan()?.title} at ${kirtan()?.at}`); key('previous'); await wait(3000);
    presses.push(`${kirtan()?.title} at ${kirtan()?.at}`); went.push(kirtan()?.title === 'Test tone 2' && !!kirtan()?.playing);
  }
  if (!say(went.every(Boolean), 'Previous works while the phone is locked, three times', `${went.join()} ${show(kirtan())}`)) note('before, between and after the presses', `${presses.join(', ')}; the app got: ${adb('logcat', '-d', '-s', 'SangatTrackButtons:I').split('\n').filter((l) => /previous|next/.test(l)).slice(-10).map((l) => `${l.slice(6, 18)} ${l.split(': ').pop()}`).join(', ')}`);
  key('pause'); await wait(1500);
  const l = nodes();
  save('lock-ui.txt', l.map((n) => `${n.pkg} ${n.text} | ${n.desc} | ${n.b}`).join('\n'));
  tell('the lock screen', l.filter((x) => x.text || x.desc).map((x) => `${x.text} | ${x.desc} | ${x.b}`).join('\n'));
  say(!!find(NEXT_WORDS, l) && !!find(PREV_WORDS, l), 'the lock screen shows Next and Previous', l.map((x) => x.desc || x.text).filter(Boolean).join(' | ').slice(0, 300));
  key('play');
  sh('svc power stayon true; input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard'); await wait(1500);
});

await part('A phone call during kirtan', async () => {
  if (!kirtan()?.playing) { key('play'); await wait(1500); }
  say(!!(await until(holds, 5000)), 'the phone was asked for the sound', show(kirtan()));
  // A jump: more than 3 seconds in, Previous goes to the start of the same track. The player loads for a moment and goes on.
  await wait(4500); const same = kirtan()?.title; key('previous'); await wait(3000);
  if (!say(!!(await until(() => { const k = kirtan(); return !!k && k.playing && k.title === same; }, 5000)) && !!(await until(holds, 5000)), 'and still is after a jump inside the track', show(kirtan()))) note('audio focus', focus());
  const before = focus(), rings = await ring();
  if (!say(!!(await until(quiet, 12000)), 'kirtan stops for a call', `${show(kirtan())}${rings ? '' : '; the phone did not ring'}`)) { note('audio focus before the call', before); note('and now', focus()); }
  shot('call');
  adb('emu', 'gsm', 'cancel', '5550100'); await wait(2500);
  if (!kirtan()?.playing) key('play');
  say(!!(await until(() => kirtan()?.playing)), 'after the call Play works', show(kirtan()));
  const was = kirtan()?.title;
  if (kirtan()?.next) key('next'); else await back();
  say(!!(await until(() => { const k = kirtan(); return !!k && k.title !== was && k.playing; })), 'and Next or Previous too', `${was} -> ${show(kirtan())}`);
  key('pause'); await wait(1000);
});

// A recording that is in no list: expo-audio's own buttons, and a call stops it too after Play on the lock screen.
await part('One recording on its own', async () => {
  await open(`library/album?artist=test-alone&name=${encodeURIComponent('Test Alone')}&album=${encodeURIComponent('Album of one')}`);
  await tap(/^Play:? Test tone alone$/);
  const s = await until(() => { const k = kirtan(); return k && k.playing && k.title === 'Test tone alone' ? k : null; }, 30000);
  if (!say(!!s && !s.next && !s.previous, 'it plays, with no Next and no Previous', show(kirtan()))) return;
  key('pause'); say(!!(await until(() => { const k = kirtan(); return !!k?.state && !k.playing; })), 'Pause pauses it', show(kirtan()));
  key('play'); say(!!(await until(() => kirtan()?.playing)), 'Play plays it again', show(kirtan()));
  // Pause and Play a tenth of a second apart, on a busy phone: the app once took its late word of the Pause for a new one and paused again. Then
  // there is nothing to be asked for, and a call finds it quiet already (31 December 2026 to 3 January 2027; soundHold in trackButtons.ts).
  await wait(2500); if (!say(plays(), 'and it goes on playing', show(kirtan()))) return;
  if (!say(!!(await until(holds, 3000, 250)), 'the phone was asked for the sound')) note('audio focus', focus());
  await ring();
  if (!say(!!(await until(quiet, 12000)), 'it stops for a call', show(kirtan()))) note('audio focus', focus());
  adb('emu', 'gsm', 'cancel', '5550100'); await wait(2500);
  key('pause'); await wait(1000);
});

// How many of the app's own players sound, again and again for so many seconds; `at` is pressed first. Read on the phone itself, in
// one go: a call from here for every look is too slow. A look that the phone did not answer is left out. A dumpsys is read to its end
// first: one cut off can hold up the next.
function hear(seconds, at) {
  const f = '/data/local/tmp/audio.txt', pid = alive();
  if (!pid) return [];
  const t = sh(`${at ? `input tap ${Math.round(at.x)} ${Math.round(at.y)}; ` : ''}date +%s.%N; e=$(($(date +%s) + ${seconds})); while [ $(date +%s) -le $e ]; do dumpsys audio > ${f}; n=$(grep 'state:started' ${f} | grep '/${pid} ' | grep -o 'piid:[0-9]*' | sort -u | wc -l); grep -q 'Audio Focus stack' ${f} && echo "$(date +%s.%N) n=$n"; sleep 0.4; done`);
  const began = parseFloat((t.match(/^\d+\S*/m) || ['0'])[0]);
  return [...t.matchAll(/^(\d+\S*) n=\s*(\d+)/gm)].map((m) => ({ t: parseFloat(m[1]) - began, n: Number(m[2]) }));
}
const told = (l) => l.map((x) => `${x.t.toFixed(1)}s:${x.n}`).join(' ') || 'the phone did not answer';
// The stretches of looks for which `is` holds. A break of up to `join` seconds, or of one slow look, is the recording starting over
// or one source giving way to the next, and does not end a stretch when `join` is given.
function runs(l, is, join = 0) {
  const all = [];
  l.forEach((x, i) => {
    if (!is(x)) return;
    const r = all.at(-1);
    if (r && (i - r.end === 1 || (join && (i - r.end === 2 || x.t - r.to <= join)))) { r.to = x.t; r.end = i; } else all.push({ from: x.t, to: x.t, end: i });
  });
  return all;
}
// The app sounds within 6 seconds and goes on for 4 more, and two of its players never sound together for longer than 2.
function sounding(at, players = 1) {
  let l = hear(11, at);
  // A look in the short break at the end of the recording: is it back?
  if (l.length && l.at(-1).n < players) { const end = l.at(-1).t, more = hear(4); l = l.concat(more.map((x) => ({ ...x, t: x.t + end + 0.5 }))); }
  const r = runs(l, (x) => x.n >= players, 2).at(-1), extra = runs(l, (x) => x.n > players).some((x) => x.to - x.from > 2);
  return { good: !!r && r.end === l.length - 1 && r.from <= 6 && r.to - r.from >= 4 && !extra, said: told(l) };
}
// Within 3 seconds `left` players sound, and it stays so.
function silenced(at, left = 0) {
  const l = hear(8, at), r = runs(l, (x) => x.n === left).at(-1);
  return { good: !!r && r.end === l.length - 1 && r.from <= 3 && r.to - r.from >= 2, said: told(l) };
}

// Sankat Mochan Shabad (docs/RAKHYA.md). The owner's phone, 29 December 2026: the sound stopped when How loud was changed, and the
// person had to go back and start again. Only sound and buttons are checked, not the place in the recording.
await part('Sankat Mochan', async () => {
  const PLAY = /^Repeat \d+ times$/, STOP = /^Stop$/;
  const words = () => nodes().filter((n) => n.pkg === PKG).map((n) => n.text || n.desc).filter(Boolean).join(' | ').slice(0, 280);
  // One row of a dropdown: the box is opened, and the row is pressed at the moment the listening begins.
  const choose = async (box, row, name) => {
    if (!(await tap(new RegExp(`^${box}: `)))) return false;
    const n = await seen(row, 10000);
    if (!n) { say(false, `${name}: the list has it`, words()); sh('input keyevent KEYCODE_BACK'); await wait(1000); return false; }
    // Silent, the first time: the row brings the words to read, and "I understand" is what chooses it.
    let at = n;
    if (row === LOUD.Silent && !warned) { press(n); at = await silentWarning(name); if (!at) return false; }
    const s = sounding(at), good = say(s.good, `${name}: it goes on sounding, one player at a time`, s.said);
    if (!good) { note('its log', sh(`logcat -d --pid=${alive()} -t 300`).split('\n').filter((l) => /ReactNativeJS|Exo|AudioTrack|MediaSession|expo|Exception/i.test(l)).slice(-20).map((l) => l.slice(6)).join(' / ')); note('the sessions', sessions().map((x) => `${x.name.split(' ')[0]} ${show(x)}`).join('; ')); }
    say(!!(await look(STOP)), `${name}: the page still shows Stop`, words());
    return good;
  };
  const start = async (name) => {
    const n = await look(PLAY);
    if (!say(!!n, `${name}: there is Play`, words())) return false;
    const s = sounding(n);
    return say(s.good, `${name}: Play is heard`, s.said);
  };
  const stop = async (name, left = 0) => {
    const n = await look(STOP);
    if (!say(!!n, `${name}: there is Stop`, words())) return;
    const s = silenced(n, left);
    say(s.good, `${name}: Stop ends it within 3 seconds`, s.said);
    say(!!(await look(PLAY)), `${name}: the page shows Play again`, words());
  };
  const LOUD = { Softly: /^Softly, /, 'Very soft': /^Very soft, /, Whisper: /^Whisper, /, Silent: /^Completely silent, /, Aloud: /^Aloud, / }, BARS = /^The voice that is playing now/;

  if (kirtan()?.playing) key('pause');
  await open('rakhya/shabad?id=p1');
  await seen(/^How loud: /, 30000);
  if (await start('Paath')) {
    say(!!(await until(plays, 8000)), 'and the phone has its title', show(kirtan()));
    for (const how of ['Softly', 'Very soft', 'Whisper', 'Silent', 'Aloud', 'Silent', 'Whisper', 'Softly', 'Aloud']) {
      await choose('How loud', LOUD[how], how);
      if (how === 'Silent') { say(!!(await look(BARS)) && !find(/^Getting the silent sound ready$/), 'Silent: the moving bars are there, and it is made', words()); shot('silent-bars'); }
    }
    await choose('Repeat with', /^Kirtan(,|$)/, 'Kirtan in place of Paath');
    await choose('Speed', /^1\.25×, /, 'Another speed');
    await stop('Kirtan');
    if (await start('Kirtan, after Stop')) await stop('Kirtan, the second time');
    // Back to the paath, which repeats for longer than all that follows.
    await tap(/^Repeat with: /); const paath = await seen(/^Paath(,|$)/, 10000); if (paath) { press(paath); await wait(1500); }
  }
  if (await start('Paath, before Silent') && await choose('How loud', LOUD.Silent, 'Silent, to leave the app')) {
    await home();
    sh('svc power stayon false; input keyevent KEYCODE_SLEEP'); await wait(15000);
    const off = sounding();
    say(off.good, 'Silent goes on with the app left and the screen off', off.said);
    sh('svc power stayon true; input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard'); await wait(1500);
    // A call, ringing and then answered: it goes on (owner, 30 Dec 2026), for it never asked the phone for the sound.
    if (await ring()) {
      const rung = sounding(); say(rung.good, 'Silent goes on while the phone rings', rung.said);
      sh('input keyevent KEYCODE_CALL'); await wait(3000);
      const talk = sounding(); say(talk.good, 'and during the call', talk.said);
    }
    adb('emu', 'gsm', 'cancel', '5550100'); await wait(2500);
    const after = sounding(); say(after.good, 'and after it', after.said);
    await open('kirtan-library'); await tap(/^See all recordings/, 20);
    const tone = await look(/^(Play|Pause): Test tone 1$/);
    if (say(!!tone, 'the kirtan list opens', words())) {
      const both = sounding(tone, 2);
      say(both.good && kirtan()?.title === 'Test tone 1', 'a kirtan of the list and Silent sound together', `${both.said}; ${show(kirtan())}`);
      await open('rakhya/shabad?id=p1');
      await stop('Silent, under the kirtan', 1);
      key('pause');
      const none = silenced();
      say(none.good, 'and nothing sounds once the kirtan is paused', none.said);
    }
  }
  await open('rakhya/shabad?id=m5');
  await seen(/^How loud: /, 30000);
  if (await start('A shabad of the Sankat Mochan set')) {
    await choose('How loud', LOUD.Softly, 'Softly, in that shabad');
    await stop('That shabad');
  }
});
// Whatever failed there, nothing of it may sound in the parts that follow.
if (hear(2).some((x) => x.n)) { console.log('the app still sounded: it is started anew'); sh(`am force-stop ${PKG}`); sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`); await wait(8000); }

// The completely silent affirmation, in the phone's own voice: the test line is made and played, and Silent in the background too.
await part('The completely silent affirmation', async () => {
  await open('affirmations/voice'); await tap('Voice');
  await tap(/^How loud: /);
  const n = await seen(/^Completely silent/, 10000);
  if (!say(!!n, 'the choice is there', nodes().map((x) => x.text || x.desc).filter(Boolean).join(' | ').slice(0, 280))) return;
  press(n); await wait(1500);
  const yes = await silentWarning('Completely silent'); if (yes) { press(yes); await wait(1500); }
  if (!say(!!(await seen(/^How loud: Completely silent/, 10000)), 'and it is chosen', nodes().map((x) => x.text || x.desc).filter(Boolean).join(' | ').slice(0, 280))) return;
  const b = await look(/^Test voice$/);
  if (!say(!!b, 'there is Test voice')) return;
  const l = hear(12, b); shot('silent-line');
  say(l.some((x) => x.n === 1) && l.every((x) => x.n <= 1), 'the test line is played by one player', told(l));
  const crash = sh(`logcat -d --pid=${alive()} -t 400`).split('\n').filter((x) => /ERR_SILENT|SilentVoice|TextToSpeech/.test(x)).slice(-8).map((x) => x.slice(6)).join(' / ');
  if (crash) note('the phone about the line', crash);
  // Back to the loudness that is heard, on the page opened anew: the checks after this one are of that voice, which stops for a call.
  await open('affirmations/voice'); if (!(await seen(/^How loud: /, 6000))) await tap('Voice');
  await tap(/^How loud: /, 20); const back = await seen(/^Heard, as set/, 10000); if (back) press(back);
  await wait(1500); say(!!(await seen(/^How loud: Heard, as set/, 10000)), 'and it is heard again');
  // Choosing Completely silent also turned Enable voice on; off again, as it was, for the next part turns it on itself.
  await tap(/^Enable voice/); await wait(800);
  await tap(/^Back to sections/);
});

const SWITCH = /^Positive affirmations/;
// Only the words, no voice: nothing of the affirmations is heard, so a headset's keys are the kirtan's. The words said PLAYING to the
// phone like a player, and as the last to say so they got the Pause, which did nothing (BgVoiceService.kt tellPhone, 2 January 2027).
await part('Only the words of affirmations, over kirtan', async () => {
  await open('kirtan-library'); await tap(/^See all recordings/, 20); await tap(/^(Play|Pause): Test tone 1$/);
  if (!(await until(() => kirtan()?.playing, 8000))) await tap(/^(Play|Pause): Test tone 1$/);
  if (!say(!!(await until(plays, 8000)), 'kirtan plays', show(kirtan()))) return;
  // The switch itself: the page's title has the same words.
  const theSwitch = async () => await until(() => nodes().find((n) => hits(n, SWITCH) && n.clickable && n.h > 0), 10000) || await look(SWITCH);
  await open('affirmations/voice');
  const on = await theSwitch(); if (on) { press(on); await wait(1500); }
  const accept = await seen(/^(I understand|OK|Accept|Continue|I agree|Turn on)/i, 4000);
  if (accept) press(accept);
  if (!say(!!(await until(() => inFront('BgVoiceService'), 12000)), 'the words are on', nodes().map((n) => n.text || n.desc).join(' | ').slice(0, 250))) return;
  await wait(3000);
  const both = () => `${show(kirtan())}; the words: ${show(voice())}`;
  say(!!(await until(plays, 8000)), 'kirtan plays on beside them', both());
  const good = [];
  for (let i = 0; i < 2; i++) { key('pause'); const off = !!(await until(quiet, 8000)); await wait(1500); good.push(off && quiet()); key('play'); good.push(!!(await until(plays, 8000))); await wait(1500); }
  if (!say(good.every(Boolean), 'a headset: Pause stops the kirtan and Play starts it again, twice', `${good.join()} ${both()}`)) note('who got the keys', adb('logcat', '-d').split('\n').filter((l) => /MediaSessionService: (Media button session|Sending KeyEvent \{ action=ACTION_DOWN)/.test(l)).slice(-12).map((l) => l.slice(6, 170)).join(' / '));
  say(!voice() && inFront('BgVoiceService'), 'the words stay on, and ask for no key', both());
  if (!say(!!(await until(holds, 5000, 250)), 'the phone was asked for the sound, so a call stops the kirtan', show(kirtan()))) note('audio focus', focus());
  // Nothing heard at all: Play is still the kirtan's.
  key('pause'); await until(quiet, 8000); await home(); await wait(4000);
  key('play'); say(!!(await until(plays, 8000)), 'with nothing heard, Play goes to the kirtan too', both());
  key('pause'); await until(quiet, 8000);
  // Pressed once it is there and says On: a page that is still coming in takes no press (run 53342721220, Android 12).
  await open('affirmations/voice'); await look(SWITCH);
  const off = (await until(() => { const n = nodes().find((x) => hits(x, SWITCH) && x.clickable && x.h > 0); return n?.on ? n : null; }, 10000)) || await theSwitch(), ran = !!service('BgVoiceService');
  if (off) press(off);
  if (!say(!!off?.on && ran && !!(await until(() => !service('BgVoiceService'), 8000)), 'the switch says On, and Off ends them', `On: ${!!off?.on}; running before: ${ran}`)) {
    const n = nodes().find((x) => hits(x, SWITCH) && x.clickable && x.h > 0);
    note('the switch', `pressed at ${off?.b}; now at ${n?.b} it says ${n?.on ? 'On' : 'Off'}; service ${service('BgVoiceService').slice(0, 300)}`); shot('words-off');
  }
});

await part('The background voice', async () => {
  await open('affirmations/voice');
  await tap('Voice'); await tap(/^Enable voice/);
  shot('voice-settings');
  await tap(/^Back to sections/);
  const row = nodes().find((n) => hits(n, SWITCH) && n.clickable) || await look(SWITCH);
  if (row) { press(row); await wait(1500); }
  const accept = inFront('BgVoiceService') ? null : await seen(/^(I understand|OK|Accept|Continue|I agree|Turn on)/i, 4000); // asked once, in the part above
  if (accept) { shot('voice-notice'); press(accept); }
  const on = await until(() => inFront('BgVoiceService'), 12000);
  save('voice-service.txt', service('BgVoiceService'));
  say(!!on, 'On starts its service in front', service('BgVoiceService').slice(0, 200) || nodes().map((n) => n.text || n.desc).join(' | ').slice(0, 250));
  if (!on) return;
  say(!!(await until(() => voice()?.playing, 8000)), 'it says it is playing', show(voice()));
  say(notes().some((n) => /channel=bgvoice/.test(n) || /bgvoice/.test(n)), 'its notification is there');
  save('voice-focus.txt', sh('dumpsys audio'));
  say(new RegExp(`source:.*pack: ${PKG}`).test(sh('dumpsys audio')), 'it asked the phone for the sound (audio focus)');
  await home(); await wait(12000);
  say(inFront('BgVoiceService') && voice()?.playing, 'it goes on when the app is left', show(voice()));
  save('voice-spoken.txt', adb('logcat', '-d', '-t', '4000'));

  await ring();
  if (!say(!!(await until(() => { const v = voice(); return !!v && !v.playing; }, 12000)), 'it pauses for a call', show(voice()))) tell('audio focus', focus());
  adb('emu', 'gsm', 'cancel', '5550100');
  say(!!(await until(() => voice()?.playing, 15000)), 'it goes on after the call', show(voice()));

  // Kirtan starts: the voice stops, and stays stopped when the kirtan is paused.
  await open('kirtan-library'); await tap(/^See all recordings/, 20); await tap(/^(Play|Pause): Test tone 1$/);
  if (!(await until(() => kirtan()?.playing, 8000))) await tap(/^(Play|Pause): Test tone 1$/);
  say(!!(await until(() => { const v = voice(); return plays() && !!v && !v.playing; }, 12000)), 'it stops when kirtan starts', `${show(kirtan())}; voice ${show(voice())}`);
  // The first kirtan after the voice began: started in the voice's own sound mode it did not ask the phone, and a call did not stop it
  // (BackgroundVoice.tsx, 3 January 2027). The voice asks for the sound for good (GAIN), the kirtan for a while.
  if (!say(!!(await until(() => KIRTAN_ASKED.test(focus()), 6000)), 'and the phone was asked for the sound for the kirtan', show(kirtan()))) note('audio focus', focus());
  key('pause'); say(!!(await until(quiet, 8000)), 'Pause of a headset reaches the kirtan, not the voice', show(kirtan())); await wait(5000);
  say(((v) => !!v && !v.playing)(voice()), 'and does not start again by itself', show(voice()));
  key('play'); say(!!(await until(plays, 8000)) && !voice()?.playing, 'Play of a headset goes on with the kirtan, not the voice', `${show(kirtan())}; voice ${show(voice())}`);
  key('pause'); await until(quiet, 8000);
  await open('affirmations/voice'); shot('voice-paused');
  await tap(/^Play$/);
  say(!!(await until(() => voice()?.playing, 8000)), 'Play in the app starts it again', show(voice()));
});

// A button of one notification. It may stand below others or be folded: the list is pulled up until its title shows, and its own
// row is opened; rows that hold several notifications are opened only when the title is nowhere.
async function inShade(button, title) {
  const opened = new Set();
  let l = nodes(), was = '';
  for (let i = 0; i < 14; i++) {
    const found = find(button, l); if (found) return found;
    const own = l.find((n) => title.test(n.text)), folds = l.filter((n) => /^Expand/i.test(n.desc) && n.h > 0);
    const near = own && folds.map((n) => ({ n, far: Math.abs(n.y - own.y) })).sort((a, b) => a.far - b.far).find((x) => x.far < H * 0.06)?.n;
    const other = folds.find((n) => !opened.has(l.filter((x) => x.text && x.b[1] <= n.b[3] && x.b[3] >= n.b[1]).map((x) => x.text).join()));
    const now = l.map((x) => `${x.text}${x.y}`).join();
    if (near) press(near);
    else if (now !== was) { was = now; sh(`input swipe ${W / 2} ${H * 0.62} ${W / 2} ${H * 0.4} 400`); }
    else if (other) { opened.add(l.filter((x) => x.text && x.b[1] <= other.b[3] && x.b[3] >= other.b[1]).map((x) => x.text).join()); press(other); was = ''; }
    else break;
    await wait(1500); l = nodes();
  }
  note('the notifications of the app', notes().map((n) => `${(n.match(/channel=(\S+)/) || [])[1]} "${(n.match(/android\.title=\w+ \(([^)]*)\)/) || [])[1]}" ${(n.match(/actions=\{[\s\S]*?\n\s*\}/)?.[0] || n.match(/actions=\S*/)?.[0] || 'no actions').replace(/PendingIntent\S*/g, '')}`).join(' // '));
  note('the list on the screen', l.filter((x) => x.pkg?.includes('systemui')).map((x) => `${x.desc || x.text}@${x.b[1]}`).filter((x) => !x.startsWith('@')).join(' | '));
  return undefined;
}
await part('Turn off and Turn on in the notification', async () => {
  if (!inFront('BgVoiceService')) return;
  await home(); sh('cmd statusbar expand-notifications'); await wait(2500); shot('voice-notification');
  save('voice-notification-ui.txt', nodes().map((n) => `${n.pkg} ${n.text} | ${n.desc} | ${n.b}`).join('\n'));
  const off = await inShade(/^Turn off$/i, /^Positive affirmations are on$/);
  if (say(!!off, 'the notification has Turn off')) {
    press(off);
    say(!!(await until(() => !service('BgVoiceService'), 8000)), 'it ends the service');
    await wait(1000); sh('cmd statusbar expand-notifications'); await wait(2000); shot('voice-off-notification');
    const on = await inShade(/^Turn on$/i, /^Positive affirmations are off$/);
    if (say(!!on, 'the Off notification has Turn on')) { press(on); say(!!(await until(() => inFront('BgVoiceService') && voice()?.playing, 10000)), 'and it starts again', show(voice())); }
  }
  sh('cmd statusbar collapse');
});

await part('Words over other apps, and after the app is closed', async () => {
  if (!inFront('BgVoiceService')) return;
  sh(`appops set ${PKG} SYSTEM_ALERT_WINDOW allow`);
  await open('affirmations/background');
  await tap(/^Also show words over other apps/);
  await home();
  const mine = () => sh('dumpsys window windows').split(/\n(?=  Window #)/).some((w) => w.includes(PKG) && /APPLICATION_OVERLAY/.test(w));
  say(!!(await until(mine, 40000, 400)), 'a faint line shows over the home screen'); shot('over-home');
  // Swiped away from the list of open apps.
  sh('input keyevent KEYCODE_APP_SWITCH'); await wait(2000);
  sh(`input swipe ${W / 2} ${H / 2} ${W / 2} 50 150`); await wait(3000);
  const task = sh('dumpsys activity recents').includes(`A=`) && sh('dumpsys activity recents').includes(PKG);
  await home();
  say(inFront('BgVoiceService'), 'the service carries on after the app is swiped away', `still listed: ${task}`);
  say(!!(await until(mine, 40000, 400)), 'and still shows its lines');
  await open('affirmations/voice'); await wait(2500);
  // The switch itself, which must say On: the page's title has the same words and can be there first.
  const theSwitch = () => nodes().find((n) => hits(n, SWITCH) && n.clickable && n.h > 0);
  await look(SWITCH);
  let row = await until(theSwitch, 15000); shot('voice-picked-up');
  if (!say(!!row, 'the app opens again')) return;
  row = (await until(() => { const n = theSwitch(); return n?.on ? n : null; }, 8000)) || row;
  say(row.on, 'and its switch says On');
  // Off, and twice more after On.
  const ended = [];
  for (let i = 0; i < 3; i++) {
    if (i) { const off = await until(() => { const n = theSwitch(); return n && !n.on ? n : null; }, 8000); if (off) press(off); await until(() => inFront('BgVoiceService') && voice()?.playing, 10000); row = (await until(() => { const n = theSwitch(); return n?.on ? n : null; }, 8000)) || row; }
    const on = !!service('BgVoiceService'); press(row);
    const gone = await until(() => !service('BgVoiceService'), 8000), now = theSwitch();
    ended.push(on && !!gone);
    if (!on || !gone) note(`Off, time ${i + 1}`, `running before: ${on}; pressed at ${row.b}, it said ${row.on ? 'On' : 'Off'}; now at ${now?.b} it says ${now?.on ? 'On' : 'Off'}; ${show(voice())}; ${service('BgVoiceService').slice(0, 600)}; screen: ${nodes().map((n) => n.text || n.desc).filter(Boolean).join(' | ').slice(0, 700)}`);
  }
  say(ended.every(Boolean), 'Off in the app ends the service, three times', ended.join());
});

await part('The Gurbani alarm', async () => {
  const allowed = () => sh(`appops get ${PKG} SCHEDULE_EXACT_ALARM`).trim();
  console.log(`exact alarms after a fresh install: ${allowed()}`);
  await open('settings?page=reminders');
  await tap(/^Choose a kirtan$/, 14);
  // A thumb that starts on the search box must still move the page.
  await seen(/^Use /, 20000);
  const box = nodes().find((n) => n.box);
  if (box) {
    const top = () => nodes().find((n) => hits(n, /^Search kirtan or radio$/) || n.box)?.b[1];
    const was = top(), moved = (y) => y === undefined || y < was - 100;
    // Swiftly, then slowly: a swift one can be over before a slow emulator has drawn it twice.
    let now = was, how = '';
    for (const ms of [500, 1500]) { if (moved(now)) break; how = `${ms} ms`; sh(`input swipe ${Math.round(box.x)} ${Math.round(box.y)} ${Math.round(box.x)} ${Math.round(box.y - H * 0.3)} ${ms}`); await wait(1500); now = top(); }
    if (!say(moved(now), 'the page moves when the thumb starts on the search box', `${how}: ${was} -> ${now}`)) note('the box', JSON.stringify(box));
  }
  await tap(/^Use Test tone 1$/, 20); // below up to 30 stations and recordings
  await tap(/^Alarm at .*\(off\)/, 14);
  await wait(2500);
  const alarms = () => sh('dumpsys alarm').split(/\n(?=\s+(?:RTC|ELAPSED)\S* #)/).filter((a) => a.includes(PKG) && /NOTIFICATION_EVENT|expo/.test(a));
  save('alarms-before.txt', alarms().join('\n'));
  say(alarms().length >= 7, 'the alarm is set for its days', String(alarms().length));
  // Android 14 and newer do not allow it to a newly installed app; 12 does.
  if (SDK < 34) { say(!(await seen(/^This alarm may ring late$/, 3000)), 'no warning where exact alarms are allowed'); return; }
  say(!!(await look(/^This alarm may ring late$/, 2)), 'it warns that the alarm may ring late'); shot('alarm-warning');
  const button = await look(/^Open Settings$/, 2);
  if (say(!!button, 'with a button to the phone’s own setting')) {
    press(button); await wait(3000); shot('alarm-phone-setting');
    const l = nodes();
    say(!front() && l.some((n) => /alarm/i.test(n.text)), 'which opens Alarms & reminders for this app', l.map((n) => n.text).filter(Boolean).join(' | ').slice(0, 200));
    const allow = l.find((n) => /^Allow setting alarms/i.test(n.text));
    if (allow) press(allow); else sh(`appops set ${PKG} SCHEDULE_EXACT_ALARM allow`);
    await wait(1500); console.log(`now: ${allowed()}`);
    sh('input keyevent KEYCODE_BACK'); await wait(2500);
    if (!front()) await open('settings?page=reminders');
  }
  say(!(await seen(/^This alarm may ring late$/, 4000)) && !!(await look(/^Alarm at /, 3)), 'the warning goes once it is allowed'); shot('alarm-allowed');
  save('alarms-after.txt', alarms().join('\n'));
  say(alarms().length >= 7 && alarms().every((a) => /window=0/.test(a)), 'and the alarms are set again for the exact minute', (alarms()[0] || '').replace(/\s+/g, ' ').slice(0, 250));
  if (await tap(/^Test the alarm$/, 14)) {
    await home();
    say(!!(await until(() => notes().find((n) => /kirtan-alarm/.test(n)), 20000)), 'the test alarm arrives'); sh('cmd statusbar expand-notifications'); await wait(2000); shot('alarm-notification');
    // The alarm's own line ("Test tone 1. Tap to start."), not the player's title, which can stand in the same place.
    const n = find(/Test tone 1\. Tap to start/);
    if (say(!!n, 'it names the kirtan', nodes().map((x) => x.text || x.desc).filter(Boolean).join(' | ').slice(0, 300))) { press(n); say(!!(await until(() => kirtan()?.playing, 20000)), 'a tap on it starts the kirtan', show(kirtan())); }
  }
  key('pause');
});

// Speak Punjabi, with the server as it is live now, which does not have its lines: the app's own copy stands in. This phone has no
// microphone of its own, so "no voice was heard" is as good an answer to a recording as Play.
await part('Speak Punjabi', async () => {
  sh(`pm revoke ${PKG} android.permission.RECORD_AUDIO`);
  const ok = find(/^OK$/); if (ok) { press(ok); await wait(1000); } // the answer to "Test the alarm" still stands
  await open('learn/speak');
  const words = () => nodes().filter((n) => n.pkg === PKG).map((n) => n.text || n.desc).filter(Boolean);
  if (!say(!!(await seen(/^Learn to talk in short daily lessons/, 30000)), 'its first page opens', words().join(' | ').slice(0, 280))) return;
  await open('learn/talk?l=tea');
  const punjabi = () => nodes().find((n) => n.pkg === PKG && /[\u0A00-\u0A7F]{2}/.test(n.text));
  if (!say(!!(await seen(/^Hear it and say it$/, 30000)) && !!punjabi(), 'a lesson opens with its first line in Gurmukhi', words().join(' | ').slice(0, 280))) return;
  shot('speak-line');
  say(!!(await seen(/^(Hear it|This phone has no Punjabi voice yet)$/, 15000)), 'it can be heard, or the page says that the phone has no Punjabi voice', words().join(' | ').slice(0, 280));
  if (await tap(/^Record myself$/)) {
    const allow = await seen(/^(While using the app|Only this time)$/i, 8000);
    say(!!allow, 'the phone asks for the microphone only now');
    if (allow) { press(allow); await wait(2000); }
    const stop = (await seen(/^Stop recording$/, 5000)) || ((await tap(/^Record myself$/)) && (await seen(/^Stop recording$/, 5000)));
    if (say(!!stop, 'recording starts', words().join(' | ').slice(0, 280))) {
      await wait(1500); press(stop); // it also ends by itself after 8 seconds, which a slow emulator can take to read the screen
      say(!!(await seen(/^(Play my recording|No voice was heard)/, 10000)), 'and Stop ends it with Play, or a word that no voice was heard', words().join(' | ').slice(0, 280)); shot('speak-recorded');
    }
  }
  const first = punjabi()?.text;
  await tap(/^Next line$/);
  say(!!(await until(() => { const p = punjabi(); return !!p && p.text !== first; }, 8000)), 'Next line brings the next one', `${first} -> ${punjabi()?.text}`);
});

await part('Nothing crashed', async () => {
  const log = adb('logcat', '-d');
  save('logcat.txt', log);
  save('crash.txt', adb('logcat', '-d', '-b', 'crash'));
  say(!dies().length, 'no crash in the whole run', dies().slice(0, 8).join(' '));
  const slow = log.split('\n').filter((l) => l.includes(`ANR in ${PKG}`));
  say(!slow.length && !ownStuck, 'the app always answered', slow.slice(0, 2).join(' '));
  const own = log.split('\n').filter((l) => /SangatTrackButtons|ReactNativeJS.*(Error|error)|Not allowed to start|ForegroundServiceDidNotStart|MissingForeground/.test(l));
  console.log(`worth reading in the log (${own.length}):\n${own.slice(0, 40).join('\n')}`);
});

console.log(bad ? `\n${bad} checks failed` : '\nAll checks passed');
process.exit(bad ? 1 : 0);
