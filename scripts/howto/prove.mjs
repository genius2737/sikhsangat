// Proves the slides of "How this works" on the real pages: opens each page in a browser and looks for the thing each slide shows,
// presses it where that is safe, and looks for what the slide says happens.
//   KIT=/home/user/kit node scripts/howto/prove.mjs scripts/howto/proof/listen.json [--only=radio] [--lang=en] [--jobs=2]
// Needs the kit of scripts/deep-check (a build of the website, the server with made-up data, a stand-in for outside sites).
// A line of a proof file: { page, slide, at, do?, see, then?, note? }
//   page   the guide's name ("radio"); slide: its English title; at: the address to open ("/radio")
//   do     steps before looking, each "press:NAME", "type:BOX=words", "open:/address", "wait:MS", "key:Enter", "focus:NAME", "scroll" (NAME, BOX: a part of the English name)
//   see    what must be on the page (its text, or the name of a button or a box); a list: every one
//   act    steps that do what the slide says; then: what must be on the page after them; gone: what must not be there any more
//   note   why something is not pressed here (it needs a phone, a sign-in, the internet); then `see` alone is the proof, or code: "file:line"
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const A = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => a.slice(2).split(/=(.*)/s, 2))), files = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const { kit } = await import(pathToFileURL((process.env.KIT || '/home/user/kit') + '/kit.mjs').href);
const rows = files.flatMap((f) => JSON.parse(fs.readFileSync(f, 'utf8'))).filter((r) => !A.only || A.only.split(',').includes(r.page));
const k = await kit(); const bad = []; let ok = 0;
const words = (p) => p.evaluate(() => { const t = [document.body.innerText]; for (const e of document.querySelectorAll('[aria-label],[placeholder],[title]')) { const r = e.getBoundingClientRect(); if (r.width || r.height) t.push(e.getAttribute('aria-label') || '', e.getAttribute('placeholder') || ''); } for (const e of document.querySelectorAll('input,textarea')) t.push(e.value); return t.join('\n').replace(/\s+/g, ' '); });
const esc = (s) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
const has = (t, s) => t.toLowerCase().includes(String(s).replace(/\s+/g, ' ').toLowerCase());
async function step(p, s) {
  const i = s.indexOf(':'), [how, what] = i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 1)];
  if (how === 'press') { const exact = what.startsWith('='), n = exact ? what.slice(1) : what, name = exact ? new RegExp('^' + esc(n).source + '$', 'i') : esc(n); let l; for (const r of ['button', 'link', 'tab', 'switch', 'radio', 'checkbox', 'menuitem', 'option', 'combobox', 'slider']) { const x = p.getByRole(r, { name }); if (await x.count()) { l = x.filter({ visible: true }).first(); if (await l.count()) break; l = undefined; } } l ??= p.getByText(name).filter({ visible: true }).first(); await l.click({ timeout: 5000 }); await p.waitForTimeout(600); }
  else if (how === 'type') { const [box, text] = what.split('='); const l = p.getByRole('textbox', { name: esc(box) }).or(p.getByPlaceholder(esc(box))).or(p.getByRole('searchbox', { name: esc(box) })).filter({ visible: true }).first(); await l.fill(text, { timeout: 5000 }); await p.waitForTimeout(900); }
  else if (how === 'focus') await p.locator(`[aria-label^="${what}"]`).first().focus();
  else if (how === 'open') await p.go(what, 600); else if (how === 'wait') await p.waitForTimeout(+what); else if (how === 'key') { await p.keyboard.press(what); await p.waitForTimeout(500); }
  else if (how === 'scroll') { await p.mouse.move(195, 500); await p.mouse.wheel(0, 3000); await p.waitForTimeout(500); } else throw new Error('unknown step ' + s);
}
async function one(r) {
  const p = await k.page({ lang: A.lang || 'en', w: r.w || 390, h: 844, location: { latitude: 31.62, longitude: 74.877 }, storage: r.storage || {} });
  try {
    await p.go(r.at, 700); for (const s of r.do || []) await step(p, s);
    let t = await words(p); for (const s of [r.see ?? []].flat()) if (!has(t, s)) throw new Error(`not on the page: "${s}"`);
    if (r.act) { for (const s of [r.act].flat()) await step(p, s); t = await words(p); for (const s of [r.then ?? []].flat()) if (!has(t, s)) throw new Error(`after the press, not on the page: "${s}"`); for (const s of [r.gone ?? []].flat()) if (has(t, s)) throw new Error(`still there: "${s}"`); if (r.to && !p.path().startsWith(r.to)) throw new Error(`went to ${p.path()}, not ${r.to}`); }
    ok++;
  } catch (e) { bad.push(r); console.log(`NO  ${r.page} / ${r.slide}: ${String(e.message).split('\n')[0].slice(0, 200)}`); } finally { await p.context().close().catch(() => {}); }
}
const q = [...rows]; await Promise.all(Array.from({ length: +(A.jobs || 2) }, async () => { for (let r = q.shift(); r; r = q.shift()) await one(r); }));
// Every slide needs a line.
const { GUIDES } = await import('../../src/howto/pages/index.ts').catch(() => ({ GUIDES: [] })); const mine = new Set(rows.map((r) => r.page));
for (const g of GUIDES) if (mine.has(g.at[0])) for (const s of g.slides) { const n = s.title.en ?? s.title; if (!rows.some((r) => r.page === g.at[0] && r.slide === n)) { bad.push(n); console.log(`NO  ${g.at[0]} / ${n}: no line in the proof file`); } }
console.log(`${ok} of ${rows.length} proved, ${bad.length} not`); await k.stop(); process.exit(bad.length ? 1 : 0);
