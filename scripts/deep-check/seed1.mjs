import fs from 'node:fs'; import { seed } from './driver/seed.mjs';
const repo = process.argv[2], dir = process.argv[3]; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
await seed({ repo, dir, port: 7301, standin: 7300 });
const src = fs.readFileSync(repo + '/src/content.tsx', 'utf8'), flags = [...new Set([...src.matchAll(/\b(feat_[a-z0-9_]+)\b/g)].map((m) => m[1]))];
fs.writeFileSync(dir + '/config.json', JSON.stringify(Object.fromEntries(flags.map((f) => [f, f === 'feat_ask_ai' ? 'off' : 'on'])))); console.log(flags.length, 'switches on'); process.exit(0);
