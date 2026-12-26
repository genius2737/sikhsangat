// The update's switch-on step (scripts/switch-on.js). Run: node switchon.test.js
const assert = require('assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const { switchOn } = require('./scripts/switch-on');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'switch on ')), data = path.join(dir, 'live data'), file = path.join(data, 'config.json');
fs.mkdirSync(data);
const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
const t = (name, fn) => { fn(); console.log(`ok  : ${name}`); };
try {
  t('only the named switches change, a missing one is added, and the old file is kept', () => {
    const old = '\uFEFF' + JSON.stringify({ appName: 'ਸੰਗਤ', feat_news: 'off', feat_kirat: 'off', feat_simran: 'on' });
    fs.writeFileSync(file, old);
    const r = switchOn(data, ['feat_news', 'feat_simran', 'feat_new_one'], path.join(dir, 'b'));
    assert.deepStrictEqual(r.turned, ['feat_news', 'feat_new_one']);
    assert.deepStrictEqual(read(), { appName: 'ਸੰਗਤ', feat_news: 'on', feat_kirat: 'off', feat_simran: 'on', feat_new_one: 'on' });
    assert.strictEqual(fs.readFileSync(r.backup, 'utf8'), old);
  });
  t('a second run changes nothing and keeps no second copy', () => {
    const before = fs.statSync(file).mtimeMs;
    assert.deepStrictEqual(switchOn(data, ['feat_news'], path.join(dir, 'b')), { turned: [], backup: '' });
    assert.strictEqual(fs.statSync(file).mtimeMs, before); assert.strictEqual(fs.readdirSync(path.join(dir, 'b')).length, 1);
  });
  t('a damaged file, a wrong name and a missing file are refused, and nothing is written', () => {
    assert.throws(() => switchOn(data, ['accent']), /not a switch/); assert.throws(() => switchOn(data, []), /no switch/);
    fs.writeFileSync(file, '{"feat_news": '); assert.throws(() => switchOn(data, ['feat_news']), /damaged/);
    assert.strictEqual(fs.readFileSync(file, 'utf8'), '{"feat_news": ');
    assert.throws(() => switchOn(path.join(dir, 'none'), ['feat_news']), /no config\.json/);
  });
  t('from the command line, with spaces in the folder names; every switch the update names is a real one', () => {
    fs.writeFileSync(file, '{"feat_news":"off"}');
    const run = (...a) => spawnSync(process.execPath, [path.join(__dirname, 'scripts', 'switch-on.js'), ...a], { env: { ...process.env, DATA_DIR: data }, encoding: 'utf8' });
    const r = run('feat_news', '--backup', path.join(dir, 'c d'));
    assert.strictEqual(r.status, 0, r.stderr); assert.match(r.stdout, /Switched on: feat_news\./); assert.strictEqual(read().feat_news, 'on');
    assert.strictEqual(run('nonsense').status, 1);
    const src = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
    for (const k of ['feat_news', 'feat_news_alerts', 'feat_affirmations', 'feat_three_scripts', 'feat_karaoke_scripts', 'feat_quote_meaning_toggle']) assert(src.includes(`key: '${k}'`), k);
  });
  console.log('\nAll switch-on checks passed.');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
