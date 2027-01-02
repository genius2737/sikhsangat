// Owner request D (29 Nov 2026), tightened 30 Nov 2026 ("NOTHING may send the person out of our app"): fails if
// anything in the app or the dashboard can open another website, another tab or another app. Every outside link goes
// through openLink (src/links/open.ts) to the in-app viewer. Run: npm run test:links (also part of backend `npm test`).
// Also failing now: leaveApp, Linking.openSettings / sendIntent, a maps-app (geo:) link, a frame allowed to open
// popups or move the top page, a "(leaves the app)" label. The dashboard (backend/admin.html) is checked as well.
//
// Looked for in app/, src/ and public/: Linking.openURL in any form (Linking['openURL'], a destructured openURL),
// window.open, WebBrowser.openBrowserAsync, clients.openWindow, location.href = / assign / replace, an outside href
// on any element (<a>, <Link>, <Text>), target="_blank", and a created <a> that is clicked. Each allowed exception is
// listed below with its reason, and must still be in use (a stale exception fails too, so the list cannot rot).
//
// What this cannot see: a WebView handing an address to the phone by itself. That is handled in the WebViews
// (originWhitelist ['*'], every address decided in onShouldStartLoadWithRequest), checked by WEBVIEW_RULE below.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PATTERNS = [
  /Linking\s*(\.|\[\s*['"`])\s*openURL/,
  /\{[^}]*\bopenURL\b[^}]*\}\s*=\s*Linking/,
  /window\.open\s*\(/,
  /openBrowserAsync\s*\(/,
  /openAuthSessionAsync\s*\(/,
  /clients\.openWindow\s*\(/,
  /location\s*\.\s*(href\s*=(?!=)|assign\s*\(|replace\s*\()/,
  /<a\s[^>]*href=/i,
  /\bhref=\{?\s*['"`]https?:/,
  /target=["']_blank["']/,
  /createElement\(\s*['"]a['"]\s*\)/,
  // 30 Nov 2026: no way out of the app at all.
  /\bleaveApp\b/,
  /Linking\s*\.\s*(openSettings|sendIntent)/,
  /allow-popups|allow-top-navigation/,
  /['"`]geo:/,
  /leaves the app\)/,
];

// file -> [line pattern, reason]
const ALLOWED = [
  ['src/familytree/files.ts', /createElement\('a'\)/, 'saves the person\'s own family tree file (a download made on the device)'],
  ['src/accounts/sync.ts', /createElement\('a'\)/, 'saves the person\'s own progress file (a download made on the device)'],
  ['src/library/exportTake.ts', /createElement\('a'\)/, 'saves the singer\'s own take (a download made on the device)'],
  ['src/sing/saveTake.web.ts', /createElement\('a'\)/, 'saves the singer\'s own take from the Sing screen (a download made on the device)'],
  ['src/sharecard/share.ts', /createElement\('a'\)/, 'saves the share picture made on the device (a download, web only)'],
  ['src/affirmations/ComputerCard.tsx', /createElement\('a'\)/, 'downloads the Windows affirmations program our own server makes (a file, no page is opened)'],
  ['src/updates/appFile.ts', /WebBrowser\.openBrowserAsync\(appFileAddress\)/, 'the phone app\'s own new app file from our own server: only a browser may hand an app to the phone to install; it opens on top of the app and closes back to it'],
  ['public/news-sw.js', /clients\.openWindow\(/, 'a news alert tap opens the app\'s own viewer (a path inside the app)'],
  ['tv/app/index.html', /location\.replace\(p \+ '\/' \+ location\.search/, 'the TV page moves /tv to /tv/ on our own server (the same page, never another site)'],
];
// Comments: // lines, /* and */ lines, and JSDoc lines ("* text"). A line that only starts with * code is still read.
const COMMENT = /^\s*(\/\/|\/\*|\*\/|\*\s|\*$)/;

// The dashboard is an HTML page, so it has its own rules: an <a href> must be marked data-inapp (opened in the
// in-dashboard viewer), be a #section link, or be the app's own sangatsaathi:// link; font <link> tags and downloads of
// files the server made are fine. A new tab, window.open, a page change or a popup-allowed frame fails.
const DASH_PATTERNS = [/window\.open\s*\(/, /target=["']_blank["']/, /location\s*\.\s*(href\s*=(?!=)|assign\s*\(|replace\s*\()/, /allow-popups|allow-top-navigation/, /leaves the app\)/];
const DASH_ANCHOR = /<a\s(?![^>]*\bdata-inapp\b)[^>]*href="(?!#|\/api\/[^"]*" download=|\$\{esc\(AV\.openLink)/i;
export function scanText(rel, text) {
  const out = [];
  const dash = rel === 'backend/admin.html';
  text.split(/\r?\n/).forEach((line, i) => {
    if (COMMENT.test(line)) return;
    const hit = dash ? DASH_PATTERNS.some((re) => re.test(line)) || DASH_ANCHOR.test(line) : PATTERNS.some((re) => re.test(line));
    if (hit) out.push({ rel, line: i + 1, text: line.trim() });
  });
  return out;
}

function files() {
  const all = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!/^(node_modules|\.)/.test(e.name)) walk(p); continue; }
      if (/\.(tsx?|jsx?|mjs|cjs|html)$/.test(e.name) && !/\.test\./.test(e.name)) all.push(p);
    }
  };
  // tv/app: the TV page (/tv), owner v5, part 1.1.
  for (const d of ['app', 'src', 'public', 'tv/app']) if (fs.existsSync(path.join(ROOT, d))) walk(path.join(ROOT, d));
  // The dashboard too (owner, 30 Nov 2026): its outside links open in its own in-dashboard viewer, never a new tab.
  all.push(path.join(ROOT, 'backend', 'admin.html'));
  return all;
}

let fail = 0;
const ok = (c, msg) => { if (c) console.log('ok  :', msg); else { console.error('FAIL:', msg); fail++; } };

// The check itself catches what it should (so a broken pattern cannot pass silently).
ok(scanText('app/x.tsx', "onPress={() => Linking.openURL('https://a.b')}").length === 1, 'the check finds Linking.openURL');
ok(scanText('app/x.tsx', "Linking['openURL'](u)").length === 1 && scanText('app/x.tsx', 'const { openURL } = Linking;').length === 1, 'the check finds indirect Linking calls');
ok(scanText('app/x.tsx', "window.open(u, '_blank')").length === 1, 'the check finds window.open');
ok(scanText('app/x.tsx', 'window.location.href = u;').length === 1 && scanText('app/x.tsx', 'location.assign(u)').length === 1 && scanText('app/x.tsx', 'if (location.href === u) {}').length === 0, 'the check finds location changes (not comparisons)');
ok(scanText('app/x.tsx', '<a href="https://a.b" target="_blank">x</a>').length === 1 && scanText('app/x.tsx', '<a href={u}>x</a>').length === 1, 'the check finds an <a href>');
ok(scanText('app/x.tsx', '<Link href="https://a.b">x</Link>').length === 1 && scanText('app/x.tsx', "<Text href={'https://a.b'}>").length === 1, 'the check finds outside href props');
ok(scanText('app/x.tsx', "const a = document.createElement('a');").length === 1, 'the check finds a created link');
ok(scanText('app/x.tsx', 'leaveApp(u)').length === 1, 'the check finds leaveApp (no way out of the app is allowed)');
ok(scanText('app/x.tsx', 'Linking.openSettings()').length === 1, 'the check finds opening the phone Settings app');
ok(scanText('app/x.tsx', "sandbox: 'allow-scripts allow-popups'").length === 1 && scanText('app/x.tsx', "sandbox: 'allow-scripts allow-same-origin'").length === 0, 'the check finds a frame allowed to open popups');
ok(scanText('app/x.tsx', 'const u = `geo:${lat},${lon}`').length === 1, 'the check finds a maps-app link');
ok(scanText('app/x.tsx', "title: 'Open X (leaves the app)'").length === 1, 'the check finds a leaves-the-app label');
ok(scanText('backend/admin.html', '<a href="https://a.b" target="_blank">x</a>').length === 1 && scanText('backend/admin.html', '<a href="${esc(u)}">x</a>').length === 1 && scanText('backend/admin.html', '<a href="${esc(u)}" data-inapp>x</a>').length === 0 && scanText('backend/admin.html', "window.open(u, '_blank')").length === 1, 'the dashboard: a plain or new-tab link fails, an in-dashboard viewer link passes');
ok(scanText('app/x.tsx', '// Linking.openURL is not used here').length === 0 && scanText('app/x.tsx', ' * Linking.openURL in a doc comment').length === 0, 'comments are not counted');
ok(scanText('app/x.tsx', '*Linking.openURL(u)').length === 1, 'a line starting with * that is not a comment is still read');

const found = [];
for (const f of files()) found.push(...scanText(path.relative(ROOT, f).replace(/\\/g, '/'), fs.readFileSync(f, 'utf8')));
const used = new Set();
const bad = found.filter((h) => {
  const i = ALLOWED.findIndex(([f, re]) => f === h.rel && re.test(h.text));
  if (i >= 0) { used.add(i); return false; }
  return true;
});
for (const b of bad) console.error(`  ${b.rel}:${b.line}  ${b.text.slice(0, 160)}`);
ok(bad.length === 0, `no screen opens an outside link directly (${bad.length} found); use openLink from @/links/open`);
const stale = ALLOWED.filter((_, i) => !used.has(i));
for (const [f, re] of stale) console.error('  stale exception:', f, re);
ok(stale.length === 0, 'every allowed exception is still in use');

// The one page opened in a browser on top of the app is our own server's page of the app file, and no other address can get there.
const appFile = fs.readFileSync(path.join(ROOT, 'src/updates/appFile.ts'), 'utf8');
ok((appFile.match(/openBrowserAsync/g) || []).length === 1 && /export const appFileAddress = `\$\{API_URL\}\/api\/app`;/.test(appFile) && (appFile.match(/appFileAddress\s*=[^=]/g) || []).length === 1, 'the browser on top of the app opens only our own page of the app file');

// WEBVIEW_RULE: every WebView decides every address itself. With a narrower originWhitelist, react-native-webview
// hands other addresses (tel:, intent:, another app) straight to the phone without asking.
const views = found.length >= 0 ? files().filter((f) => /<WebView\b/.test(fs.readFileSync(f, 'utf8'))) : [];
const loose = views.filter((f) => { const t = fs.readFileSync(f, 'utf8'); return !/originWhitelist=\{\['\*'\]\}/.test(t) || !/onShouldStartLoadWithRequest=/.test(t); });
for (const f of loose) console.error('  WebView without originWhitelist [\'*\'] and its own check:', path.relative(ROOT, f));
ok(views.length > 0 && loose.length === 0, `every WebView (${views.length}) decides every address itself`);
// 19 Dec 2026: every WebView spreads noWayOut (src/links/noWayOut.ts), which closes the ways out that never reach
// onShouldStartLoadWithRequest: the long-press preview and sheet, system links on phone numbers, and the selection menu.
const spread = views.filter((f) => { const t = fs.readFileSync(f, 'utf8'); return (t.match(/<WebView(?=[\s>])(?!\s*\|)/g) || []).length !== (t.match(/<WebView \{\.\.\.noWayOut\}/g) || []).length; });
for (const f of spread) console.error('  WebView without {...noWayOut}:', path.relative(ROOT, f));
ok(spread.length === 0, 'every WebView spreads noWayOut');
const nwo = fs.readFileSync(path.join(ROOT, 'src', 'links', 'noWayOut.ts'), 'utf8');
ok(/allowsLinkPreview: false/.test(nwo) && /Platform\.OS === 'ios' \? \{ dataDetectorTypes: 'none' as const \} : null/.test(nwo) && /menuItems: \[\{ label: copy, key: 'copy' \}\]/.test(nwo) && /pa: 'ਕਾਪੀ ਕਰੋ'/.test(nwo)
  && /-webkit-touch-callout:none/.test(nwo) && /injectedJavaScriptBeforeContentLoadedForMainFrameOnly: false/.test(nwo), 'noWayOut: no link preview, no system links, Copy (in the app’s language) as the only selection item, no touch callout in any frame');

// ---------- media rules (owner request v5, part 1.2 and 1.3) ----------
// The media code paths: the app, the website, the TV page, and the dashboard's player and its rules.
const MEDIA_FILES = [...files(), ...['adminplay.js', 'adminpreview.js', 'mediaresolve.js', 'tvgate.js', 'server.js', 'cannotplay.js'].map((f) => path.join(ROOT, 'backend', f))];
const read = (f) => fs.readFileSync(f, 'utf8');
const code = (t) => t.split(/\r?\n/).filter((l) => !COMMENT.test(l)).join('\n');
const rel = (f) => path.relative(ROOT, f).replace(/\\/g, '/');
// 1. YouTube plays only from youtube-nocookie.com/embed: no youtube.com/embed address in code.
const YT_EMBED = /(?:\/\/|\b)(?:www\.|m\.)?youtube\.com\/embed/;
ok(YT_EMBED.test("const E = 'https://www.youtube.com/embed';") && !YT_EMBED.test("const E = 'https://www.youtube-nocookie.com/embed';"), 'the check finds a youtube.com/embed address (and lets youtube-nocookie pass)');
const ytHits = MEDIA_FILES.filter((f) => YT_EMBED.test(code(read(f))));
for (const f of ytHits) console.error('  youtube.com/embed (use the resolver, youtube-nocookie.com):', rel(f));
ok(ytHits.length === 0, 'no media code uses youtube.com/embed');
// 2. Every frame in the app, the website and /tv is sandboxed without popups or top navigation, with a referrer policy.
const FRAME = /createElement\(\s*['"]iframe['"][\s\S]{0,900}?\}\)|<iframe\b[^>]*>/g;
const frameOk = (fr) => /sandbox/.test(fr) && /referrer[Pp]olicy/.test(fr) && !/allow-popups|allow-top-navigation/.test(fr);
ok(!frameOk("React.createElement('iframe', { src: u, sandbox: 'allow-scripts allow-popups', referrerPolicy: 'no-referrer' })") && frameOk("React.createElement('iframe', { src: u, sandbox: FRAME_SANDBOX, referrerPolicy: FRAME_REFERRER })"), 'the frame check catches popups and passes the shared sandbox');
// Not media: the family tree prints the person's own tree from a hidden frame that holds our own page (no address).
const NOT_MEDIA_FRAMES = ['src/familytree/files.ts'];
const frameFiles = files().filter((f) => !/backend[\\/]admin\.html$/.test(f) && !NOT_MEDIA_FRAMES.includes(rel(f)) && (code(read(f)).match(FRAME) || []).length > 0);
ok(NOT_MEDIA_FRAMES.every((f) => !/\.src\s*=/.test(code(read(path.join(ROOT, f))))), 'the print frame is given no address');
const looseFrames = frameFiles.filter((f) => (code(read(f)).match(FRAME) || []).some((fr) => !frameOk(fr)));
for (const f of looseFrames) console.error('  frame without sandbox and referrer policy:', rel(f));
ok(frameFiles.length >= 4 && looseFrames.length === 0, `every app frame (${frameFiles.length} files) has a sandbox without popups or top navigation, and a referrer policy`);
// 3. The embed WebViews (players) never fall back to another page: no openLink, one window, every address checked.
const PLAYERS = ['src/listen/OfficialEmbed.tsx', 'src/amritvela/Player.tsx', 'src/amritvela/SoundPlayer.tsx', 'src/gurdwaras/GoogleMap.tsx'];
for (const f of PLAYERS) {
  const t = code(read(path.join(ROOT, f)));
  ok(!/openLink|Linking\./.test(t) && /setSupportMultipleWindows=\{false\}/.test(t) && /onShouldStartLoadWithRequest=\{allow\}/.test(t), `${f}: no openLink, one window, every address decided by allow`);
}
ok(/embedMayLoad\(url, req\.url, req\.isTopFrame\)/.test(read(path.join(ROOT, 'src/listen/OfficialEmbed.tsx'))), 'OfficialEmbed.tsx: the top frame may load only the player\'s own address (embedMayLoad)');
ok(/isAllowedEmbed\(url\)/.test(read(path.join(ROOT, 'src/listen/OfficialEmbed.tsx'))) && /isAllowedEmbed\(url\)/.test(read(path.join(ROOT, 'src/listen/OfficialEmbed.web.tsx'))), 'both embed components refuse an address off the allowlist');
ok(/googleMapMayLoad\(r\.url\)/.test(read(path.join(ROOT, 'src/gurdwaras/GoogleMap.tsx'))) && ['', '.web'].every((x) => /isGoogleMapEmbed\(url\)/.test(read(path.join(ROOT, `src/gurdwaras/GoogleMap${x}.tsx`)))), 'Google\'s map: only its own exact addresses are framed, and the phone\'s WebView may load nothing else');
// 4. No media control falls back to opening a page when something does not play.
ok(['src/listen/NowPlaying.tsx', 'src/listen/MiniPlayer.tsx', 'src/library/components.tsx'].every((f) => !/Open original page|Open the page it came from|Open on site|openLink/.test(code(read(path.join(ROOT, f))))), 'the players and the recording rows offer no source page to open');
// 5. The website, the dashboard and /tv carry the frame allowlist as their CSP.
ok(/installCsp\(\);/.test(read(path.join(ROOT, 'app/_layout.tsx'))) && read(path.join(ROOT, 'src/links/csp.web.ts')).includes('webCsp(') && /CSP_FRAME_SRC.*CSP_MEDIA_SRC/.test(read(path.join(ROOT, 'src/links/embed.ts'))), 'the website sets the frame and media CSP at start-up');
ok(/media\.CSP_FRAME_SRC/.test(read(path.join(ROOT, 'backend/server.js'))) && /media\.CSP_FRAME_SRC/.test(read(path.join(ROOT, 'backend/tvgate.js'))), 'the dashboard and /tv send the same frame allowlist');

if (fail) process.exit(1);
console.log('\nno-direct-open: passed');
