// backend/remindpush.js: calendar reminders sent by Web Push while the page is closed (feat_reminders_fix).
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const R = require('./remindpush');
let n = 0;
const ok = async (name, f) => { await f(); n++; console.log('ok  :', name); };

// A browser's subscription: a real P-256 key, so the payload encryption runs as it does for a real browser.
const ua = crypto.createECDH('prime256v1'); ua.generateKeys();
const sub = (host = 'fcm.googleapis.com', id = 'abc') => ({ endpoint: `https://${host}/fcm/send/${id}`, keys: { p256dh: ua.getPublicKey().toString('base64url'), auth: crypto.randomBytes(16).toString('base64url') } });

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'remindpush-'));
  let t = Date.UTC(2026, 11, 20, 2, 0);
  const sent = [];
  let answer = 201;
  const fetchImpl = async (url, opts) => { sent.push({ url, opts }); return { status: answer, ok: answer < 300 }; };
  const mk = () => R.create(dir, { env: {}, fetchImpl, now: () => t, log: () => {} });
  let p = mk();

  await ok('a key pair is made once and kept, with nothing to set up', async () => {
    const k = p.publicKey();
    assert.strictEqual(Buffer.from(k, 'base64url').length, 65);
    assert.strictEqual(mk().publicKey(), k, 'the same key after a restart');
    assert.ok(fs.existsSync(path.join(dir, 'remind-vapid.json')));
  });
  await ok('the page\'s coming reminders are kept; past, far-off and nameless ones are not', async () => {
    const r = p.sync({ subscription: sub(), fires: [
      { at: t + 60000, title: 'Reminder: Sangrand', body: 'Today: Sangrand', tag: 'a:1' },
      { at: t + 120000, title: 'Gurpurab', body: 'Tomorrow', tag: 'b:1' },
      { at: t - 3600000, title: 'old', tag: 'c:1' },
      { at: t + 500 * 86400000, title: 'far', tag: 'd:1' },
      { at: t + 1000, title: '', tag: 'e:1' },
      { at: t + 60000, title: 'again', tag: 'a:1' },
    ] }, 'https://sangat-saathi.genius2737.workers.dev');
    assert.strictEqual(r.kept, 2);
    assert.deepStrictEqual(p.fires(sub().endpoint).map((f) => f.tag), ['a:1', 'b:1']);
  });
  await ok('only a browser push service is accepted', async () => {
    assert.throws(() => p.sync({ subscription: sub('evil.example.com'), fires: [] }), /push subscription/);
    assert.throws(() => p.sync({ subscription: sub(), fires: 'x' }), /list/);
  });
  await ok('nothing is sent before its time', async () => {
    const r = await p.tick();
    assert.strictEqual(r.sent, 0); assert.strictEqual(sent.length, 0);
  });
  await ok('at its time it is sent, encrypted and signed, with the tag the page uses', async () => {
    t += 61000;
    const r = await p.tick();
    assert.strictEqual(r.sent, 1);
    const s = sent[0];
    assert.strictEqual(s.url, sub().endpoint);
    assert.strictEqual(s.opts.headers['Content-Encoding'], 'aes128gcm');
    assert.match(s.opts.headers.Authorization, /^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=[\w-]{87}$/);
    const claims = JSON.parse(Buffer.from(s.opts.headers.Authorization.split(' ')[1].slice(2).split('.')[1], 'base64url').toString());
    assert.strictEqual(claims.aud, 'https://fcm.googleapis.com');
    assert.strictEqual(claims.sub, 'https://sangat-saathi.genius2737.workers.dev', 'the subject is the app\'s own address');
    assert.ok(Buffer.isBuffer(s.opts.body) && s.opts.body.length > 86);
    assert.deepStrictEqual(p.fires(sub().endpoint).map((f) => f.tag), ['b:1'], 'sent once, then gone');
    assert.strictEqual((await p.tick()).sent, 0, 'not sent twice');
  });
  await ok('the list survives a restart', async () => {
    p = mk();
    assert.deepStrictEqual(p.fires(sub().endpoint).map((f) => f.tag), ['b:1']);
  });
  await ok('a failed send is tried again; one 6 hours late is dropped, not sent late', async () => {
    answer = 500; t += 60000;
    assert.strictEqual((await p.tick()).failed, 1);
    assert.strictEqual(p.fires(sub().endpoint).length, 1, 'kept for the next try');
    t += 7 * 3600000;
    const r = await p.tick();
    assert.strictEqual(r.dropped, 1); assert.strictEqual(p.count(), 0, 'nothing left: the browser is forgotten');
  });
  await ok('a gone subscription (410) is forgotten', async () => {
    answer = 410;
    p.sync({ subscription: sub(undefined, 'two'), fires: [{ at: t + 1000, title: 'x', tag: 'x:1' }] }, '');
    t += 2000;
    await p.tick();
    assert.strictEqual(p.count(), 0);
  });
  await ok('no reminders, or Stop: the browser is forgotten', async () => {
    answer = 201;
    p.sync({ subscription: sub(undefined, 'three'), fires: [{ at: t + 60000, title: 'x', tag: 'x:2' }] }, '');
    assert.strictEqual(p.count(), 1);
    p.sync({ subscription: sub(undefined, 'three'), fires: [] }, '');
    assert.strictEqual(p.count(), 0);
    p.sync({ subscription: sub(undefined, 'four'), fires: [{ at: t + 60000, title: 'x', tag: 'x:3' }] }, '');
    assert.strictEqual(p.forget(sub(undefined, 'four').endpoint), 1);
    assert.strictEqual(p.count(), 0);
  });
  await ok('keys from the environment win (the same ones as news alerts)', async () => {
    const k = require('./newspush').makeVapidKeys();
    const q = R.create(dir, { env: { VAPID_PUBLIC_KEY: k.publicKey, VAPID_PRIVATE_KEY: k.privateKey, VAPID_SUBJECT: 'mailto:owner@example.org' }, fetchImpl, now: () => t, log: () => {} });
    assert.strictEqual(q.publicKey(), k.publicKey);
  });
  await ok('wired: the route, the 30-second check, the web worker and the app', async () => {
    const root = path.join(__dirname, '..');
    const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
    const srv = rd('backend/server.js');
    assert.match(srv, /parts\[1\] === 'reminders' && parts\[2\] === 'push'/);
    assert.match(srv, /feat_reminders_fix !== 'on'\) return send\(res, 404/);
    assert.match(srv, /remindPush\.start\(\(\) => loadConfig\(\)\.feat_reminders_fix === 'on'\)/);
    const sw = rd('public/news-sw.js');
    assert.match(sw, /sangat-saathi-reminder/); assert.match(sw, /data\.path/); assert.match(sw, /'sangat-saathi-reminder': '\/calendar'/);
    const st = rd('src/calendar/remindStore.ts');
    assert.match(st, /\/api\/reminders\/push/);
    assert.match(st, /await webSubscription\(/); assert.match(rd('src/alerts/webpush.ts'), /pushManager\.subscribe/, 'the one push address of the website');
    assert.match(st, /const pushTag = \(r: Reminder, f: Fire\) => `\$\{r\.id\}:\$\{f\.at\.getTime\(\)\}`/);
    assert.match(st, /const key = `\$\{r\.id\}:\$\{f\.at\.getTime\(\)\}`/, 'the page uses the same tag');
  });
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`\nremindpush: ${n} tests passed`);
})().catch((e) => { console.error(e); process.exit(1); });
