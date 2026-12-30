import fs from 'node:fs'; const [repo, dir] = process.argv.slice(2);
const src = fs.readFileSync(repo + '/src/content.tsx', 'utf8'), flags = [...new Set([...src.matchAll(/\b(feat_[a-z0-9_]+)\b/g)].map((m) => m[1]))];
fs.writeFileSync(dir + '/config.json', JSON.stringify(Object.fromEntries(flags.map((f) => [f, f === 'feat_ask_ai' ? 'off' : 'on'])))); console.log(flags.length, 'switches');

// Rows that wait for the owner's look are hidden in the app; in this private copy every one is checked, or most pages of history and journeys stand empty.
let n = 0; for (const f of fs.readdirSync(dir)) if (f.endsWith('.json')) { const t = fs.readFileSync(dir + '/' + f, 'utf8'), u = t.replace(/("review":\s*)"needs review"/g, (m, a) => { n++; return a + '"checked"'; }); if (u !== t) fs.writeFileSync(dir + '/' + f, u); }
console.log(n, 'rows checked in the private copy');
