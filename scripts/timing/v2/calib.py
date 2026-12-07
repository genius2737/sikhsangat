"""Calibrated confidence: the chance that a word's start is within 250 ms, from what the two decodings say.

A logistic regression, fitted on synth-dev (known times) and reported on synth-held. It is calibrated for synthetic
singing made from recitation, NOT for real kirtan: there it can only rank words, until there are corrections by ear
(--corrections is the next step, benchmark.py gives the truth).

  python calib.py [--pair mms,pa] [--variant base]      (needs the emissions of both synth sets; writes V2/exp/calib.json)
"""
import argparse
import json

import numpy as np

import v2common as v
import exp
import qa

NAMES = ['constant', 'models differ (s, up to 2)', 'agree within 250 ms', 'first model confidence', 'second model confidence',
         'share of the line occurrence agreeing', 'neighbours agreeing']


def features(item, kind, pair, variant):
    """-> (one row per placed word of the first model, 1/0 whether it is truly within 250 ms; None without truth)."""
    a, _, _, truth = exp.decode_item(item, kind, pair[0], variant)
    b = exp.decode_item(item, kind, pair[1], variant)[0]
    first, second = qa.flatten(a), qa.flatten(b)
    diff = np.abs(qa.match(first, second))
    back = qa.match(first, second)
    conf2 = []
    for w, d in zip(first, back):
        near = [s for s in second if (s[0], s[1]) == (w[0], w[1]) and np.isfinite(d) and abs(s[2] - w[2] - d) < 1e-6]
        conf2.append(near[0][4] if near else -8.0)
    ok = diff <= 0.25
    rows, labels = [], []
    for i, w in enumerate(first):
        mine = np.array([x[5] == w[5] for x in first])
        around = ok[max(0, i - 3):i + 4]
        rows.append([1.0, min(2.0, diff[i]), float(ok[i]), max(-8.0, w[4]) / 4, max(-8.0, conf2[i]) / 4,
                     float(ok[mine].mean()), float(around.mean())])
        if truth is not None:
            labels.append(float(any(l == w[0] and wi == w[1] and abs(s - w[2]) <= 0.25 for l, wi, s, _ in truth)))
    return np.array(rows), np.array(labels) if truth is not None else None


def fit(x, y, l2=1.0, steps=40):
    """Logistic regression by Newton steps."""
    w = np.zeros(x.shape[1])
    for _ in range(steps):
        p = 1 / (1 + np.exp(-np.clip(x @ w, -30, 30)))
        grad = x.T @ (p - y) + l2 * w
        hess = (x * (p * (1 - p))[:, None]).T @ x + l2 * np.eye(x.shape[1])
        w -= np.linalg.solve(hess, grad)
    return w


def predict(x, w):
    return 1 / (1 + np.exp(-np.clip(x @ w, -30, 30)))


def reliability(p, y):
    bins = []
    for lo, hi in ((0, 0.2), (0.2, 0.5), (0.5, 0.8), (0.8, 0.95), (0.95, 1.01)):
        m = (p >= lo) & (p < hi)
        if m.any():
            bins.append(dict(said=f'{lo:.2f}-{min(1, hi):.2f}', words=int(m.sum()), mean_said=round(float(p[m].mean()), 3),
                             truly_right=round(float(y[m].mean()), 3)))
    at = [dict(threshold=t, share_of_words=round(float((p >= t).mean()), 3),
               truly_right=round(float(y[p >= t].mean()), 3) if (p >= t).any() else None) for t in (0.5, 0.9, 0.97)]
    return dict(words=len(y), bins=bins, thresholds=at)


def gather(name, pair, variant):
    got = [features(i, 'voc', pair, variant) for i in exp.items(name) if all(exp.emission_file(i, 'voc', m).exists() for m in pair)]
    if not got:
        raise SystemExit(f'no emissions for {name}')
    return np.concatenate([x for x, _ in got]), np.concatenate([y for _, y in got]), len(got)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--pair', default='mms,pa')
    ap.add_argument('--variant', default='base')
    args = ap.parse_args()
    pair = args.pair.split(',')
    x, y, n = gather('synth-dev', pair, args.variant)
    w = fit(x, y)
    hx, hy, hn = gather('synth-held', pair, args.variant)
    agreed = hx[:, 2] > 0.5
    report = dict(pair=pair, variant=args.variant, fitted_on=f'synth-dev, {n} clips, {len(y)} words',
                  weights={k: round(float(c), 3) for k, c in zip(NAMES, w)},
                  held=dict(clips=hn, **reliability(predict(hx, w), hy)),
                  plain_agreement_rule=dict(share_of_words=round(float(agreed.mean()), 3),
                                            truly_right=round(float(hy[agreed].mean()), 3) if agreed.any() else None))
    (v.EXP / 'calib.json').write_text(json.dumps(report, indent=1), encoding='utf-8')
    print(json.dumps(report, indent=1))


if __name__ == '__main__':
    v.below_normal()
    main()
