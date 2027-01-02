// Silent for recordings of more than 20 minutes (docs/SILENT-SOUND.md), on an emulator, pressed as a person does: does it play at once and
// go on, also after a jump, a pause, slower, with the screen off and at the next recording, and is Normal sound back at the same place?
// The emulator has no sound to listen to, so the phone's own step says how strong what it makes is (SilentProcessor.kt, log tag
// SangatSilent). Server: LONG=1 scripts/phone/standin.mjs. Run: node scripts/phone/silent-long.mjs <apk> <folder>
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [apk, out] = process.argv.slice(2), PKG = 'com.sangatsaathi.app';
mkdirSync(out, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const adb = (...a) => { try { return execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000 }); } catch (e) { return `${e.stdout || ''}${e.stderr || ''}`; } };
const sh = (c) => adb('shell', c);
const until = async (test, ms = 20000) => { const end = Date.now() + ms; for (;;) { const v = await test(); if (v || Date.now() > end) return v; await wait(700); } };
let bad = 0, shots = 0;
const say = (good, what, more = '') => { const m = String(more).replace(/\s+/g, ' ').slice(0, 600); if (!good) { bad++; console.log(`::error title=Silent, long::${what} ${m}`); } console.log(`${good ? 'ok  ' : 'FAIL'}  ${what}${m ? `  [${m}]` : ''}`); return good; };
const shot = (n) => { try { writeFileSync(join(out, `${++shots}-${n}.png`), execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28, timeout: 60000 })); } catch {} };

