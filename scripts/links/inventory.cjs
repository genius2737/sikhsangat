#!/usr/bin/env node
// Owner request D (29 Nov 2026): every outside link and open-URL call in the app, the seed data, the live data folder
// (which holds dashboard-added rows) and the code, with screen, count, site, type, and what happens on the web and on
// the phone. Optional --probe asks each site once (one sample page) whether it lets other sites frame it, by reading
// only the response headers (X-Frame-Options, Content-Security-Policy frame-ancestors); the page itself is not kept.
//
//   node scripts/links/inventory.cjs [--data <DATA_DIR>] [--probe] [--out <file.md>] [--json <file.json>]
const fs = require('fs');
const path = require('path');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(__dirname, '..', '..');
const DATA = arg('--data', 'C:\\Users\\Welcome\\sangat-saathi-work\\data\\backend');

// Which screen shows each list, and what kind of link each field is.
//   page: a web page the person opens. media: audio the app plays itself. embed: a provider's player frame.
const LISTS = {
  history_links: { screen: 'Sikh History' },
  katha_links: { screen: 'Katha' },
  kirtan_links: { screen: 'Listen > Kirtan, Kirtan library (portals)' },
  dhadi_links: { screen: 'Dhadi Vaar and SikhSong' },
  speeches_links: { screen: 'Speeches' },
  videos_links: { screen: 'Videos' },
  meditative_links: { screen: 'Meditative Gurbani' },
  paath_links: { screen: 'Paath audio (official links)' },
  vyakhya: { screen: 'Vyakhya' },
  sources: { screen: 'Granths and sources' },
  radio: { screen: 'Radio, Listen > Radio', fields: { stream: 'media', embed: 'embed' } },
  kirtan: { screen: 'Listen > Kirtan list', fields: { stream: 'media' } },
  news: { screen: 'News', fields: { link: 'page' } },
  library: { screen: 'Library (player)', fields: { url: 'media', page: 'page' } },
  bani_audio: { screen: 'Paath audio (recordings, permission pending)' },
  granth_audio: { screen: 'Paath audio and the reading pages (Vaaran and Granths, permission pending)' },
  announcements: { screen: 'Home announcements' },
  events: { screen: 'Calendar' },
  gurus: { screen: 'Gurus' },
  sakhis: { screen: 'Sakhis' },
};
const SKIP_FILES = /seed|backup|bak|before|moved|failures|accounts|sessions|version|config|progress/;

function urlsIn(v, key, out) {
  if (typeof v === 'string' && /^https?:\/\//i.test(v)) out.push({ key, url: v });
  else if (Array.isArray(v)) v.forEach((x) => urlsIn(x, key, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) urlsIn(x, /^[0-9a-f]{12}$|^\d+$/.test(k) ? key : k, out);
  return out;
}
const hostOf = (u) => { try { return new URL(u).host.replace(/^www\./, ''); } catch { return '?'; } };

function scanData(dir, label) {
  const rows = [];
  if (!fs.existsSync(dir)) return rows;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json') && !SKIP_FILES.test(x))) {
    let j; try { j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { continue; }
    const list = f.replace(/\.json$/, '');
    const meta = LISTS[list] || { screen: `(${list})` };
    for (const { key, url } of urlsIn(j, '', [])) rows.push({ where: label, list, screen: meta.screen, field: key, type: (meta.fields || {})[key] || (key === 'stream' ? 'media' : key === 'embed' ? 'embed' : 'page'), host: hostOf(url), url });
  }
  return rows;
}

// Calls in the code that send the person out of the app directly.
const OPENERS = /Linking\.openURL\(|openBrowserAsync\(|window\.open\(/;
function scanCode() {
  const hits = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!/node_modules|^\./.test(e.name)) walk(p); continue; }
      if (!/\.(tsx?|jsx?)$/.test(e.name) || /\.test\./.test(e.name)) continue;
      fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((line, i) => {
        if (OPENERS.test(line) && !/^\s*\/\//.test(line)) hits.push({ file: path.relative(ROOT, p).replace(/\\/g, '/'), line: i + 1, text: line.trim().slice(0, 140) });
      });
    }
  };
  walk(path.join(ROOT, 'app'));
  walk(path.join(ROOT, 'src'));
  return hits;
}

// Reads only the headers of one page per site. The body is never read (the request is aborted after the headers).
async function probe(url) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (link check)' } });
    const xfo = (r.headers.get('x-frame-options') || '').trim();
    const csp = r.headers.get('content-security-policy') || '';
    const fa = (csp.match(/frame-ancestors[^;]*/i) || [''])[0].trim();
    try { ctl.abort(); } catch {}
    return { status: r.status, xfo, frameAncestors: fa, framing: r.status >= 400 ? 'unknown' : framingFrom(xfo, fa) };
  } catch (e) {
    return { status: 0, xfo: '', frameAncestors: '', framing: 'unknown', error: String(e.name === 'AbortError' ? 'timeout' : e.message).slice(0, 80) };
  } finally { clearTimeout(timer); }
}
// 'blocked' when the site forbids framing by others; 'allowed' when nothing forbids it.
function framingFrom(xfo, fa) {
  if (/deny|sameorigin/i.test(xfo)) return 'blocked';
  if (fa) { const v = fa.replace(/^frame-ancestors\s*/i, ''); if (/'none'|'self'/.test(v) && !/\*/.test(v)) return 'blocked'; if (!/(^|\s)\*(\s|$)|https:/.test(v)) return 'blocked'; }
  return 'allowed';
}

