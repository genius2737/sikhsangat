// usage: node deploy-kirtan.cjs [--data-dir DIR] [--dry-run]
// Copies kirtan line timings to the app: kirtan/<id>/lines.json -> DATA_DIR/wordsync/<id>.json, only when the file is
// valid, graded A or B and marked deployable yes. It never changes or overwrites a paath (or word-level) timing file:
// if DATA_DIR/wordsync/<id>.json exists and is not kind "kirtan", that track is skipped. Log: kirtan/deploy.log.
const fs = require('fs'), path = require('path');
const S = require('./kirtan-sync.cjs');
const V = (() => { for (const p of ['./kirtanlines.js', '../../backend/kirtanlines.js']) { try { return require(p); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } } throw new Error('kirtanlines.js not found'); })();

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const DATA = opt('--data-dir', S.DATA_DIR), DRY = argv.includes('--dry-run');
const OUT = path.join(DATA, 'wordsync'), LOG = path.join(S.KDIR, 'deploy.log');
const log = (s) => { const l = `${new Date().toISOString().replace('T', ' ').slice(0, 19)} ${s}`; if (!DRY) fs.appendFileSync(LOG, l + '\n'); console.log(l); };

function deploy() {
  const ids = fs.readdirSync(S.KDIR).filter((n) => /^[0-9a-f]{12}$/.test(n) && fs.existsSync(path.join(S.KDIR, n, 'lines.json')));
  const n = { copied: 0, same: 0, notReady: 0, paath: 0, bad: 0 };
  if (!DRY) fs.mkdirSync(OUT, { recursive: true });
  for (const id of ids) {
    let k;
    try { k = V.checkKirtanLines(JSON.parse(fs.readFileSync(path.join(S.KDIR, id, 'lines.json'), 'utf8')), id); }
    catch (e) { n.bad++; log(`  ${id} skipped: file refused (${e.message})`); continue; }
    if (!V.servable(k)) { n.notReady++; continue; }
    const target = path.join(OUT, id + '.json');
    if (fs.existsSync(target)) {
      let old = null; try { old = JSON.parse(fs.readFileSync(target, 'utf8')); } catch (e) { /* unreadable: still not ours */ }
      if (!V.isKirtanFile(old)) { n.paath++; log(`  ${id} skipped: ${target} holds other timings (paath or word level); never overwritten`); continue; }
      if (fs.readFileSync(target, 'utf8') === fs.readFileSync(path.join(S.KDIR, id, 'lines.json'), 'utf8')) { n.same++; continue; }
    }
    if (!DRY) { fs.copyFileSync(path.join(S.KDIR, id, 'lines.json'), target + '.tmp'); fs.renameSync(target + '.tmp', target); }
    n.copied++; log(`  ${id} ${DRY ? 'would copy' : 'copied'}: grade ${k.grade}, ${k.sequence.length} occurrences, ${k.bani_or_shabad.slice(0, 60)}`);
  }
  log(`deploy${DRY ? ' (dry run)' : ''} to ${OUT}: ${n.copied} copied, ${n.same} unchanged, ${n.notReady} not A/B or not deployable, ${n.paath} skipped (other timings there), ${n.bad} refused`);
  return n;
}
module.exports = { deploy };
if (require.main === module) deploy();
