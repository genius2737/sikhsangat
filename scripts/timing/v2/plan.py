"""The plan for the listening sheet (listen.py): which clips, from which timing.

Kirtan words are prefilled by the best kirtan decoding there is (--model on the separated voice), which has NOT passed
any check; words the Punjabi model puts more than 250 ms elsewhere are shown as not agreed. Nitnem and paath words are
the live run's own timing files (only read), both ones that passed and ones that did not. Seeded, so the same clips
come out again.

usage: python plan.py <out folder> [--model mms] [--seed 4]     (writes <out folder>/plan.json and the kirtan timing)
"""
import argparse
import csv
import json
import random
from pathlib import Path

import v2common as v
import exp
import qa
import synth
from common import HOME, OUT

KIRTAN, NITNEM, PAATH = 12, 10, 8


def kirtan_timing(track, model, other, folder):
    """The decoding of one model as a timing file; 'sung' says the other model put the word within 250 ms."""
    occ, _, lines, _ = exp.decode_item(track, 'voc', model, 'base')
    second = exp.decode_item(track, 'voc', other, 'base')[0]
    a = qa.flatten(occ)
    agreed = [abs(d) <= 0.25 for d in qa.match(a, qa.flatten(second))]
    sequence, n = [], 0
    for o in occ:
        text = lines[o['line']]['words']
        placed = {}
        for w in o['words']:
            placed[w['i']] = (a[n][2], a[n][3], agreed[n])
            n += 1
        words = []
        for i, t in enumerate(text):
            s, e, ok = placed.get(i, (0.0, 0.0, True))
            words.append(dict(w=t, start=round(float(s), 2), end=round(float(e), 2), sung=bool(ok)))
        sequence.append(dict(words=words))
    path = folder / f'{track}.json'
    path.write_text(json.dumps(dict(id=track, sequence=sequence), ensure_ascii=False), encoding='utf-8')
    return path


def spread(rows, count, rng):
    """count rows, going round different titles first."""
    rows = list(rows)
    rng.shuffle(rows)
    seen, first, rest = set(), [], []
    for r in rows:
        (rest if r['title'] in seen else first).append(r)
        seen.add(r['title'])
    return (first + rest)[:count]


def recited(results, category, passed, count, rng):
    rows = [r for r in results if r['category'].startswith(category) and (r['tier'] != 'unverified') == passed
            and (passed or r['status'] == 'needs-review') and (OUT / f"{r['id']}.json").exists() and synth.source_audio(r['id']).exists()]
    return spread(rows, count, rng)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('folder')
    ap.add_argument('--model', default='mms')
    ap.add_argument('--seed', type=int, default=4)
    args = ap.parse_args()
    folder = Path(args.folder)
    folder.mkdir(parents=True, exist_ok=True)
    rng = random.Random(args.seed)
    results = list(csv.DictReader((HOME / 'results.csv').open(encoding='utf-8-sig')))
    titles = {r['id']: r['title'] for r in csv.DictReader((HOME / 'manifest.csv').open(encoding='utf-8-sig'))}

    plan = []
    other = 'pa5' if args.model.endswith('5') else 'pa'
    tracks = [t for t in v.tracks()['held'] + v.tracks()['dev']
              if all(exp.emission_file(t, 'voc', m).exists() for m in (args.model, other))]
    timings = {t: kirtan_timing(t, args.model, other, folder) for t in tracks}
    for k in range(KIRTAN if tracks else 0):
        t = tracks[k % len(tracks)]
        plan.append(dict(track=t, kind='kirtan', timing=str(timings[t]), label=f'Kirtan: {titles.get(t, t)}'))
    for kind, category, name, count in (('nitnem', 'Nitnem bani', 'Nitnem', NITNEM), ('paath', 'Guru Granth Sahib paath', 'Paath', PAATH)):
        failed = recited(results, category, False, count // 2, rng)
        picked = recited(results, category, True, count - len(failed), rng) + failed
        rng.shuffle(picked)
        for r in picked:
            plan.append(dict(track=r['id'], kind=kind, timing=str(OUT / f"{r['id']}.json"), label=f"{name}: {r['title']}",
                             tier=r['tier']))
    (folder / 'plan.json').write_text(json.dumps(plan, ensure_ascii=False, indent=1), encoding='utf-8')
    for kind in ('kirtan', 'nitnem', 'paath'):
        rows = [p for p in plan if p['kind'] == kind]
        print(kind, len(rows), 'clips from', len({p['track'] for p in rows}), 'recordings;',
              sum(p.get('tier', 'unverified') != 'unverified' for p in rows), 'from recordings that passed the checks')


if __name__ == '__main__':
    v.below_normal()
    main()
