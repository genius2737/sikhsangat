"""Decoder variants tried in docs/TIMING-V2.md, on top of align.py (unchanged), and their scoring against known times.
Each model is always decoded on its own: nothing one model chose is ever given to the other, so agreement between them
stays a real check."""
import numpy as np

import v2common  # noqa: F401
import align
from common import FRAME

INSIDE = dict(paath='paath', kirtan='kirtan')


def stretch_floor(em, floor):
    """Sung vowels are stretched for seconds, where the model hears neither the letter nor silence. The blank (rest
    between letters) is floored so the path may wait there instead of throwing the next letters somewhere else. Letter
    scores are untouched, so every time is still a frame where the model heard that letter."""
    out = np.array(em, np.float32)
    np.maximum(out[:, 0], floor, out=out[:, 0])
    return out


def two_stage(em, units, occurrences, pad=25):
    """Second step: each line occurrence found by the line decoding is aligned again on its own stretch of audio, with
    only its own words. The lines, their order and their number stay as they were."""
    by_line = {u['line']: u for u in units}
    out = []
    for k, o in enumerate(occurrences):
        unit = by_line[o['line']]
        wanted = {w['i'] for w in o['words']}
        keep = [j for j, w in enumerate(unit['own']) if w in wanted]
        one = dict(unit, toks=[unit['toks'][j] for j in keep], own=[unit['own'][j] for j in keep])
        first, last = o['words'][0]['start'], o['words'][-1]['end']
        lo = max(0, first - pad, (out[-1]['words'][-1]['end'] if out else 0))
        nxt = occurrences[k + 1]['words'][0]['start'] if k + 1 < len(occurrences) else len(em)
        hi = max(last, min(len(em), last + pad, nxt))
        again, _ = align.align(em[lo:hi], [one], 'paath', same=-1e6, back=-1e6, refrain=-1e6, far=-60.0, part=-40.0)
        if len(again) == 1 and {w['i'] for w in again[0]['words']} == wanted:
            out.append(dict(line=o['line'], words=[dict(w, start=w['start'] + lo, end=w['end'] + lo) for w in again[0]['words']]))
        else:
            out.append(o)
    return out


def decode(em, units, costs=None, floor=None, two=False):
    use = em if floor is None else stretch_floor(em, floor)
    occ, _ = align.align(use, units, 'kirtan', **(costs or {}))
    return two_stage(use, units, occ) if two else occ


def truth_errors(occurrences, truth):
    """truth: [[line, word, start seconds, sung line number]]. For each sung word, the distance to the placed start of
    the same word matched to it (inf: none left). Closest pairs are matched first and each time is used once, so a
    singing that was missed cannot take the time of one that was found."""
    placed = {}
    for o in occurrences:
        for w in o['words']:
            placed.setdefault((o['line'], w['i']), []).append(w['start'] * FRAME)
    ordered = sorted(truth, key=lambda t: t[2])
    out = np.full(len(ordered), np.inf)
    pairs = sorted((abs(c - start), n, (line, wi), k) for n, (line, wi, start, _) in enumerate(ordered)
                   for k, c in enumerate(placed.get((line, wi), ())))
    used = set()
    for d, n, key, k in pairs:
        if np.isinf(out[n]) and (key, k) not in used:
            out[n] = d
            used.add((key, k))
    return out


def truth_score(occurrences, truth):
    d = truth_errors(occurrences, truth)
    return dict(words=len(d), w250=float((d <= 0.25).mean()), w1000=float((d <= 1.0).mean()),
                median=float(np.median(d)) if np.isfinite(np.median(d)) else None)
