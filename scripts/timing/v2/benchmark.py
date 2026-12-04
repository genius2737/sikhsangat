"""Score timing against what a person marked by ear (the "timing-corrections" JSON exported by the listening sheet or a
review page).

usage: python benchmark.py <export.json or folder> [--timing FOLDER]
Scored are the times the page showed, unless --timing names a folder of other timing files (<track>.json) to score
against the same marks, for example another method.

A clip marked checked counts every word: unmarked words are taken as heard right. An unchecked clip counts only the
words that were moved or marked wrong. The prefilled times came from a model, so a listener may accept a time that is
slightly off; the figures lean in that model's favour.
"""
import argparse
import json
import sys
from pathlib import Path

import v2common as v  # noqa: F401
from qa import TOL

REACH = 10.0  # a placed word further than this from the heard one is not the same sung word
SAME_PLACE = 1.0  # a word marked wrong counts against a method that puts it within this of the marked time


def load(path):
    path = Path(path)
    files = sorted(path.glob('*.json')) if path.is_dir() else [path]
    items = {}
    for f in files:  # a later export of the same clip replaces an earlier one
        d = json.loads(f.read_text(encoding='utf-8-sig'))
        if d.get('format') != 'timing-corrections':
            continue
        for it in d['items']:
            if it['checked'] or it.get('checked_until') or any(w['verdict'] != 'ok' for w in it['words']):
                items[it['item']] = it
    return list(items.values())


def judged(item):
    """The words of an item the listener has given a verdict on."""
    until = item.get('checked_until') or 0
    return [w for w in item['words'] if item['checked'] or w['verdict'] != 'ok' or w['start'] <= until]


def score(items, placed):
    """placed: {track: [(word, start)]} -> {kind: {words, within, wide, missing}} (within/wide: shares)."""
    totals = {}
    for it in items:
        tol = TOL['kirtan' if it['kind'] == 'kirtan' else 'paath']
        t = totals.setdefault(it['kind'], dict(words=0, within=0, wide=0, missing=0))
        mine = placed.get(it['track'], [])
        used = set()
        for w in sorted(judged(it), key=lambda x: x['start']):
            t['words'] += 1
            if w['verdict'] == 'wrong':
                if not any(text == w['w'] and abs(s - w['model_start']) <= SAME_PLACE for text, s in mine):
                    t['within'] += 1
                    t['wide'] += 1
                continue
            near = [(abs(s - w['start']), i) for i, (text, s) in enumerate(mine) if i not in used and text == w['w'] and abs(s - w['start']) <= REACH]
            if not near:
                t['missing'] += 1
                continue
            d, i = min(near)
            used.add(i)
            t['within'] += d <= tol['word'] + 1e-9
            t['wide'] += d <= tol['wide'] + 1e-9
    for t in totals.values():
        n = max(1, t['words'])
        t['within'], t['wide'] = t['within'] / n, t['wide'] / n
    return totals


def placed_words(timing):
    return [(w['w'], w['start']) for line in timing['sequence'] for w in line.get('words', []) if w['end'] > w['start']]


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument('corrections')
    ap.add_argument('--timing')
    args = ap.parse_args(argv)
    items = load(args.corrections)
    if not items:
        raise SystemExit('No checked or corrected words in ' + args.corrections)
    placed = {}
    for it in items:
        if not args.timing:
            placed.setdefault(it['track'], []).extend((w['w'], w['model_start']) for w in it['words'])
            continue
        f = Path(args.timing) / f"{it['track']}.json"
        if f.exists():
            placed[it['track']] = placed_words(json.loads(f.read_text(encoding='utf-8-sig')))
    for kind, r in sorted(score(items, placed).items()):
        tol = TOL['kirtan' if kind == 'kirtan' else 'paath']
        ok = r['within'] >= tol['word_share'] and r['wide'] >= tol['wide_share']
        print(f"{kind}: {r['words']} words judged by ear: {r['within']:.1%} within {int(tol['word'] * 1000)} ms (needs {tol['word_share']:.0%}), "
              f"{r['wide']:.1%} within {int(tol['wide'] * 1000)} ms (needs {tol['wide_share']:.0%}), {r['missing']} not placed -> {'PASS' if ok else 'FAIL'}")
    notes = [(i['item'], i['note']) for i in items if i.get('note')]
    for item, note in notes:
        print(f'note on {item}: {note}')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    main()
