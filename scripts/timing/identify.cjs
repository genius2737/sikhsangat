// Which shabad(s) a kirtan recording sings, using the method of scripts/kirtan-sync (title + audio candidates, controls,
// grade). usage: KIRTAN_WORK=<folder> node identify.cjs <id> <meta.json> <out.json>
// Needs <folder>/kirtan/<id>/emis.f32 + emis.json (mms log-probs, written by track.py).
const fs = require('fs'), path = require('path');
const S = require('../kirtan-sync/kirtan-sync.cjs');
const K = require('../kirtan-sync/kirtan-lines.cjs');

(async () => {
  const [id, metaFile, outFile] = process.argv.slice(2);
  const r = await S.analyse(id, JSON.parse(fs.readFileSync(metaFile, 'utf8')));
  const idx = S.loadIndex();
  const shabads = r.shabad ? r.shabad.split('+').map(Number) : [];
  // The same singable lines, rahao and stanza starts the kirtan batch uses.
  const lines = K.structure(shabads.flatMap((s) => idx.shabadLines(s))).map((u) => ({
    id: u.id, shabad: u.shabad, ang: u.ang, line: u.line, gur: u.gur, refrain: !!u.refrain,
    words: u.words.map((w) => w.text), silent: u.words.map((w) => !w.rom),
  }));
  fs.writeFileSync(outFile, JSON.stringify({ grade: r.grade, shabads, foundBy: r.found_by, cover: r.cover, avgConf: r.avg_conf, lines }));
  fs.rmSync(path.join(S.KDIR, id, 'lines.json'), { force: true });
})().catch((e) => { console.error(e.stack || e.message); process.exit(1); });
