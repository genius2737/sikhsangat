"""Automatic checks and the tolerances they use (docs/TIMING-FULL-RUN.md). Nothing here is a human listening check.

The reference is a second, independent acoustic model with its own alphabet, decoded on its own. Agreement between the
two is evidence, not ground truth.
"""
import numpy as np

from common import FRAME

# Fixed before the pilot was run. Do not loosen them to make a track pass.
TOL = {
    'paath': dict(word=0.150, word_share=0.90, wide=0.500, wide_share=0.98, lost_run=5, window_share=0.80, drift=0.100,
                  back_share=0.95, speech_gap=20.0, cover=0.90),
    'kirtan': dict(word=0.250, word_share=0.85, wide=1.000, wide_share=0.95, lost_run=8, window_share=0.70, drift=0.150,
                   back_share=0.90, speech_gap=60.0, cover=0.60),
}
LINE_TOL = 1.0  # line-level: a line starts within this in both models
LINE_SHARE = 0.90
REVIEW_SHARE = 0.70
MIN_CONF = -1.5
BAD_CONF = -3.0
BAD_CONF_SHARE = 0.05
WINDOWS = 10


def flatten(occurrences):
    """[(line, word index, start s, end s, conf, occurrence)] in time order."""
    out = []
    for k, o in enumerate(occurrences):
        for w in o['words']:
            out.append((o['line'], w['i'], w['start'] * FRAME, w['end'] * FRAME, w['conf'], k))
    return out


def match(a, b):
    """For each word of a, the signed start difference to the nearest same word in b (inf when b never has it)."""
    where = {}
    for w in b:
        where.setdefault((w[0], w[1]), []).append(w[2])
    out = np.full(len(a), np.inf)
    for i, w in enumerate(a):
        starts = where.get((w[0], w[1]))
        if starts:
            d = np.asarray(starts) - w[2]
            out[i] = d[np.argmin(np.abs(d))]
    return out


def longest_run(flags):
    best = run = 0
    for f in flags:
        run = run + 1 if f else 0
        best = max(best, run)
    return best


def voiced(em, pad=12):
    """Frames where the model hears letters, widened by a quarter second."""
    on = (em.argmax(axis=1) != 0).astype(np.float64)
    return np.convolve(on, np.ones(2 * pad + 1), 'same') > 0


def coverage(words, em):
    """Over the whole recording: how much of what the model hears falls inside timed lines, and the largest hole."""
    heard = voiced(em)
    T = len(heard)
    spans = {}
    for w in words:
        a, b = spans.get(w[5], (w[2], w[3]))
        spans[w[5]] = (min(a, w[2]), max(b, w[3]))
    explained = np.zeros(T, bool)
    ordered = sorted(spans.values())
    for a, b in ordered:
        explained[max(0, int(a / FRAME) - 12):min(T, int(b / FRAME) + 12)] = True
    inside = np.zeros(T, bool)
    if ordered:
        inside[int(ordered[0][0] / FRAME):int(ordered[-1][1] / FRAME)] = True
    gap = 0.0
    for (_, b), (a, _) in zip(ordered, ordered[1:]):
        if a > b:
            gap = max(gap, float((heard & ~explained)[int(b / FRAME):int(a / FRAME)].sum()) * FRAME)
    span_heard = int((heard & inside).sum())
    return dict(
        cover=round(float((heard & inside & explained).sum()) / max(1, span_heard), 3),
        speech_gap_s=round(gap, 1),
        head_unexplained_s=round(float((heard & ~inside)[:int(ordered[0][0] / FRAME)].sum()) * FRAME, 1) if ordered else 0,
        tail_unexplained_s=round(float((heard & ~inside)[int(ordered[-1][1] / FRAME):].sum()) * FRAME, 1) if ordered else 0,
        first_s=round(ordered[0][0], 2) if ordered else None,
        last_s=round(max(b for _, b in ordered), 2) if ordered else None,
        duration_s=round(T * FRAME, 2),
    )


def onsets(words, db):
    """Model-free check: where a line starts after a quiet moment, the sound itself shows when it begins."""
    quiet = np.percentile(db, 5) + 6.0
    diffs = []
    seen = set()
    for w in words:
        if w[5] in seen:
            continue
        seen.add(w[5])
        s = int(round(w[2] / FRAME))
        lo, hi = max(0, s - 40), min(len(db), s + 25)
        is_quiet = db[lo:hi] < quiet
        rises = [i for i in range(15, len(is_quiet) - 3) if is_quiet[i - 15:i].all() and not is_quiet[i:i + 3].any()]
        if rises:
            t = min(rises, key=lambda i: abs(lo + i - s))
            diffs.append((s - (lo + t)) * FRAME)
    if not diffs:
        return dict(n=0)
    d = np.asarray(diffs)
    return dict(n=len(d), median_s=round(float(np.median(d)), 3), median_abs_s=round(float(np.median(np.abs(d))), 3),
                within_150ms=round(float((np.abs(d) <= 0.15).mean()), 3), within_250ms=round(float((np.abs(d) <= 0.25).mean()), 3))


