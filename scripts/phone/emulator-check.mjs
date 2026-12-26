// The Android app on an emulator, driven the way a person uses it (.github/workflows/phone-build.yml): does it start, are
// Next and Previous on the lock screen and in the notification, does the background voice start, give way and stop, and
// does the Gurbani alarm warn when the phone does not allow exact alarms. Needs adb, one running emulator and the
// server of scripts/phone/standin.mjs. Run: node scripts/phone/emulator-check.mjs <apk> <folder for screenshots and logs>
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
function shot(name) {
  try { writeFileSync(join(out, `${String(++shots).padStart(2, '0')}-${name}.png`), execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28, timeout: 60000 })); } catch {}
}
async function until(test, ms = 15000, step = 700) {
  const end = Date.now() + ms;
  for (;;) { const v = await test(); if (v || Date.now() > end) return v; await wait(step); }
}

// ---- the screen, as a screen reader hears it ----
const plain = (s) => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, '&');
function nodes() {
  for (let i = 0; i < 4; i++) {
    sh('rm -f /sdcard/ui.xml; uiautomator dump /sdcard/ui.xml');
    const xml = sh('cat /sdcard/ui.xml');
    if (!xml.includes('<hierarchy')) continue;
    return [...xml.matchAll(/<node ([^>]*?)\/?>/g)].map((m) => {
      const at = Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((x) => [x[1], plain(x[2])]));
      const b = (at.bounds || '').match(/\d+/g)?.map(Number) || [0, 0, 0, 0];
      return { text: at.text || '', desc: at['content-desc'] || '', on: at.checked === 'true', pkg: at.package, clickable: at.clickable === 'true', enabled: at.enabled === 'true', b, x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, h: b[3] - b[1] };
    });
  }
  return [];
}
const hits = (n, what) => (what instanceof RegExp ? what.test(n.text) || what.test(n.desc) : n.text === what || n.desc === what);
const [W, H] = (sh('wm size').match(/(\d+)x(\d+)/) || [0, 1080, 2400]).slice(1).map(Number);
const find = (what, list = nodes()) => { const all = list.filter((n) => hits(n, what) && n.h > 0); return all.find((n) => n.clickable) || all[0]; };
const seen = (what, ms = 15000) => until(() => find(what), ms);
// Looks down the page for it. Kept away from the edges, where a bar may lie over it.
async function look(what, pages = 8) {
  let n = await seen(what, 4000);
  for (let i = 0; i < pages && !(n && n.y > H * 0.12 && n.y < H * 0.8); i++) {
    if (n && n.y <= H * 0.12) sh(`input swipe ${W / 2} ${H * 0.4} ${W / 2} ${H * 0.6} 400`); else sh(`input swipe ${W / 2} ${H * 0.7} ${W / 2} ${H * 0.35} 500`);
    await wait(900);
    n = find(what);
  }
  return n;
}
const press = (n) => sh(`input tap ${Math.round(n.x)} ${Math.round(n.y)}`);
async function tap(what, pages = 8) {
  const n = await look(what, pages);
  if (!n) { say(false, `there is ${what} to press`, nodes().map((x) => x.text || x.desc).filter(Boolean).join(' | ').slice(0, 280)); shot('not-found'); return false; }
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
      playing: state === 'PLAYING' || state === '3', state,
      title: (s.match(/description=([^,\n]*)/) || [0, ''])[1], next: !!(actions & NEXT), previous: !!(actions & PREV), seconds: !!(actions & (FORWARD | BACK)) || /SEEK_(FORWARD|BACKWARD)/i.test(s),
    };
  });
}
const kirtan = () => sessions().find((s) => !s.voice);
const voice = () => sessions().find((s) => s.voice);
const show = (s) => (s ? `${s.title || '-'} ${s.state} next=${s.next} previous=${s.previous}` : 'no session');
const service = (name) => { const t = sh(`dumpsys activity services ${PKG}`); const at = t.indexOf(name); return at < 0 ? '' : t.slice(at, at + 2500); };
const inFront = (name) => /isForeground=true/.test(service(name));
const notes = () => sh('dumpsys notification --noredact').split(/\n(?=    NotificationRecord\()/).filter((n) => n.includes(`pkg=${PKG}`) && n.includes('NotificationRecord('));
const dies = () => adb('logcat', '-d', '-b', 'crash').split('\n').filter((l) => l.includes(PKG) || /FATAL|Exception/.test(l));
const alive = () => sh(`pidof ${PKG}`).trim();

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
  sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
  const n = await until(() => { const l = nodes().filter((x) => x.pkg === PKG && (x.text || x.desc)); return l.length > 8 ? l : null; }, 60000);
  say(!!n, 'the home screen has words on it', (n || []).map((x) => x.text).filter(Boolean).slice(0, 12).join(' | '));
  say(!!alive() && !dies().length, 'nothing crashed', dies().slice(0, 6).join(' '));
  save('manifest.txt', sh(`dumpsys package ${PKG}`));
});