// ---- the screen ----
const plain = (s) => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, '&');
function nodes() {
  for (let i = 0; i < 4; i++) {
    sh('rm -f /sdcard/ui.xml; uiautomator dump /sdcard/ui.xml');
    const xml = sh('cat /sdcard/ui.xml');
    if (!xml.includes('<hierarchy')) continue;
    const w = /isn(?:'|&apos;|’)t responding/.test(xml) && xml.match(/text="Wait"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/)?.slice(1).map(Number);
    if (w) { sh(`input tap ${(w[0] + w[2]) / 2} ${(w[1] + w[3]) / 2}`); sh('sleep 2'); continue; }
    return [...xml.matchAll(/<node ([^>]*?)\/?>/g)].map(([, n]) => {
      const g = (k) => plain((n.match(new RegExp(`(?:^| )${k}="([^"]*)"`)) || [0, ''])[1]), b = (g('bounds').match(/\d+/g) || [0, 0, 0, 0]).map(Number);
      return { text: g('text'), desc: g('content-desc'), click: g('clickable') === 'true', b, x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, h: b[3] - b[1] };
    });
  }
  return [];
}
const [W, H] = (sh('wm size').match(/(\d+)x(\d+)/) || [0, 1080, 2400]).slice(1).map(Number);
const find = (re, l = nodes()) => { const all = l.filter((n) => n.h > 0 && (re.test(n.text) || re.test(n.desc))); return all.find((n) => n.click) || all[0]; };
const words = () => nodes().map((n) => n.text || n.desc).filter(Boolean).join(' | ');
const top = async () => { for (let i = 0; i < 5; i++) sh(`input swipe ${W / 2} ${H * 0.3} ${W / 2} ${H * 0.75} 120`); await wait(900); };
// Down the page from where it is, then once more from its top; kept away from the edges, where a bar may lie over it.
// The phone's reader of the screen waits for half a second without a change, and while a recording plays the time and the bars never
// give it one (31 December 2026: nine minutes for one look). So the recording rests while the screen is read, by the headset's Pause,
// and goes on before anything is pressed: every button is still pressed while it plays.
async function atRest(f) {
  const was = !!session()?.playing;
  if (was) { key('pause'); await until(() => !session()?.playing, 8000); await wait(800); }
  try { return await f(); } finally { if (was) { key('play'); await until(() => session()?.playing, 15000); await wait(800); } }
}
const look = (re, pages) => atRest(() => search(re, pages));
async function search(re, pages = 9) {
  for (const again of [false, true]) {
    if (again) await top();
    let still = null;
    for (let i = 0; i < pages; i++) {
      const n = find(re);
      // One that a pull of the page did not move stands still on the screen, like the small player at the very bottom.
      if (n && ((n.y > H * 0.12 && n.y < H * 0.8) || (still !== null && Math.abs(n.y - still) < 4))) return n;
      still = n ? n.y : null;
      sh(n && n.y <= H * 0.12 ? `input swipe ${W / 2} ${H * 0.4} ${W / 2} ${H * 0.6} 400` : `input swipe ${W / 2} ${H * 0.68} ${W / 2} ${H * 0.4} 500`);
      await wait(900);
    }
  }
}
async function tap(re, pages) {
  const n = await look(re, pages);
  if (!n) { say(false, `there is ${re} to press`, await atRest(words)); shot('not-found'); return false; }
  press(n); await wait(1200); return true;
}
const press = (n) => sh(`input tap ${Math.round(n.x)} ${Math.round(n.y)}`);

// ---- what the phone knows of the sound ----
function session() {
  const s = sh('dumpsys media_session').split(/\n(?=    \S.*\(userId=\d+\))/).slice(1).find((x) => x.includes(`package=${PKG}`) && !x.includes('SangatBgVoice') && /description=Test /.test(x));
  if (!s) return null;
  const state = (s.match(/state=PlaybackState \{state=(\w+)/) || [0, ''])[1], num = (k) => Number((s.match(new RegExp(`state=PlaybackState \\{[^}]*?[ ,{]${k}=(-?[\\d.]+)`)) || [0, 0])[1]);
  const playing = state === 'PLAYING' || state === '3', speed = num('speed'), up = Number(sh('cat /proc/uptime').split(' ')[0]) * 1000;
  // Where it is now: the phone is told a place and a moment, and counts on from there. Its clock stands still in deep sleep only.
  return { playing, speed, state: { 2: 'PAUSED', 3: 'PLAYING', 6: 'BUFFERING' }[state] || state, told: num('position') / 1000, when: num('updated') / 1000, title: (s.match(/description=([^,\n]*)/) || [0, ''])[1], at: (num('position') + (playing ? Math.max(0, up - num('updated')) * speed : 0)) / 1000 };
}
const show = (s) => (s ? `${s.title} ${s.playing ? 'plays' : 'rests'} at ${s.at.toFixed(1)} s, speed ${s.speed}` : 'no session');
const key = (k) => sh(`cmd media_session dispatch ${k}`);
const fresh = () => adb('logcat', '-b', 'main', '-c');
// What the step in the player said since `fresh`: where in the recording, and how strong in dB.
const made = () => adb('logcat', '-d', '-b', 'main', '-s', 'SangatSilent:D').split('\n').map((l) => l.match(/at=(-?\d+) from=(\d+)\/(\d+) under15k=(-?[\d.]+) over18k=(-?[\d.]+) peak=(\d+)/)).filter(Boolean).map((m) => ({ at: Number(m[1]) / 1000, from: `${m[2]}/${m[3]}`, low: Number(m[4]), high: Number(m[5]), peak: Number(m[6]) }));
const told = (l) => l.map((m) => `${m.at.toFixed(0)}s ${m.low}/${m.high}`).join(', ') || 'nothing';
// Silent is really made, in this part of the recording: strong over 18 kHz, next to nothing under 15 kHz, never over its limit.
async function silent(what, near = null, ms = 25000) {
  const l = await until(() => { const m = made().filter((x) => near === null || Math.abs(x.at - near) < 40); return m.length > 1 ? m : null; }, ms) || [];
  say(l.length > 1 && l.every((m) => m.high > -45 && m.high < -20 && m.high - m.low > 45 && m.peak <= 8900), `${what}: the sound is made above hearing (dB under 15 kHz / over 18 kHz)`, told(l.length ? l : made()));
}
// The place moves on as it should in some seconds, looked at about every second. What the phone says between two words of the player is
// only counted on by the clock, so each word is compared with the one before it. Standing still for 1.5 s, or loading again, is a fault
// anywhere, also at the beginning.
async function moves(what, secs = 8, speed = 1) {
  const a = session(), began = Date.now(), seen = [a]; let b = a;
  while (Date.now() - began < secs * 1000) { await wait(Math.max(0, Math.min(900, secs * 1000 - (Date.now() - began)))); const s = session(); seen.push(s); if (s) b = s; }
  const took = (Date.now() - began) / 1000;
  const looks = seen.filter(Boolean), words = looks.filter((s, i) => !i || s.when !== looks[i - 1].when || s.state !== looks[i - 1].state);
  let stood = 0;
  words.slice(1).forEach((s, i) => { const p = words[i], lag = ((s.when - p.when) * speed) - (s.told - p.told); if (lag > 0.3) stood += lag; });
  const good = !!a && !!b && !!seen.at(-1) && looks.length > seen.length / 2 && looks.every((s) => s.playing && s.title === a.title) && stood < 1.5 && Math.abs(b.at - a.at - took * speed) < 1.5;
  if (!say(good, `${what}: it plays and the place moves on`, `${show(a)}; after ${took.toFixed(1)} s ${show(b)}${stood ? `; stood still ${stood.toFixed(1)} s` : ''}`)) {
    console.log(`::group::what the player said\n${seen.map((s) => (s ? `${s.state} ${s.told.toFixed(2)} s, said at ${s.when.toFixed(2)}, speed ${s.speed}` : 'no session')).join('\n')}`);
    console.log(adb('logcat', '-d', '-t', '4000').split('\n').filter((l) => /AudioTrack|AudioFlinger|audio_hw|APM_|ExoPlayer|AudioSink|MediaCodec|MediaSession|MediaFocus|SangatSilent|ReactNativeJS|GC freed|Skipped \d+ frames/i.test(l)).slice(-120).map((l) => l.slice(6, 220)).join('\n') + '\n::endgroup::');
  }
  return good;
}
const dies = () => adb('logcat', '-d', '-b', 'crash').split('\n').filter((l) => l.includes(PKG) || /FATAL|Exception/.test(l));

console.log(`Android API ${sh('getprop ro.build.version.sdk').trim()}, ${W}x${H}`);
adb('reverse', 'tcp:8790', 'tcp:8790'); adb('logcat', '-G', '16M'); adb('logcat', '-b', 'crash', '-c');
sh('setprop log.tag.SangatSilent DEBUG; settings put global window_animation_scale 0; settings put global transition_animation_scale 0; svc power stayon true; input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard');
try {
  say(/Success/.test(adb('install', '-r', '-g', apk)), 'the APK installs');
  await wait(4000); nodes();
  sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
  await until(() => nodes().filter((x) => x.text || x.desc).length > 8, 60000);
  sh(`am start -W -a android.intent.action.VIEW -d 'sangatsaathi://kirtan-library' ${PKG}`);
  await until(() => find(/^See all recordings|^Play: Test/), 60000);
  await tap(/^See all recordings/, 20);
  // The very first recording after the app is opened waits, muted, for the server's word on how loud it is (Even volume, for 1.5 s at most),
  // and then goes back to its first word once, so that nothing of it is missed (PlayerProvider.tsx, wasHolding). On a busy, just started
  // emulator that took 3 to 5 s, and was taken for a sound that stood still (runs 52978168945 and 53342721220: 3.5 s, then 0 s again).
  // So the second long one plays first, which also asks for its neighbours; then the first one has nothing to wait for and is measured
  // with no allowance at all. Of this one: back to the start once at the most, only in its first seconds, and then on.
  await tap(/^Play: Test long 2$/);
  const seen = [], pressed2 = Date.now();
  await until(() => { const s = session(); if (s?.title === 'Test long 2') seen.push(s.told); return s?.playing && s.title === 'Test long 2' && s.told >= 5; }, 30000);
  const back = seen.map((v, i) => (i && v < seen[i - 1] - 0.3 ? seen[i - 1] : null)).filter((v) => v !== null);
  say(seen.at(-1) >= 5 && back.length <= 1 && back.every((v) => v < 5), 'the first recording after the app is opened plays', `${(seen.at(-1) ?? 0).toFixed(1)} s of it, ${((Date.now() - pressed2) / 1000).toFixed(1)} s after the press${back.length ? `; it went back to its start once, at ${back[0].toFixed(1)} s` : ''}`);
  await tap(/^Play: Test long 1$/);
  say(!!(await until(() => { const s = session(); return s?.playing && s.title === 'Test long 1'; }, 30000)), 'a recording of 25 minutes plays', show(session()));
  fresh(); await moves('normal sound');
  say(!made().length, 'normal sound: the step is not in the way at all', told(made()));

  await tap(/Open player$/); await wait(1500); shot('player');
  const choice = await look(/^Silent$/);
  if (!say(!!choice, 'Silent is offered for it', choice ? '' : await atRest(words))) throw new Error('no choice');
  fresh(); let was = session(), pressed = Date.now();
  press(choice); await wait(1500); shot('warning'); await tap(/^I understand$/); await wait(2500);
  // Read while it rests, so in the words for that; "It is playing silently" stands there while it plays (src/listen/SilentChoice.tsx).
  const says = await atRest(async () => (await until(() => find(/^It is ready\. Press Play/), 30000)) ? '' : words());
  say(says === '', 'the player says that Silent is on', says);
  let now = await until(() => { const s = session(); return s?.playing ? s : null; });
  say(!!now && now.at > was.at - 3 && now.at < was.at + (Date.now() - pressed) / 1000 + 5, 'at the same place', `${show(was)} -> ${show(now)}`);
  await silent('Silent'); await moves('Silent'); shot('silent');

  const on10 = await look(/^Forward 10 seconds in this recording$/); was = session(); pressed = Date.now(); if (on10) press(on10); await wait(2500); now = session();
  say(!!on10 && !!now && Math.abs(now.at - was.at - 10 - (Date.now() - pressed) / 1000) < 4, 'Forward 10 seconds', `${show(was)} -> ${show(now)}`);
  const bar = await look(/^Position/);
  if (say(!!bar, 'there is the bar', bar ? '' : await atRest(words))) {
    fresh(); sh(`input tap ${Math.round(bar.x)} ${Math.round(bar.y)}`); await wait(3000); now = session();
    say(!!now && now.playing && now.at > 600 && now.at < 900, 'a press in the middle of the bar goes there', show(now));
    await silent('after the jump', now?.at ?? 750); await moves('after the jump');
  }

  key('pause'); now = await until(() => { const s = session(); return s && !s.playing ? s : null; }); await wait(6000); was = session();
  say(!!now && !!was && !was.playing && Math.abs(was.at - now.at) < 1, 'Pause of a headset holds it', `${show(now)} -> ${show(was)}`);
  fresh(); key('play'); await wait(3000); now = session();
  say(!!now && now.playing && now.at > was.at - 2 && now.at < was.at + 8, 'Play goes on from there', `${show(was)} -> ${show(now)}`); await silent('after the pause');

  if (await tap(/^More options$/)) {
    if (await tap(/^75% speed, pitch kept$/, 14)) {
      await wait(2500); fresh(); await moves('at 0.75 speed', 12, 0.75); say(session()?.speed === 0.75, 'the phone knows the speed', show(session())); await silent('at 0.75 speed', null, 40000);
      await tap(/^Normal speed$/); await wait(1500);
    }
    await top();
  }

  sh('svc power stayon false; input keyevent KEYCODE_SLEEP'); await wait(5000); fresh();
  await moves('with the screen off', 30); await silent('with the screen off');
  sh('svc power stayon true; input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard'); await wait(1500);

  fresh(); key('next');
  now = await until(() => { const s = session(); return s?.playing && s.title === 'Test long 2' ? s : null; }, 40000);
  say(!!now, 'Next goes to the second long one', show(now || session())); await silent('the next one'); await moves('the next one');
  key('next'); now = await until(() => { const s = session(); return s?.playing && s.title === 'Test short' ? s : null; }, 60000);
  say(!!now, 'Next goes to a short one', show(now || session())); await wait(3000); fresh(); await moves('the short one');
  say(!made().length, 'the short one is made as before, not in the player', told(made()));
  await wait(3500); key('previous'); await wait(1000); if (session()?.title === 'Test short') key('previous');
  now = await until(() => { const s = session(); return s?.playing && s.title === 'Test long 2' ? s : null; }, 40000);
  fresh(); say(!!now, 'back to the long one', show(now || session())); await silent('back at the long one');

  if (await look(/^Normal sound$/)) {
    was = session(); pressed = Date.now(); await tap(/^Normal sound$/);
    now = await until(() => { const s = session(); return s?.playing ? s : null; }); await wait(3000); now = session(); fresh();
    say(!!now && now.at > was.at - 3 && now.at < was.at + (Date.now() - pressed) / 1000 + 5, 'Normal sound goes on at the same place', `${show(was)} -> ${show(now)}`);
    await moves('normal sound again'); say(!made().length, 'normal sound again: the step is gone', told(made()));
  } else say(false, 'Normal sound is there to press', await atRest(words));
} catch (e) { say(false, 'the check went through', e?.stack || e); shot('stopped'); }
say(!dies().length, 'nothing crashed', dies().slice(0, 12).join(' '));
writeFileSync(join(out, 'log.txt'), adb('logcat', '-d', '-t', '20000')); shot('end');
console.log(bad ? `${bad} checks failed` : 'All checks passed'); process.exit(bad ? 1 : 0);
