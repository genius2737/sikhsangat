import fs from 'node:fs'; const [repo, dir] = process.argv.slice(2);
const src = fs.readFileSync(repo + '/src/content.tsx', 'utf8'), flags = [...new Set([...src.matchAll(/\b(feat_[a-z0-9_]+)\b/g)].map((m) => m[1]))];
fs.writeFileSync(dir + '/config.json', JSON.stringify(Object.fromEntries(flags.map((f) => [f, f === 'feat_ask_ai' ? 'off' : 'on'])))); console.log(flags.length, 'switches');
