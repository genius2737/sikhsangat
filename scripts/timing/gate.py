"""The gate before the full run (docs/TIMING-FULL-RUN.md), measured on the pilot's own reports.

usage: python gate.py <comma separated pilot ids> [--mode paath]
Both groups (paath decoding and kirtan decoding) must reach their documented word-start tolerance over all the
pilot's words, and at least half of each group's recordings must come out aligned. Exit 0 only then.
--mode paath: a pilot of recited paath only. The same rule for that group, and every pilot recording must have run.
"""
import sys

from common import STATUS, WORK, read_json
from qa import TOL


def measure(ids):
    groups = {m: dict(tracks=0, aligned=0, verified=0, words=0, agreeing=0.0, wide=0.0) for m in TOL}
    rows = []
    for tid in ids:
        s = read_json(STATUS / f'{tid}.json') or dict(status='not run')
        r = read_json(WORK / tid / 'report.json')
        mode = r['mode'] if r else ('kirtan' if 'shabads' in s else None)
        rows.append((tid, mode, s.get('status'), s.get('tier', ''), s.get('reason', '')))
        if mode is None:
            continue
        g = groups[mode]
        g['tracks'] += 1
        g['aligned'] += s.get('status') == 'aligned'
        g['verified'] += s.get('tier') == 'verified-word'
        if r:
            m = r['metrics']
            g['words'] += m['words']
            g['agreeing'] += m.get('agree', 0) * m['words']
            g['wide'] += m.get('agree_wide', 0) * m['words']
    return groups, rows


def passed(mode, g):
    if not g['words']:
        return False
    return g['agreeing'] / g['words'] >= TOL[mode]['word_share'] and g['aligned'] * 2 >= g['tracks']


def main(ids, modes=None):
    groups, rows = measure(ids)
    for row in rows:
        print(' | '.join(str(x) for x in row)[:300])
    ok = True
    if modes:
        unread = [row[0] for row in rows if row[1] is None]
        if unread:
            ok = False
            print(f"GATE FAIL: no result for {', '.join(unread)}")
    for mode, g in groups.items():
        if modes and mode not in modes:
            continue
        share = g['agreeing'] / g['words'] if g['words'] else 0
        wide = g['wide'] / g['words'] if g['words'] else 0
        good = passed(mode, g)
        ok &= good
        print(f"GATE {mode}: {'PASS' if good else 'FAIL'}: {g['tracks']} recordings, {g['aligned']} aligned ({g['verified']} verified-word), "
              f"{g['words']} words, {share:.1%} within {int(TOL[mode]['word'] * 1000)} ms (needs {TOL[mode]['word_share']:.0%}), "
              f"{wide:.1%} within {int(TOL[mode]['wide'] * 1000)} ms")
    return 0 if ok else 1


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    args = sys.argv[1:]
    modes = None
    if '--mode' in args:
        at = args.index('--mode')
        modes, args = [args[at + 1]], args[:at] + args[at + 2:]
    sys.exit(main([i for a in args for i in a.split(',') if i], modes))
