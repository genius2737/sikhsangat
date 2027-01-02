// The Android app as a download from our own address (owner, 30 Dec 2026: "may not have an app that can open this content", again and
// again). A chat or a file app often hands an APK on without saying what it is, and then the phone does not know what opens it. Here the
// phone's browser gets it from a page with one button, with its right kind and name, and the phone offers to install it.
//   GET /api/app                      the page: the button and the steps, in English, Punjabi and Hindi
//   GET /api/app/Sangat-Saathi.apk    the file: DATA_DIR/phone-app/Sangat-Saathi.apk, put there by the owner's own update
//   GET /api/app/version              { version, bytes }: the app asks it, and tells the person when theirs is older (src/updates/appFile.ts)
// DATA_DIR/phone-app/version.txt holds its version. Without the file all three answer 404, and version also while version.txt says none. Nothing else is served from that folder.
const fs = require('fs');
const path = require('path');
const { rangeOf } = require('./sehaj');

const NAME = 'Sangat-Saathi.apk', TYPE = 'application/vnd.android.package-archive';
const STEPS = [
  ['en', 'English', 'Open this page in Chrome on your Android phone and press the button.', 'When it has come, press Open. If the phone asks, allow Chrome to install apps, then go back.', 'Press Install, or Update. What you have saved in the app stays.', 'If you do not see Open: Chrome, the three dots, Downloads, Sangat-Saathi.'],
  ['pa', 'ਪੰਜਾਬੀ', 'ਇਹ ਪੰਨਾ ਆਪਣੇ ਐਂਡਰਾਇਡ ਫ਼ੋਨ ਦੇ Chrome ਵਿੱਚ ਖੋਲ੍ਹੋ ਅਤੇ ਬਟਨ ਦਬਾਓ।', 'ਜਦੋਂ ਆ ਜਾਵੇ, Open ਦਬਾਓ। ਜੇ ਫ਼ੋਨ ਪੁੱਛੇ, Chrome ਨੂੰ ਐਪ ਲਗਾਉਣ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ, ਫਿਰ ਵਾਪਸ ਆਓ।', 'Install ਜਾਂ Update ਦਬਾਓ। ਐਪ ਵਿੱਚ ਸੰਭਾਲਿਆ ਸਭ ਕੁਝ ਰਹਿੰਦਾ ਹੈ।', 'ਜੇ Open ਨਾ ਦਿਸੇ: Chrome, ਤਿੰਨ ਬਿੰਦੀਆਂ, Downloads, Sangat-Saathi।'],
  ['hi', 'हिंदी', 'यह पन्ना अपने एंड्रॉइड फ़ोन के Chrome में खोलें और बटन दबाएँ।', 'जब आ जाए, Open दबाएँ। अगर फ़ोन पूछे, Chrome को ऐप लगाने की अनुमति दें, फिर वापस आएँ।', 'Install या Update दबाएँ। ऐप में सहेजा सब कुछ रहता है।', 'अगर Open न दिखे: Chrome, तीन बिंदु, Downloads, Sangat-Saathi।'],
];
function page(version, bytes) {
  const size = `${Math.round(bytes / 1048576)} MB`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Sangat Saathi for Android</title><style>
body{margin:0;background:#F5EFE4;color:#12303F;font:18px/1.6 system-ui,sans-serif}main{max-width:560px;margin:0 auto;padding:28px 20px 48px}h1{font-size:28px;line-height:1.25;margin:0 0 6px}h2{font-size:18px;margin:26px 0 4px}p{margin:0 0 10px}
a.get{display:block;background:#12303F;color:#F5EFE4;text-align:center;text-decoration:none;font-weight:700;font-size:22px;padding:20px 12px;border-radius:18px;margin:18px 0 8px}ol{margin:0;padding-left:24px}li{margin:4px 0}[lang=pa],[lang=hi]{line-height:1.9}small{color:#4d6069}
</style></head><body><main><h1>Sangat Saathi</h1><p>For Android phones${version ? `, version ${version}` : ''}</p><a class="get" href="/api/app/${NAME}" download="${NAME}">Download the app</a><p><small>${size}. Use Wi-Fi if you can.</small></p>
${STEPS.map(([lang, name, a, b, c, d]) => `<section lang="${lang}"><h2>${name}</h2><ol><li>${a}</li><li>${b}</li><li>${c}</li></ol><p><small>${d}</small></p></section>`).join('\n')}
</main></body></html>`;
}

function versionIn(dir) { try { return (fs.readFileSync(path.join(dir, 'version.txt'), 'utf8').match(/^\uFEFF?(\d+\.\d+\.\d+)\s*$/) || [])[1] || ''; } catch { return ''; } }

module.exports = ({ dir, send }) => (req, res, what) => {
  if (what !== undefined && what !== NAME && what !== 'version') return send(res, 404, { error: 'not found' });
  fs.stat(path.join(dir, NAME), (err, st) => {
    if (err || !st.isFile() || !st.size) return send(res, 404, { error: 'The Android app is not on this server' });
    const version = versionIn(dir);
    if (what === 'version') return version ? send(res, 200, { version, bytes: st.size }, { 'Cache-Control': 'no-store' }) : send(res, 404, { error: 'The version is not known' });
    if (what === undefined) {
      const body = Buffer.from(page(version, st.size));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': body.length, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" });
      return res.end(req.method === 'HEAD' ? undefined : body);
    }
    const range = rangeOf(req.headers.range, st.size); // a download that broke off goes on where it was
    if (range && !range.length) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    const [first, last] = range || [0, st.size - 1];
    res.writeHead(range ? 206 : 200, {
      'Content-Type': TYPE, 'Content-Disposition': `attachment; filename="${NAME}"`, 'Content-Length': last - first + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache, no-transform',
      ETag: `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`, 'X-Content-Type-Options': 'nosniff', ...(range ? { 'Content-Range': `bytes ${first}-${last}/${st.size}` } : {}),
    });
    if (req.method === 'HEAD') return res.end();
    const file = fs.createReadStream(path.join(dir, NAME), { start: first, end: last });
    file.on('error', () => res.destroy());
    res.on('close', () => file.destroy());
    file.pipe(res);
  });
};
// For the dashboard: which app file is given out; null without one.
module.exports.given = (dir) => { try { const st = fs.statSync(path.join(dir, NAME)); return st.size ? { version: versionIn(dir), bytes: st.size, at: st.mtime.toISOString() } : null; } catch { return null; } };
module.exports.NAME = NAME;
module.exports.TYPE = TYPE;
