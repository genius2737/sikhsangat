// Cannot play inside (backend/cannotplay.js) and the radio rules of owner request v5, part 1.4 and 1.5.
// Run: node backend/cannotplay.test.js (part of backend npm test, so CI runs it). No network.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const C = require('./cannotplay');
const M = require('./mediaresolve');

let fail = 0;
const ok = (c, msg) => { if (c) console.log('ok  :', msg); else { console.error('FAIL:', msg); fail++; } };
const ROOT = path.join(__dirname, '..');
const seed = (c) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'seed', `${c}.json`), 'utf8')); } catch { return []; } };

// Rows
ok(C.radioRow({ name: 'A', stream: 'https://r.example.org/live', url: 'https://r.example.org' }) === null, 'a station with an https stream plays');
ok(C.radioRow({ name: 'B', url: 'https://www.youtube.com/c/SGPCAmritsar-official' }) === null, 'a known YouTube channel plays in the nocookie embed');
ok(C.radioRow({ name: 'C', url: 'https://desiradio.org.uk/listen-now/' }).hiddenFromApp, 'a station with only a website: hidden from the app, with a reason');
ok(C.radioRow({ name: 'D', stream: 'http://r.example.org/live.mp3', url: 'https://r.example.org' }).reason === C.WHY.insecure, 'a plain http stream: the http reason');
ok(C.radioRow({ name: 'E', embed: 'https://player.example.org/embed', url: 'https://example.org' }) !== null, 'an embed off the allowlist does not count as playing');
ok(C.linkRow({ url: 'https://www.gurmatveechar.com/audios/x' }).shownAs === 'Read the page here', 'a page row stays as Read the page here');
ok(C.linkRow({ url: 'https://play.sikhnet.com/album/x' }) === null && C.linkRow({ url: 'https://sikhlive.com/Kirtan1.html' }) === null, 'SikhNet Play and SikhLive.com pages play in the app\'s own player (19 Dec 2026): not counted');
ok(C.linkRow({ url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }) === null, 'a YouTube row plays in the allowed embed');
ok(C.linkRow({ url: 'https://play.sikhnet.com/album/x', stream: 'https://media.example.org/a.mp3' }) === null, 'a row with an https stream plays');

// The starter lists
const r = C.report(seed);
const radio = r.items.filter((i) => i.list === 'radio').map((i) => i.title).sort();
ok(JSON.stringify(radio) === JSON.stringify(['Baani.Net Kirtan Radio', 'Desi Radio']), `radio: exactly Desi Radio and Baani.Net cannot play inside (${radio.join(', ')})`);
ok(r.items.filter((i) => i.list === 'history_links').length === 122 && r.items.filter((i) => i.list === 'history_links').every((i) => i.hiddenOnWeb && !i.hiddenFromApp), '122 Sikh History pages: hidden on the website by design, shown in the phone app');
ok(r.items.every((i) => i.reason && i.title), 'every item has a title and a reason');
const shownRadio = seed('radio').filter((x) => !['hidden', 'needs review'].includes(String(x.status || '')));
const playing = shownRadio.filter((x) => !C.radioRow(x));
ok(playing.length === 16, `16 stations play inside the app (${playing.length})`);
ok(playing.every((x) => !x.stream || /^https:\/\//.test(x.stream)), 'every station stream the app plays is https');

// The copy of WEB_HIDDEN_HOSTS matches the app's
const appLinks = fs.readFileSync(path.join(ROOT, 'src', 'links', 'logic.ts'), 'utf8');
ok(appLinks.includes(`export const WEB_HIDDEN_HOSTS = ${JSON.stringify(C.WEB_HIDDEN_HOSTS).replace(/"/g, "'").replace(/,/g, ', ')};`), 'WEB_HIDDEN_HOSTS is the same list as src/links/logic.ts');

// Android: trust the SGPC streams' root for live.sgpc.net only, and no plain http anywhere (plugins/withRadioNetwork.js)
const plugin = require('../plugins/withRadioNetwork');
const xml = plugin.xml();
ok(/<base-config cleartextTrafficPermitted="false">/.test(xml) && !/cleartextTrafficPermitted="true"/.test(xml), 'Android: plain http stays off for every host');
ok(JSON.stringify(plugin.DOMAINS) === '["live.sgpc.net"]' && /<domain includeSubdomains="false">live\.sgpc\.net<\/domain>/.test(xml), 'Android: the extra root is trusted for live.sgpc.net only');
const pem = fs.readFileSync(plugin.CERT_SRC, 'utf8');
const cert = new crypto.X509Certificate(pem);
ok(cert.fingerprint256 === '40:F6:AF:03:46:A9:9A:A1:CD:1D:55:5A:4E:9C:CE:62:C7:F9:63:46:03:EE:40:66:15:83:3D:C8:C8:D0:03:67' && /emSign Root CA - G1/.test(cert.subject), 'the certificate file is emSign Root CA - G1 (Mozilla list fingerprint)');
ok(!/PRIVATE KEY/.test(pem), 'the certificate file holds no key');
const app = JSON.parse(fs.readFileSync(path.join(ROOT, 'app.json'), 'utf8')).expo;
ok(app.plugins.includes('./plugins/withRadioNetwork'), 'app.json uses the plugin');
ok(app.android.package === 'com.sangatsaathi.app' && app.ios.bundleIdentifier === 'com.sangatsaathi.app', 'app ids are com.sangatsaathi.app (owner to confirm before the first store upload)');

// The four allowed players are the only frames the CSPs allow
ok(M.CSP_FRAME_SRC === "frame-src 'self' https://www.youtube-nocookie.com https://w.soundcloud.com https://open.spotify.com https://embed.music.apple.com https://www.openstreetmap.org", 'frame-src: the allowlist and the map only');

if (fail) { console.error(`\n${fail} failed`); process.exit(1); }
console.log('\ncannot play inside and radio: all passed');