await part('A kirtan list plays', async () => {
  await open('kirtan-library');
  await tap(/^All recordings/);
  await tap(/^Play: Test tone 1$/);
  const s = await until(() => { const k = kirtan(); return k && k.playing && k.next ? k : null; }, 30000);
  save('media-first.txt', sh('dumpsys media_session'));
  say(!!s && s.title === 'Test tone 1', 'the first one plays, with its title on the phone', show(kirtan()));
  say(!!s && s.next && !s.previous, 'it has Next and no Previous', show(kirtan()));
  say(sessions().filter((x) => x.active).length === 1, 'one player, not two', String(sessions().length));
  say(inFront('AudioControlsService'), "expo-audio's playback service runs in front");
  say(notes().some((n) => /MediaStyle/.test(n)), 'the notification is there', String(notes().length));
});

// Next and Previous as a headset or a car sends them.
await part('Headset keys', async () => {
  sh('cmd media_session dispatch next');
  let s = await until(() => { const k = kirtan(); return k && k.playing && k.title === 'Test tone 2' && k.previous ? k : null; });
  save('media-second.txt', sh('dumpsys media_session'));
  say(!!s && s.next && s.previous, 'Next goes to the second, which has both buttons', show(kirtan()));
  sh('cmd media_session dispatch next');
  s = await until(() => { const k = kirtan(); return k && k.playing && k.title === 'Test tone 3' && !k.next ? k : null; });
  say(!!s && !s.next && s.previous, 'the last one has Previous and no Next', show(kirtan()));
  sh('cmd media_session dispatch previous');
  s = await until(() => { const k = kirtan(); return k && k.playing && k.title === 'Test tone 2' ? k : null; });
  say(!!s, 'Previous goes back to the second', show(kirtan()));
  sh('cmd media_session dispatch pause');
  say(!!(await until(() => kirtan()?.state && !kirtan().playing)), 'Pause pauses', show(kirtan()));
  sh('cmd media_session dispatch play');
  say(!!(await until(() => kirtan()?.playing)), 'Play plays again', show(kirtan()));
});

const NEXT_WORDS = /^(Next|Next track|Seek to next item|Next song|Skip to next)$/i, PREV_WORDS = /^(Previous|Previous track|Seek to previous item|Previous song|Skip to previous)$/i;
await part('The notification', async () => {
  sh('cmd media_session dispatch previous'); await wait(4500);
  sh('cmd media_session dispatch previous'); await wait(1500);
  sh('cmd media_session dispatch pause'); await wait(1500); // the screen reader's view needs a quiet screen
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
  for (let i = 0; i < 4 && kirtan()?.title !== 'Test tone 2'; i++) { sh(`cmd media_session dispatch ${kirtan()?.title === 'Test tone 1' ? 'next' : 'previous'}`); await wait(2500); }
  if (!kirtan()?.playing) sh('cmd media_session dispatch play');
  sh('svc power stayon false; locksettings set-disabled false; input keyevent KEYCODE_SLEEP');
  const s = await until(() => { const k = kirtan(); return k && k.playing && k.title === 'Test tone 3' ? k : null; }, 70000, 2000);
  say(!!s, 'with the screen off the next one starts when a track ends', show(kirtan()));
  sh('input keyevent KEYCODE_WAKEUP'); await wait(2500); shot('lock-screen');
  sh('cmd media_session dispatch previous'); await wait(3000);
  say(kirtan()?.title === 'Test tone 2' && kirtan()?.playing, 'Previous works while the phone is locked', show(kirtan()));
  sh('cmd media_session dispatch pause'); await wait(1500);
  const l = nodes();
  save('lock-ui.txt', l.map((n) => `${n.pkg} ${n.text} | ${n.desc} | ${n.b}`).join('\n'));
  say(!!find(NEXT_WORDS, l) && !!find(PREV_WORDS, l), 'the lock screen shows Next and Previous', l.map((x) => x.desc || x.text).filter(Boolean).join(' | ').slice(0, 300));
  sh('cmd media_session dispatch play');
  sh('svc power stayon true; input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard'); await wait(1500);
});

await part('A phone call during kirtan', async () => {
  if (!kirtan()?.playing) { sh('cmd media_session dispatch play'); await wait(1500); }
  adb('emu', 'gsm', 'call', '5550100');
  say(!!(await until(() => kirtan() && !kirtan().playing, 12000)), 'kirtan stops for a call', show(kirtan()));
  shot('call');
  adb('emu', 'gsm', 'cancel', '5550100'); await wait(2500);
  if (!kirtan()?.playing) sh('cmd media_session dispatch play');
  say(!!(await until(() => kirtan()?.playing)), 'after the call Play works', show(kirtan()));
  const was = kirtan()?.title;
  sh(`cmd media_session dispatch ${kirtan()?.next ? 'next' : 'previous'}`);
  say(!!(await until(() => kirtan() && kirtan().title !== was && kirtan().playing)), 'and Next or Previous too', `${was} -> ${show(kirtan())}`);
  sh('cmd media_session dispatch pause'); await wait(1000);
});

