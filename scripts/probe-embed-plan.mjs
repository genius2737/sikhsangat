// Read-only: what the app does with the SoundCloud and Apple Music links in the live Amritvela data.
import { planLink } from '../src/links/plan.ts';
import { embedFor } from '../src/links/embed.ts';
import fs from 'node:fs';
const f = process.argv[2];
const urls = [...new Set(fs.readFileSync(f, 'utf8').match(/https:\/\/(soundcloud\.com|music\.apple\.com)[^"' ]*/g) || [])];
for (const u of urls.slice(0, 60)) {
  const e = embedFor(u);
  console.log(planLink(u, 'web'), planLink(u, 'ios'), e ? `${e.provider} ${e.kind} ${e.url.slice(0, 70)}` : 'NO EMBED', '|', u.slice(0, 80));
}
