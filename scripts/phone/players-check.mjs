// The pages whose rows play in an official player inside the app (YouTube and others), on an emulator: a folder is opened, a row is
// pressed, and the app must stay (owner's phone, 30 December 2026: on Meditative Gurbani it closed). Run like emulator-check.mjs.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [apk, out] = process.argv.slice(2), PKG = 'com.sangatsaathi.app';
mkdirSync(out, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const adb = (...a) => { try { return execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000 }); } catch (e) { return `${e.stdout || ''}${e.stderr || ''}`; } };
const sh = (c) => adb('shell', c), pid = () => sh(`pidof ${PKG}`).trim();
const plain = (s) => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, '&');
function nodes() {
  sh('rm -f /sdcard/ui.xml; uiautomator dump /sdcard/ui.xml');
  const xml = sh('cat /sdcard/ui.xml');
  const w = xml.match(/text="Wait"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/)?.slice(1).map(Number);
  if (w) { sh(`input tap ${(w[0] + w[2]) / 2} ${(w[1] + w[3]) / 2}`); sh('sleep 2'); return []; }
  return [...xml.matchAll(/<node [^>]*>/g)].map(([n]) => { const g = (k) => plain((n.match(new RegExp(`${k}="([^"]*)"`)) || [0, ''])[1]); const b = (n.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/) || [0, 0, 0, 0, 0]).slice(1).map(Number); return { text: g('text'), desc: g('content-desc'), click: g('clickable') === 'true', x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, h: b[3] - b[1] }; });
}
const [W, H] = (sh('wm size').match(/(\d+)x(\d+)/) || [0, 1080, 2400]).slice(1).map(Number);
async function find(re, tries = 12, scroll = true, low = 0.86) {
  for (let i = 0; i < tries; i++) { const n = nodes().find((x) => (re.test(x.desc) || re.test(x.text)) && x.h > 0 && x.y < H * low && x.y > H * 0.08); if (n) return n; if (scroll && i > 2) sh(`input swipe ${W / 2} ${H * 0.7} ${W / 2} ${H * 0.4} 300`); await wait(900); }
}
let bad = 0;
const say = (ok, what, more = '') => { if (!ok) { bad++; console.log(`::error title=Players::${what} ${more.replace(/\s+/g, ' ').slice(0, 900)}`); } console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}  ${more.slice(0, 900)}`); };
const why = () => adb('logcat', '-d', '-t', '6000').split('\n').filter((l) => /FATAL|AndroidRuntime|ReactNativeJS|DEBUG\s*:|signal \d|libc\s*:|Fatal|chromium.*(crash|Renderer)|am_crash|has died/i.test(l)).slice(-60).map((l) => l.slice(6)).join('\n');
let shots = 0;
const shot = (n) => { try { writeFileSync(join(out, `${++shots}-${n}.png`), execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28 })); } catch {} };

console.log(adb('install', '-r', '-g', apk).trim());
sh('settings put global window_animation_scale 1'); adb('reverse', 'tcp:8790', 'tcp:8790');
console.log('WebView', (sh('dumpsys webviewupdate').match(/Current WebView package[^\n]*/) || [''])[0]);
sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`); await wait(12000);
const open = async (p) => { sh(`am start -W -a android.intent.action.VIEW -d 'sangatsaathi://${p}' ${PKG}`); await wait(5000); };

