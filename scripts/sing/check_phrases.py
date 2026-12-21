r"""Checks a sing-words file (what the ragi sings, phrase by phrase) against the line timings of the karaoke subtitles,
which were made another way (each whole line aligned on the full recording). CI runs it beside the Sing demo.

usage:  python check_phrases.py --api <preview address> --ids a,b,c --dir scripts/sing/samples/phrases
For every phrase that starts a line, the gap between its first word's start and the start of the nearest sung
occurrence of that line in the line timings; and every timed occurrence that no phrase covers. Prints LINECHECK lines.
Exits 1 when a timed line is not covered (the Sing screen would show nothing while it is sung). The gaps are for
reading only: the subtitle line timings are rougher than the word timings (a line can be timed from its middle, or
across 30 s), so a large gap is often theirs.
"""
import argparse
import json
import os
import sys
import urllib.request


def get(url, tries=5):
    import time
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'sangat-saathi-ci'})
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except OSError as e:
            if k == tries - 1:
                raise
            print(f'{url}: {e}; trying again', flush=True)
            time.sleep(10 * (k + 1))


def compare(timing, words):
    """[(phrase start, line start, gap s, line id)] for phrases that start a line, and the timed occurrences no phrase
    covers [(start, end, line id)]."""
    seq = [o for o in timing.get('sequence', []) if 'start' in o and 'end' in o]
    gaps = []
    for p in words.get('phrases', []):
        if p.get('from') != 0 or not p.get('words'):
            continue
        s = float(p['words'][0]['start'])
        same = [o for o in seq if str(o.get('line_id')) == str(p.get('line_id'))]
        if not same:
            continue  # a line the subtitles never timed (an opening line, a repeat they left out): nothing to compare
        o = min(same, key=lambda o: abs(float(o['start']) - s))
        if abs(float(o['start']) - s) > 8:
            continue  # an occurrence the subtitles left out
        gaps.append((s, float(o['start']), s - float(o['start']), p.get('line_id')))
    spans = [(float(p['words'][0]['start']), float(p['words'][-1]['end'])) for p in words.get('phrases', []) if p.get('words')]
    missed = [(float(o['start']), float(o['end']), o.get('line_id')) for o in seq
              if not any(a < float(o['end']) and b > float(o['start']) for a, b in spans)]
    return gaps, missed


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--api', required=True); ap.add_argument('--ids', required=True); ap.add_argument('--dir', required=True)
    ap.add_argument('--timeline', action='store_true', help='print both timings side by side')
    a = ap.parse_args()
    bad = False
    for tid in [x for x in a.ids.split(',') if x]:
        path = os.path.join(a.dir, f'{tid}.json')
        if not os.path.exists(path):
            print(f'LINECHECK {tid}: no sing-words file'); continue
        words = json.load(open(path, encoding='utf-8'))
        timing = json.loads(get(f'{a.api}/api/library/track/{tid}/lines'))
        gaps, missed = compare(timing, words)
        d = sorted(abs(g) for _, _, g, _ in gaps)
        q = lambda f: d[min(len(d) - 1, int(f * len(d)))] if d else None
        print(f'LINECHECK {tid}: {len(gaps)} line starts compared, median {q(0.5):.2f} s, 90% within {q(0.9):.2f} s, '
              f'worst {d[-1]:.2f} s; mean signed {sum(g for *_, g, _ in gaps) / max(1, len(gaps)):+.2f} s' if d else
              f'LINECHECK {tid}: no line starts to compare')
        for s, o, g, lid in sorted(gaps, key=lambda x: -abs(x[2]))[:6]:
            print(f'LINECHECK {tid}   phrase {s:7.2f}  line {o:7.2f}  gap {g:+.2f}  ({lid})')
        for s, e, lid in missed:
            print(f'LINECHECK {tid}   not covered: {s:7.2f}-{e:7.2f} ({lid})')
        if a.timeline:
            rows = [(float(o['start']), 'line  ', float(o['end']), o.get('line_id'), '') for o in timing.get('sequence', [])]
            rows += [(float(p['words'][0]['start']), 'phrase', float(p['words'][-1]['end']), p.get('line_id'),
                      f"from {p.get('from')}: " + ' '.join(f"{w['start']:.2f}" for w in p['words'])) for p in words.get('phrases', []) if p.get('words')]
            for s, kind, e, lid, more in sorted(rows):
                print(f'TIMELINE {tid} {kind} {s:7.2f}-{e:7.2f} {lid} {more}')
        if missed:
            bad = True  # a line the subtitles have sung that the Sing screen would not show
    sys.exit(1 if bad else 0)


def selftest():
    timing = {'sequence': [{'line_id': 1, 'start': 10.0, 'end': 15.0}, {'line_id': 2, 'start': 16.0, 'end': 20.0},
                           {'line_id': 1, 'start': 30.0, 'end': 35.0}]}
    words = {'phrases': [{'line_id': 1, 'from': 0, 'words': [{'start': 10.2, 'end': 11}, {'start': 12, 'end': 14.8}]},
                         {'line_id': 1, 'from': 0, 'words': [{'start': 29.7, 'end': 31}]},
                         {'line_id': 1, 'from': 1, 'words': [{'start': 40, 'end': 41}]}]}
    gaps, missed = compare(timing, words)
    assert [round(g, 2) for *_, g, _ in gaps] == [0.2, -0.3], gaps
    assert missed == [(16.0, 20.0, 2)], missed
    print('selftest ok')


if __name__ == '__main__':
    if sys.argv[1:] == ['--selftest']:
        selftest()
    else:
        main()
