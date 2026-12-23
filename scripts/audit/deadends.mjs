// Offline audit: a card that says a screen is switched off, needs the server, or was opened by a link to something that
// is not there must offer a way on (a button), not only the sentence (AUDIT-REPORT L5). Reads app/ and src/.
// Exports deadEnds() for the test; run directly to print the list.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

// Learn Harmonium is another worker's part (offline audit brief): its cards are listed in WORKER-REPORT.md instead.
export const NOT_OURS = [/^app\/harmonium\//, /^src\/harmonium\//];

// The sentence of a card that ends the screen: switched off, no server, a bad or old link.
const ENDS = /not switched on|\b(?:T|L|S|w|TEXT|src)\.(?:off|notOn|noServer|badLink|ownGone)\b|body=\{off\}|could not be found|is not available/;

/** The cards in one file's text that end a screen with no button. */
export function scanText(text) {
  const out = [];
  text.split('\n').forEach((ln, i) => {
    if (/^\s*\/\//.test(ln)) return;
    for (const m of ln.matchAll(/<StateNote\b.*?(?:\/>|<\/StateNote>)/g)) {
      const el = m[0];
      if (!ENDS.test(el)) continue;
      if (/\baction=|<HomeButton\b|<Button\b/.test(el)) continue;
      out.push({ line: i + 1, card: el.slice(0, 120) });
    }
    // A plain sentence that ends a whole screen: <Screen ...>...<P>...not switched on...</P></Screen>
    if (/<Screen\b/.test(ln) && /not switched on/.test(ln) && !/<HomeButton\b|<Button\b|<StateNote\b/.test(ln)) out.push({ line: i + 1, card: ln.trim().slice(0, 120) });
    // A bare "switched off" sentence in a Text, outside any card: <Text ...>{L(TEXT.off)}</Text>
    else if (/<Text\b[^>]*>\s*\{\s*\w+\(\s*(?:TEXT|V|S|T)\.off\s*\)\s*\}\s*<\/Text>/.test(ln) && !/<HomeButton\b|<Button\b|<StateNote\b/.test(ln)) out.push({ line: i + 1, card: ln.trim().slice(0, 120) });
  });
  return out;
}

/** Cards that end a screen with no button, in app/ and src/. */
export function deadEnds() {
  const out = [];
  const files = [...walk(path.join(ROOT, 'app')), ...walk(path.join(ROOT, 'src'))].filter((f) => /\.tsx$/.test(f));
  for (const f of files) {
    const r = rel(f);
    if (NOT_OURS.some((x) => x.test(r))) continue;
    for (const x of scanText(fs.readFileSync(f, 'utf8'))) out.push({ file: r, ...x });
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const d = deadEnds();
  for (const x of d) console.log(`${x.file}:${x.line}\t${x.card}`);
  console.log(`${d.length} card(s) with no way on`);
}
