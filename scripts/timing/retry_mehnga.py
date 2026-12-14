"""Retry failing Sehaj Paath tracks with every combination of the opt-in methods, one track at a time. Publishes nothing.

usage: python retry_mehnga.py --home DIR --context 5 [--code DIR] [--threads 3] mehnga-010 ...

--home   its own timing home (state, work, out, review); models and text must be in it (junctions to the real ones).
--code   the pipeline folder to run (default: this one). It needs repair.py and headings.py.
The audio folder is TIMING_SEHAJ_AUDIO as everywhere (point it at the corrected copies to time those).

Each track runs track.process (never --deploy) once per combination; the model scores are made once and kept. Results
go to <home>/results/<id>.json, a pass also to <home>/passes/ with its timing file and listening page. A track with a
results file is skipped; the run stops before the next track when <home>/STOP exists. Tolerances are not touched.
"""
import argparse
import functools
import itertools
import json
import os
import shutil
import sys
from pathlib import Path

# (name, module, flag). Order matters: pick() prefers methods that come first in the list.
METHODS = [('opening', 'sehaj', 'OPENING_MATCH'), ('repair', 'sehaj', 'REPAIR_HOLES'),
           ('read-headings', 'sehaj', 'READ_HEADINGS'), ('heading-lines', 'headings', 'FEAT_HEADING_LINES')]


def combos():
    """Every on/off set of the methods, plainest first."""
    names = [m[0] for m in METHODS]
    return [list(c) for n in range(len(names) + 1) for c in itertools.combinations(names, n)]


def pick(rows):
    """The pass to listen to: no untimed heading before some, word level before line level, then the fewest methods.
    -> None when no combination passed."""
    passed = [r for r in rows if r.get('status') == 'aligned']
    return min(passed, key=lambda r: (r.get('untimed', 0), r.get('tier') != 'verified-word', len(r['methods'])), default=None)


def closest(rows):
    """For a track that still fails: the combination with the fewest failed checks, then the best agreement."""
    return min(rows, key=lambda r: (len([p for p in (r.get('reason') or '').split(';') if p]), -(r.get('agree') or 0),
                                    len(r['methods'])))


def run_track(tid, args, mods):
    track, engine = mods['track'], mods['engine']
    home = Path(args.home)
    rows = []

    def once(methods, review):
        for name, module, flag in METHODS:
            setattr(mods[module], flag, name in methods)
        key = '+'.join(methods) or 'plain'
        track.OUT = home / 'out' / key
        track.STATUS = home / 'state' / key
        track.process(argparse.Namespace(id=tid, threads=args.threads, review=review, deploy=False,
                                         keep_emissions=True, fail=False))
        row = json.loads((track.STATUS / f'{tid}.json').read_text(encoding='utf-8'))
        report = json.loads((home / 'work' / tid / 'report.json').read_text(encoding='utf-8'))
        row['methods'] = methods
        row['untimed'] = sum(1 for h in report.get('headings_not_timed') or [] if h.get('kept'))
        row['report'] = report
        return row

    for methods in combos():
        rows.append(once(methods, False))
    best = pick(rows)
    if best:
        again = once(best['methods'], True)  # same decoding, now with the listening page
        passes = home / 'passes'
        passes.mkdir(exist_ok=True)
        shutil.copy2(track.OUT / f'{tid}.json', passes / f'{tid}.json')
        shutil.copy2(home / 'review' / f'{tid}.html', passes / f'{tid}.html')
        best['report'] = again['report']
    for r in rows:
        if r is not best and r is not closest(rows):
            r.pop('report', None)
    out = home / 'results' / f'{tid}.json'
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(dict(id=tid, context_s=args.context, best=best, closest=closest(rows), rows=rows),
                              ensure_ascii=False, indent=1), encoding='utf-8')
    engine.decode.cache_clear()
    engine.mp3_facts.cache_clear()
    return best


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('ids', nargs='+')
    ap.add_argument('--home', required=True)
    ap.add_argument('--context', type=int, required=True)
    ap.add_argument('--code', default=str(Path(__file__).resolve().parent))
    ap.add_argument('--threads', type=int, default=3)
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    # common.py and engine.py read these on import
    os.environ['TIMING_HOME'] = args.home
    os.environ['TIMING_CONTEXT_S'] = str(args.context)
    sys.path.insert(0, args.code)
    import engine
    import headings
    import sehaj
    import track
    engine.decode = functools.lru_cache(maxsize=1)(engine.decode)  # the same audio for all combinations
    engine.mp3_facts = functools.lru_cache(maxsize=1)(engine.mp3_facts)
    mods = dict(engine=engine, headings=headings, sehaj=sehaj, track=track)
    home = Path(args.home)
    for tid in args.ids:
        if (home / 'STOP').exists():
            print('STOP file found: stopping before', tid, flush=True)
            break
        if (home / 'results' / f'{tid}.json').exists():
            continue
        try:
            best = run_track(tid, args, mods)
        except Exception as e:  # one broken track must not stop the others; it has no results file, so it is retried
            print('RESULT', tid, 'ERROR', repr(e), flush=True)
            continue
        print('RESULT', tid, f"PASS {best['tier']} with {'+'.join(best['methods']) or 'plain'}, "
              f"untimed headings {best['untimed']}" if best else 'still failing', flush=True)


if __name__ == '__main__':
    main()
