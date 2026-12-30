// Puts what every group saw, as the owner and as a helper, into one list: buttons.csv, buttons.json and a short summary.
// before: the results folder of an earlier run on the unfixed code; a button that had a fault there and has none now is
// "Fixed now". fixes.json says in plain words what was fixed ([pattern of the fault, words]). known.json holds what is
// not a fault of the button or cannot be proved here, with the reason ([pattern of the key, result, why, not fixed because]).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { norm } from './check.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), uniq = (a) => [...new Set(a.filter(Boolean))], cell = (v) => `"${String(v ?? '').replace(/"/g, '""').replace(/\s*\n\s*/g, ' ')}"`;
const NOTES = { standin: 'a local stand-in answered for the other site', outside: 'the other site itself was not asked', eyes: 'needs eyes', app: 'only the live website can show it' };
const read = (dir) => fs.readdirSync(dir).filter((f) => /-(owner|helper)\.json$/.test(f)).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
function gather(dir) {
  const all = new Map(), runs = read(dir);
  for (const r of runs) for (const k of [...r.kinds, ...r.extra.map((x) => ({ key: `${x.page}|${x.label}`, page: x.page, sig: x.label, label: x.label, extra: true, seen: 1, results: [x] }))].map(norm)) {
    let x = all.get(k.key); if (!x) all.set(k.key, x = { key: k.key, page: k.page, sig: k.sig, label: k.label, tag: k.tag, extra: k.extra, roles: {} });
    const me = (x.roles[r.role] ||= { seen: 0, results: [], unseen: '' }); me.seen += k.seen; me.results.push(...k.results); if (k.used) me.used = true; if (k.unseen) me.unseen = k.unseen;
  }
  return { all, runs };
}
const faultsOf = (me) => uniq((me?.results || []).flatMap((r) => r.faults));
export function report(out, files, { before = '' } = {}) {
  const { all, runs } = gather(out), old = before && fs.existsSync(before) ? gather(before).all : new Map(), fixes = JSON.parse(fs.readFileSync(path.join(HERE, 'fixes.json'), 'utf8')).map(([re, words]) => [new RegExp(re, 'i'), words]);
  const known = JSON.parse(fs.readFileSync(path.join(HERE, 'known.json'), 'utf8')), rows = [];
  for (const x of [...all.values()].sort((a, b) => a.page.localeCompare(b.page) || a.label.localeCompare(b.label))) {
    const how = (role) => { const me = x.roles[role]; if (!runs.some((r) => r.role === role)) return ''; if (!me) return role === 'helper' ? 'Not shown' : 'Not seen'; if (!me.results.length) return me.used ? 'Works' : 'Seen, not pressed'; return faultsOf(me).length ? 'Fault' : 'Works'; };
    const res = Object.values(x.roles).flatMap((m) => m.results), faults = uniq(res.flatMap((r) => r.faults)), was = uniq(Object.values(old.get(x.key)?.roles || {}).flatMap(faultsOf)), st = uniq(res.map((r) => r.status)); let result, what, fix = '';
    const why = known.find(([re]) => new RegExp(re).test(x.key)), effs = uniq(res.map((r) => (r.as && r.as !== r.eff ? `${r.as}: ${r.eff}` : r.eff)));
    if (faults.length) { result = 'Does not work'; what = faults.slice(0, 4).join('; '); fix = 'See docs/DASHBOARD-BUTTONS.md'; }
    else if (!res.length && Object.values(x.roles).some((m) => m.used)) { result = 'Works'; what = 'Used while other buttons were pressed.'; }
    else if (!res.length) { result = 'Not provable here'; what = Object.values(x.roles)[0].unseen || 'It was seen, and not pressed.'; }
    else { result = st.includes('eyes') ? 'Needs eyes' : st.includes('outside') || st.includes('app') ? 'Not provable here' : 'Works'; what = effs.slice(0, 3).join('; ') + (st.length ? ` (${st.map((s) => NOTES[s]).join(', ')})` : ''); }
    if (why) [, result, what, fix = ''] = why;
    if (!faults.length && was.length) { const f = uniq(was.map((t) => fixes.find(([re]) => re.test(t))?.[1])); if (f.length) { if (result === 'Works') result = 'Fixed now'; fix = f.join(' '); } }
    rows.push({ page: x.page, label: x.label, key: x.key, extra: !!x.extra, owner: how('owner'), helper: how('helper'), result, what, fix, faults });
  }
  const buttons = rows.filter((r) => !r.extra), checks = rows.filter((r) => r.extra);
  fs.writeFileSync(path.join(out, 'buttons.csv'), ['No.,Page,Button,As owner,As helper,Result,What happened,What was fixed or why not', ...[...buttons, ...checks].map((r, i) => [i + 1, r.page, (r.extra ? 'Check: ' : '') + r.label, r.owner, r.helper, r.result, r.what, r.fix].map(cell).join(','))].join('\r\n') + '\r\n');
  fs.writeFileSync(path.join(out, 'buttons.json'), JSON.stringify(rows, null, 1));
  const count = (list, f) => list.reduce((o, r) => { const k = f(r); o[k] = (o[k] || 0) + 1; return o; }, {}), sum = { buttons: buttons.length, checks: checks.length, pressed: buttons.filter((r) => /Works|Fault/.test(r.owner + r.helper)).length, presses: runs.reduce((n, r) => n + r.pressed, 0), results: count(buttons, (r) => r.result), checkResults: count(checks, (r) => r.result), pages: {} };
  for (const p of uniq(buttons.map((r) => r.page))) sum.pages[p] = count(buttons.filter((r) => r.page === p), (r) => r.result);
  sum.stopped = runs.filter((r) => r.stop).map((r) => `${r.group} ${r.role}: ${r.stop.split('\n')[0]}`); fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(sum, null, 1));
  console.log(`${sum.buttons} different buttons, boxes and links; ${sum.pressed} were pressed (${sum.presses} presses in all).`, JSON.stringify(sum.results)); if (sum.stopped.length) console.log('STOPPED EARLY:', sum.stopped.join(' | '));
  for (const r of rows.filter((x) => x.result === 'Does not work')) console.log(`DOES NOT WORK  ${r.page} | ${r.label} | ${r.faults.join('; ').slice(0, 300)}`);
  return sum;
}
