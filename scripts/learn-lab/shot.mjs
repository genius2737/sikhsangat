// Paints pages of the app to PNG, with no browser. See README.md.
//   node shot.mjs <repo> <outdir> [--only home,step1] [--lang en,pa,hi] [--dark] [--age adults] [--width 390]
import fs from 'node:fs'; import path from 'node:path'; import { fork } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { bundle } from './build.mjs'; import { open } from './run.mjs'; import { paint } from './paint.mjs'; import { SCENES } from './scenes.mjs';

export async function shoot(page, base, { full = true, first = true } = {}) {
  const made = [];
  const save = async (name, h) => { const l = await page.measure(h); fs.writeFileSync(name, await paint(l, { width: page.width, height: h, theme: page.theme, title: page.lab.header.title, side: page.side, scale: page.width > 700 ? 1 : 2 })); made.push(name); return l; };
  const l = page.layout();
  if (first) await save(base + '.first.png', page.height);
  if (full) { // the whole page: the main scroller given all the room it asks for
    const sc = l.all.filter((b) => b.type === 'RnScrollView' && !b.node.props.horizontal && b.w > page.width * 0.4).sort((a, b) => b.w * b.h - a.w * a.h)[0];
    const need = sc?.kids[0] ? Math.max(0, sc.kids[0].h - sc.h) : 0;
    if (need > 4) await save(base + '.full.png', Math.ceil(page.height + need)); else if (!first) await save(base + '.full.png', page.height);
  }
  return made;
}
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]?.startsWith('--') || process.argv[i + 1] === undefined ? true : process.argv[i + 1]; };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '../..')), out = path.resolve(process.argv[3] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), 'out', path.basename(root)));
  fs.mkdirSync(out, { recursive: true });
  if (!process.env.LAB_JOBS) {
    const t0 = Date.now(), file = await bundle(root);
    const names = arg('only') ? String(arg('only')).split(',') : Object.keys(SCENES), langs = String(arg('lang', 'en')).split(','), widths = String(arg('width', '390')).split(','), darks = arg('dark') === 'both' ? [false, true] : [!!arg('dark')];
    const jobs = []; for (const n of names) for (const lang of langs) for (const w of widths) for (const dark of darks) jobs.push({ n, lang, w: +w, dark });
    const N = Math.min(4, jobs.length);
    const lines = (await Promise.all(Array.from({ length: N }, (_, k) => new Promise((ok) => { const c = fork(fileURLToPath(import.meta.url), process.argv.slice(2), { env: { ...process.env, LAB_FILE: file, LAB_JOBS: JSON.stringify(jobs.filter((_, i) => i % N === k)) }, stdio: ['ignore', 'pipe', 'pipe', 'ipc'] }); let s = ''; c.stdout.on('data', (d) => (s += d)); c.stderr.on('data', (d) => (s += d)); c.on('close', () => ok(s)); })))).join('');
    console.log(lines.trim()); console.log(`${jobs.length} scenes in ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${out}`);
  } else {
    for (const j of JSON.parse(process.env.LAB_JOBS)) {
      const sc = SCENES[j.n]; if (!sc) { console.log('no scene called ' + j.n); continue; }
      const age = arg('age', undefined);
      const base = path.join(out, [j.n, j.lang === 'en' ? '' : j.lang, j.dark ? 'dark' : '', j.w === 390 ? '' : j.w, age && sc.age ? age : ''].filter(Boolean).join('-'));
      try {
        const page = await open({ root, file: process.env.LAB_FILE, age: 'adults', ...sc, ...(age && sc.age !== null ? { age } : {}), path: sc.path, lang: j.lang, dark: j.dark, width: j.w, height: j.w > 700 ? 900 : 844 });
        await shoot(page, base);
        console.log((page.errors.length ? 'errors ' : 'ok ') + path.basename(base) + (page.errors.length ? ' ' + page.errors[0].slice(0, 300) : ''));
        await page.close();
      } catch (e) { console.log('FAIL ' + j.n + ' ' + e.stack.split('\n').slice(0, 3).join(' ')); }
    }
    process.exit(0);
  }
}