const SWITCH = /^Positive affirmations/;
await part('The background voice', async () => {
  await open('affirmations/voice');
  await tap('Voice'); await tap(/^Enable voice/);
  shot('voice-settings');
  await tap(/^Back to sections/);
  const row = nodes().find((n) => hits(n, SWITCH) && n.clickable) || await look(SWITCH);
  if (row) { press(row); await wait(1500); }
  const accept = await seen(/^(I understand|OK|Accept|Continue|I agree|Turn on)/i, 4000);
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

  adb('emu', 'gsm', 'call', '5550100');
  say(!!(await until(() => voice() && !voice().playing, 12000)), 'it pauses for a call', show(voice()));
  adb('emu', 'gsm', 'cancel', '5550100');
  say(!!(await until(() => voice()?.playing, 15000)), 'it goes on after the call', show(voice()));

  // Kirtan starts: the voice stops, and stays stopped when the kirtan is paused.
  await open('kirtan-library'); await tap(/^All recordings/); await tap(/^(Play|Pause): Test tone 1$/);
  if (!(await until(() => kirtan()?.playing, 8000))) await tap(/^(Play|Pause): Test tone 1$/);
  say(!!(await until(() => kirtan()?.playing && voice() && !voice().playing, 12000)), 'it stops when kirtan starts', `${show(kirtan())}; voice ${show(voice())}`);
  sh('cmd media_session dispatch pause'); await wait(5000);
  say(!!voice() && !voice().playing, 'and does not start again by itself', show(voice()));
  await open('affirmations/voice'); shot('voice-paused');
  await tap(/^Play$/);
  say(!!(await until(() => voice()?.playing, 8000)), 'Play in the app starts it again', show(voice()));
});

await part('Turn off and Turn on in the notification', async () => {
  if (!inFront('BgVoiceService')) return;
  await home(); sh('cmd statusbar expand-notifications'); await wait(2500); shot('voice-notification');
  const l = nodes(); save('voice-notification-ui.txt', l.map((n) => `${n.pkg} ${n.text} | ${n.desc} | ${n.b}`).join('\n'));
  let off = find(/^Turn off$/i, l);
  if (!off) { const more = l.find((n) => /^Expand/i.test(n.desc)); if (more) { press(more); await wait(1500); off = find(/^Turn off$/i); } }
  if (say(!!off, 'the notification has Turn off', l.filter((x) => x.pkg?.includes('systemui')).map((x) => x.desc || x.text).filter(Boolean).join(' | ').slice(0, 300))) {
    press(off);
    say(!!(await until(() => !service('BgVoiceService'), 8000)), 'it ends the service');
    await wait(1000); sh('cmd statusbar expand-notifications'); await wait(2000); shot('voice-off-notification');
    let on = find(/^Turn on$/i);
    if (!on) { const more = nodes().find((n) => /^Expand/i.test(n.desc)); if (more) { press(more); await wait(1500); on = find(/^Turn on$/i); } }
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
  const row = await look(SWITCH); shot('voice-picked-up');
  say(!!row, 'the app opens again');
  if (row) { press(row); say(!!(await until(() => !service('BgVoiceService'), 8000)), 'Off in the app ends the service', service('BgVoiceService').slice(0, 150)); }
});

await part('The Gurbani alarm', async () => {
  const allowed = () => sh(`appops get ${PKG} SCHEDULE_EXACT_ALARM`).trim();
  console.log(`exact alarms after a fresh install: ${allowed()}`);
  await open('settings?page=reminders');
  await tap(/^Choose a kirtan$/, 14);
  await tap(/Test tone 1/);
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
    const n = find(/Test tone 1/);
    if (n) { press(n); say(!!(await until(() => kirtan()?.playing, 20000)), 'a tap on it starts the kirtan', show(kirtan())); }
  }
  sh('cmd media_session dispatch pause');
});

await part('Nothing crashed', async () => {
  const log = adb('logcat', '-d');
  save('logcat.txt', log);
  save('crash.txt', adb('logcat', '-d', '-b', 'crash'));
  say(!dies().length, 'no crash in the whole run', dies().slice(0, 8).join(' '));
  const own = log.split('\n').filter((l) => /SangatTrackButtons|ReactNativeJS.*(Error|error)|Not allowed to start|ForegroundServiceDidNotStart|MissingForeground/.test(l));
  console.log(`worth reading in the log (${own.length}):\n${own.slice(0, 40).join('\n')}`);
});

console.log(bad ? `\n${bad} checks failed` : '\nAll checks passed');
process.exit(bad ? 1 : 0);
