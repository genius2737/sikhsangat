// Playwright for the kit: every outside address goes to the local stand-in. LIVE=1: the real internet, in Google Chrome.
const pw = require(process.env.PW_DIR + '/node_modules/playwright'), fs = require('fs');
const LIVE = process.env.LIVE === '1', real = pw.chromium.launch.bind(pw.chromium);
const base = ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'];
const args = LIVE ? base : [...base, '--host-resolver-rules=MAP * 127.0.0.1:8443, EXCLUDE localhost, EXCLUDE 127.0.0.1', '--ignore-certificate-errors-spki-list=' + fs.readFileSync('/home/user/kit/cert/spki.txt', 'utf8').trim(), '--no-proxy-server'];
const chromium = Object.create(pw.chromium);
chromium.launch = (o = {}) => real({ ...o, ...(process.env.CHROME === '1' || LIVE ? { channel: 'chrome' } : {}), headless: true, args: [...args, ...(o.args || [])] });
module.exports = { ...pw, chromium, devices: pw.devices };