function count(rows, k) { const m = {}; for (const r of rows) m[r[k]] = (m[r[k]] || 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]); }

async function main() {
  const live = scanData(DATA, 'live');
  const seed = scanData(path.join(ROOT, 'src', 'data', 'seed'), 'seed');
  const code = scanCode();
  const pages = live.filter((r) => r.type === 'page');
  const sites = {};
  for (const r of [...live, ...seed].filter((x) => x.type !== 'media')) (sites[r.host] ||= { n: 0, sample: r.url, lists: new Set() }), sites[r.host].n++, sites[r.host].lists.add(r.screen);
  if (process.argv.includes('--probe')) {
    for (const [h, s] of Object.entries(sites)) { s.probe = await probe(s.sample); process.stderr.write(`${h}: ${s.probe.framing} ${s.probe.status}\n`); }
  }
  const L = ['# Outside links inventory', '', `Written ${new Date().toISOString()} by scripts/links/inventory.cjs.`, '',
    `Live data (${DATA}): ${live.length} links (${pages.length} pages, ${live.filter((r) => r.type === 'media').length} audio played in the app, ${live.filter((r) => r.type === 'embed').length} player frames). Seed data: ${seed.length} links.`, '',
    `## Calls in the code that open an outside link directly (${code.length})`, '', '| File | Line | Code |', '| --- | --- | --- |',
    ...code.map((h) => `| ${h.file} | ${h.line} | \`${h.text.replace(/\|/g, '\\|')}\` |`), '',
    '## Live data by screen (pages and player frames; audio played in the app is not an outside link)', '', '| Screen | List | Field | Type | Links | Sites |', '| --- | --- | --- | --- | --- | --- |'];
  const groups = {};
  for (const r of live) { const k = `${r.screen}|${r.list}|${r.field}|${r.type}`; (groups[k] ||= []).push(r); }
  for (const [k, rs] of Object.entries(groups)) { const [s, l, f, t] = k.split('|'); L.push(`| ${s} | ${l} | ${f} | ${t} | ${rs.length} | ${count(rs, 'host').map((x) => x.join(' ')).join(', ')} |`); }
  L.push('', '## Sites (pages and frames, live and seed)', '', '| Site | Links | Screens | Lets other sites frame it (web) |', '| --- | --- | --- | --- |');
  for (const [h, s] of Object.entries(sites).sort((a, b) => b[1].n - a[1].n)) {
    const p = s.probe ? `${s.probe.framing}${s.probe.xfo ? ` (X-Frame-Options ${s.probe.xfo})` : ''}${s.probe.frameAncestors ? ` (${s.probe.frameAncestors})` : ''}${s.probe.error ? ` (${s.probe.error})` : ''}` : 'not checked';
    L.push(`| ${h} | ${s.n} | ${[...s.lists].join('; ')} | ${p} |`);
  }
  const text = L.join('\n') + '\n';
  if (arg('--out')) fs.writeFileSync(arg('--out'), text); else process.stdout.write(text);
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify({ code, sites: Object.fromEntries(Object.entries(sites).map(([h, s]) => [h, { n: s.n, sample: s.sample, lists: [...s.lists], probe: s.probe || null }])) }, null, 1));
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { framingFrom, urlsIn, scanCode };
