"""The report of a retry_mehnga.py run. Reads only results files; can be run at any time, unfinished tracks say so.

usage: python retry_mehnga_report.py <folder with the timing homes> <earlier.csv> <out.md>

Homes: ctx5, ctx1 (the original audio) and ctx5-corrected, ctx1-corrected (the corrected-speed copies).
earlier.csv: columns id, ang, reason (MEHNGA-FIX-after.csv; its 'needs-review' and 'unverified' rows are the tracks).
"""
import csv
import json
import sys
from pathlib import Path

from retry_mehnga import METHODS, closest, combos, pick

# The recording itself is at fault, so only a corrected copy can be timed.
ONLY_CORRECTED = {'mehnga-047'}
HAS_COPY = {'mehnga-047', 'mehnga-136'}
LABEL = {'ctx5': '5 s', 'ctx1': '1 s', 'ctx5-corrected': '5 s, corrected copy', 'ctx1-corrected': '1 s, corrected copy'}


def homes_for(tid):
    names = [] if tid in ONLY_CORRECTED else ['ctx5', 'ctx1']
    return names + (['ctx5-corrected', 'ctx1-corrected'] if tid in HAS_COPY else [])


def verdict(found, expected):
    """found: {home: results of retry_mehnga.py}. -> ('PASS' | 'still failing' | 'not finished', home, row).
    A pass on the original audio is preferred to one on a corrected copy."""
    passes = [dict(r['best'], home=h) for h, r in found.items() if r['best']]
    if passes:
        originals = [p for p in passes if not p['home'].endswith('corrected')]
        best = pick(originals or passes)
        return 'PASS', best['home'], best
    if any(h not in found for h in expected):
        return 'not finished', None, None
    near = closest([dict(r['closest'], home=h) for h, r in found.items()])
    return 'still failing', near['home'], near


def methods_of(row):
    return ' + '.join(row['methods']) or 'no extra method'


def gaps(row):
    kept = [h for h in row.get('report', {}).get('headings_not_timed') or [] if h.get('kept')]
    return ', '.join(f"{h['from_s'] // 60:.0f}:{h['from_s'] % 60:04.1f} ({h['gap_s']} s)" for h in kept)


def build(root, tracks):
    table, details, count = [], [], {'PASS': 0, 'still failing': 0, 'not finished': 0}
    for t in tracks:
        tid, expected = t['id'], homes_for(t['id'])
        found = {}
        for h in expected:
            path = root / h / 'results' / f'{tid}.json'
            if path.exists():
                found[h] = json.loads(path.read_text(encoding='utf-8'))
        what, home, row = verdict(found, expected)
        count[what] += 1
        tried = '; '.join(LABEL[h] for h in expected if h in found) or 'nothing yet'
        missing = [LABEL[h] for h in expected if h not in found]
        if missing:
            tried += f" (not run yet: {'; '.join(missing)})"
        if what == 'PASS':
            why = f"{row['tier']}, {LABEL[home]}, {methods_of(row)}"
            if row['untimed']:
                why += f"; {row['untimed']} heading line(s) left untimed"
        elif what == 'still failing':
            why = f"{row.get('reason')} (closest: {LABEL[home]}, {methods_of(row)})"
        else:
            why = 'run not finished'
        table.append(f"| {tid} | {t['ang']} | {tried} | {what} | {why} |")

        lines = [f"### {tid} (Ang {t['ang']}): {what}", '', f"Before: {t['reason']}"]
        for h, r in found.items():
            n = sum(1 for x in r['rows'] if x.get('status') == 'aligned')
            near = r['best'] or r['closest']
            lines.append(f"- {LABEL[h]}: {n} of {len(r['rows'])} combinations pass. "
                         + (f"Best: {methods_of(near)}, {near['tier']}." if n else
                            f"Closest: {methods_of(near)}: {near.get('reason')}."))
        if what == 'PASS':
            lines.append(f"- Listen: `{root / home / 'passes' / (tid + '.html')}`")
            if gaps(row):
                lines.append(f'- Untimed headings, check these places: {gaps(row)}')
            repairs = [x for x in (row.get('report', {}).get('repairs') or {}).get('first_model') or [] if x.get('kept')]
            if 'repair' in row['methods'] and repairs:
                lines.append('- Lines put back by the repair, check these places: '
                             + ', '.join(f"{x['from_s'] // 60:.0f}:{x['from_s'] % 60:04.1f}" for x in repairs))
            if home.endswith('corrected'):
                lines.append('- Times are on the corrected copy, not on the file the app plays today.')
        details += lines + ['']

    head = [
        '# Mehnga retry of the failing tracks (job 56)', '',
        f"**{count['PASS']} pass the automatic checks, {count['still failing']} still fail, "
        f"{count['not finished']} not finished** (of {len(tracks)}).", '',
        '**Nothing is published and nothing here is verified.** A "pass" means the two models agree within the unchanged '
        'limits. Nobody has listened. The tier name "verified-word" is the pipeline\'s own label, not a human check. '
        'The owner listens first.', '',
        f'Tried on each track: every on/off set of {", ".join(m[0] for m in METHODS)} ({len(combos())} combinations), '
        'with 5 s and with 1 s of model context; corrected-speed copies for 047 and 136. Read passes with care: '
        'a pass found after many tries is weaker than a first-time pass, and read-headings is a method that was left '
        'off because its pilot did not pass.', '',
        'Not tried: voice separation and the v2 kirtan experiments (made for singing with instruments; this is plain '
        'reading) and corrections by ear (they need a listener).', '',
        '| Track | Ang | Tried (model context) | Result | Why |', '|---|---|---|---|---|']
    return '\n'.join(head + table + ['', '## Per track', ''] + details)


def main():
    root, earlier, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
    with open(earlier, encoding='utf-8-sig', newline='') as f:
        tracks = [r for r in csv.DictReader(f) if r['now'] in ('needs-review', 'unverified')]
    out.write_text(build(root, tracks), encoding='utf-8')
    print(f'{len(tracks)} tracks -> {out}')


if __name__ == '__main__':
    main()