def complete(words, lines_words, mode, partial, optional=(), required=()):
    """paath: every spoken word of the text appears, first appearances in text order. A part recording: one unbroken
    stretch of the text, which must also take in every word of `required`. kirtan: no skipped word inside a sung
    occurrence."""
    if mode == 'kirtan':
        missing = 0
        by_occ = {}
        for w in words:
            by_occ.setdefault(w[5], (w[0], []))[1].append(w[1])
        for line, idx in by_occ.values():
            spoken = [i for i in lines_words[line] if min(idx) <= i <= max(idx)]
            missing += len(set(spoken) - set(idx))
        return dict(missing_words=missing, ok=missing == 0)
    first = {}
    for w in words:
        first.setdefault((w[0], w[1]), w[2])
    expected = [(li, wi) for li, ws in enumerate(lines_words) for wi in ws]
    unsaid = [k for k in expected if k[0] in optional and k not in first]
    expected = [k for k in expected if k not in unsaid]
    got = [k for k in expected if k in first]
    if partial and got:
        ends = [expected.index(got[0]), expected.index(got[-1])]
        ends += [i for i, k in enumerate(expected) if k in required]
        expected = expected[min(ends):max(ends) + 1]
    times = [first[k] for k in expected if k in first]
    out_of_order = sum(1 for a, b in zip(times, times[1:]) if b < a - 0.05)
    missing = len(expected) - len(times)
    return dict(missing_words=missing, out_of_order=out_of_order, text_words=len(expected), opening_words_not_said=len(unsaid), ok=bool(times) and missing == 0 and out_of_order == 0)


def evaluate(primary, second, em, db, lines_words, mode, partial, seek_ok, optional=(), required=()):
    """-> (metrics, tier, status, reasons, per-word differences). tier: verified-word | line-level | unverified."""
    T = TOL[mode]
    a, b = flatten(primary), flatten(second)
    if not a:
        return dict(words=0), 'unverified', 'unverified', ['no word could be placed'], []
    d = match(a, b)
    ad = np.abs(d)
    back = np.abs(match(b, a)) if b else np.array([np.inf])
    overlaps = sum(1 for x, y in zip(a, a[1:]) if y[2] < x[3] - 0.05)
    confs = np.array([w[4] for w in a])
    start, end = a[0][2], a[-1][3]
    med = float(np.median(d[ad <= T['wide']])) if (ad <= T['wide']).any() else None
    windows = []
    edges = np.linspace(start, end + 1e-3, WINDOWS + 1)
    at = np.array([w[2] for w in a])
    for lo, hi in zip(edges, edges[1:]):
        m = (at >= lo) & (at < hi)
        if m.sum() < 10:
            continue
        near = d[m][ad[m] <= T['wide']]
        windows.append(dict(from_s=round(float(lo), 1), words=int(m.sum()), share=round(float((ad[m] <= T['word']).mean()), 3),
                            median_s=round(float(np.median(near)), 3) if len(near) else None))
    first_of_occ = {}
    for i, w in enumerate(a):
        first_of_occ.setdefault(w[5], i)
    line_share = float(np.mean([ad[i] <= LINE_TOL for i in first_of_occ.values()]))
    cov = coverage(a, em)
    comp = complete(a, lines_words, mode, partial, optional, required)
    metrics = dict(
        words=len(a), second_words=len(b),
        agree=round(float((ad <= T['word']).mean()), 3), agree_wide=round(float((ad <= T['wide']).mean()), 3),
        back_agree=round(float((back <= max(1.0, T['wide'])).mean()), 3),
        median_abs_diff_s=round(float(np.median(ad)), 3) if np.isfinite(np.median(ad)) else None,
        median_diff_s=None if med is None else round(med, 3),
        lost_run=longest_run(ad > T['wide']), overlaps=overlaps,
        median_conf=round(float(np.median(confs)), 3), bad_conf_share=round(float((confs < BAD_CONF).mean()), 3),
        avg_conf=round(float(confs.mean()), 3), line_agree=round(line_share, 3),
        coverage=cov, complete=comp, onsets=onsets(a, db), windows=windows,
    )
    structure = []
    if overlaps:
        structure.append(f'{overlaps} words overlap or run backwards')
    if not comp['ok']:
        structure.append(f"text incomplete: {comp.get('missing_words')} words missing, {comp.get('out_of_order', 0)} out of order")
    if cov['speech_gap_s'] > T['speech_gap']:
        structure.append(f"{cov['speech_gap_s']} s of heard sound with no line in one place")
    if cov['cover'] < T['cover']:
        structure.append(f"only {cov['cover']:.0%} of the heard sound is inside timed lines")
    if metrics['median_conf'] < MIN_CONF or metrics['bad_conf_share'] > BAD_CONF_SHARE:
        structure.append(f"low confidence (median {metrics['median_conf']}, {metrics['bad_conf_share']:.0%} very low)")
    word = []
    if metrics['agree'] < T['word_share']:
        word.append(f"only {metrics['agree']:.0%} of word starts agree within {int(T['word'] * 1000)} ms")
    if metrics['agree_wide'] < T['wide_share']:
        word.append(f"only {metrics['agree_wide']:.1%} agree within {int(T['wide'] * 1000)} ms")
    if metrics['back_agree'] < T['back_share']:
        word.append(f"the second model hears words the first did not place ({metrics['back_agree']:.0%})")
    if metrics['lost_run'] >= T['lost_run']:
        word.append(f"{metrics['lost_run']} words in a row disagree")
    for w in windows:
        if w['share'] < T['window_share'] or w['median_s'] is None or abs(w['median_s'] - (med or 0)) > T['drift']:
            word.append(f"drift check fails in the part starting at {w['from_s']} s (agreement {w['share']:.0%})")
            break
    seek = [] if seek_ok else ['variable-bitrate MP3 without a seek table: the player cannot seek it accurately']

    if not structure and not word and not seek:
        return metrics, 'verified-word', 'aligned', [], d
    reasons = structure + word + seek
    if line_share >= LINE_SHARE and not overlaps and comp['ok'] and not seek and cov['speech_gap_s'] <= T['speech_gap'] \
            and metrics['median_conf'] >= MIN_CONF:
        return metrics, 'line-level', 'aligned', reasons, d
    return metrics, 'unverified', 'needs-review' if line_share >= REVIEW_SHARE else 'unverified', reasons, d