// The app keeps itself new (src/updates/AppUpdate.tsx): the test server has an update, made later than this APK.
const words = () => nodes().map((n) => n.desc || n.text).filter(Boolean).join(' | ');
await open('settings?page=about'); console.log('  About, as installed:', words().slice(-300));
await open('more'); // Settings, About offers it in its own row, every other page by the line at the bottom
const use = await find(/^Use it now$/, 60, false, 0.97); shot('update-ready');
say(!!use, 'the update is fetched, and the app says so', use ? '' : `${words()} ${adb('logcat', '-d', '-t', '4000').split('\n').filter((l) => /updates|ExpoUpdates/i.test(l)).slice(-25).join('\n')}`);
if (use) {
  sh(`input tap ${use.x} ${use.y}`); await wait(12000); say(!!pid(), 'Use it now starts the app anew', pid() ? '' : why());
  await open('settings?page=about'); const v = await find(/Version .*, updated /); shot('updated');
  say(!!v, 'and it is the updated one, by Settings, About', v ? v.text || v.desc : words());
  const ask = await find(/^Check for a new version/); if (ask) sh(`input tap ${ask.x} ${ask.y}`);
  say(!!ask && !!(await find(/You have the newest version/, 15, false)), 'Check for a new version answers', words().slice(0, 300)); shot('newest');
  sh(`am force-stop ${PKG}`); await wait(1500); sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`); await wait(12000);
  await open('settings?page=about'); say(!!(await find(/Version .*, updated /)), 'closed and opened again, it is still the updated one'); say(!nodes().some((n) => /^Use it now$/.test(n.text || n.desc)), 'and the line is gone');
}
// page, its folder or null, the row
for (const [page, folder, row] of [
  ['meditative', /^Naam Simran, \d+/, /^Play .*simran/i], ['meditative', /^Mool Mantar, \d+/, /^Play .*mool/i], ['meditative', /^Japji Sahib, pauri by pauri, \d+/, /^Play .*(pauri|japji)/i],
  ['videos', null, /^Play .*|\. Plays here/], 
]) {
  adb('logcat', '-c'); const name = `${page}${folder ? ` ${String(folder).slice(2, 14)}` : ''}`;
  if (!pid()) sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`), await wait(9000);
  await open(page); const was = pid();
  if (folder) { const f = await find(folder); say(!!f, `${name}: the folder is there`, f ? '' : nodes().map((n) => n.desc || n.text).filter(Boolean).join(' | ')); if (!f) continue; sh(`input tap ${f.x} ${f.y}`); await wait(2000); say(pid() === was, `${name}: the folder opens and the app stays`, pid() === was ? '' : why()); }
  const list = nodes(); console.log('  rows:', list.filter((n) => n.click && n.desc).map((n) => n.desc).slice(0, 8).join(' || ').slice(0, 700));
  const r = await find(row);
  if (!r) { say(false, `${name}: a row to press`, list.map((n) => n.desc || n.text).filter(Boolean).join(' | ')); continue; }
  console.log('  pressed:', r.desc || r.text); sh(`input tap ${r.x} ${r.y}`); await wait(12000); shot(name.replace(/\W+/g, '-'));
  const here = pid(); say(!!here && here === was, `${name}: the row plays here and the app stays`, here === was ? nodes().map((n) => n.desc || n.text).filter(Boolean).join(' | ').slice(-300) : why());
  if (here === was) { const said = words(); say(/: video( |$)|YouTube Video Player/.test(said) && !/Error 1\d\d|configuration error/.test(said), `${name}: YouTube's player shows no error`, said.slice(-260)); }
  if (here === was) { // it plays from the row's press; a tap in the player itself (its own Pause), then away from the page while it is open
    sh(`input tap ${W / 2} ${H * 0.72}`); await wait(6000); say(pid() === was, `${name}: a tap in the player, and the app stays`, pid() === was ? '' : why()); shot(`${name.replace(/\W+/g, '-')}-play`);
    sh('input keyevent KEYCODE_BACK'); await wait(2500); say(pid() === was, `${name}: Back closes the player, and the app stays`, pid() === was ? '' : why());
    const again = await find(row, 5); if (again) { sh(`input tap ${again.x} ${again.y}`); await wait(5000); await open('more'); say(pid() === was, `${name}: another page while it is open, and the app stays`, pid() === was ? '' : why()); }
  }
}
writeFileSync(join(out, 'log.txt'), adb('logcat', '-d', '-t', '20000'));
console.log(bad ? `${bad} checks failed` : 'All checks passed'); process.exit(bad ? 1 : 0);
