r"""Checks the word timings of a sing-words file against the ragi's voice itself, with no model: where the voice comes
back after a pause, a word starts. CI runs it on the sample files (the Sing phrases workflow).

usage:  python check_onsets.py --vocals <ragi's voice .wav> --words <sing-words .json>
A phrase that starts after the voice was quiet (at least --quiet-s) should start where the voice comes back. Prints
ONSET lines: how far each such phrase's first word is from that moment (median, 90%, worst) and the worst ones.
"""
import argparse
import json
import sys

import numpy as np

SR, FPS = 16000, 50
QUIET = 0.2   # as in sing_phrases.py: below this share of the singing's usual loudness counts as no voice


def onset_gaps(rms, phrases, quiet_s=0.5, look_s=2.0):
    """[(first word start, where the voice came back, gap s)] for phrases whose first word follows a quiet stretch."""
    inside = np.zeros(len(rms), bool)
    for p in phrases:
        inside[int(p['words'][0]['start'] * FPS):int(p['words'][-1]['end'] * FPS)] = True
    ref = float(np.percentile(rms[inside] if inside.any() else rms, 75))  # as voice_starts in sing_phrases.py
    voiced = rms > QUIET * ref
    out = []
    q = int(quiet_s * FPS)
    prev_end = 0.0
    for p in phrases:
        s = float(p['words'][0]['start'])
        # The voice coming back after the phrase before has ended (one inside it belongs to that phrase's held word).
        lo, hi = max(q, int((s - look_s) * FPS), int(prev_end * FPS) + 1), min(len(rms), int((s + look_s) * FPS))
        prev_end = float(p['words'][-1]['end'])
        # The voice coming back near the phrase's start: voiced now, quiet for quiet_s before.
        backs = [i for i in range(lo, hi) if voiced[i] and not voiced[i - q:i].any()]
        if not backs:
            continue  # sung straight on from the phrase before: no pause to measure against
        b = min(backs, key=lambda i: abs(i / FPS - s))
        out.append((s, b / FPS, s - b / FPS))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--vocals', required=True); ap.add_argument('--words', required=True)
    ap.add_argument('--quiet-s', type=float, default=0.5)
    a = ap.parse_args()
    import librosa
    y, _ = librosa.load(a.vocals, sr=SR, mono=True)
    hop = SR // FPS
    n = len(y) // hop
    rms = np.sqrt(np.add.reduceat(y[:n * hop] ** 2, np.arange(0, n * hop, hop)) / hop + 1e-12)
    words = json.load(open(a.words, encoding='utf-8'))
    tid = words.get('id')
    gaps = onset_gaps(rms, [p for p in words.get('phrases', []) if p.get('words')], a.quiet_s)
    d = np.abs(np.array([g for *_, g in gaps]))
    if not len(d):
        print(f'ONSET {tid}: no phrase starts after a pause'); return
    print(f'ONSET {tid}: {len(d)} phrase starts after a pause, median {np.median(d):.2f} s, 90% within '
          f'{np.percentile(d, 90):.2f} s, worst {d.max():.2f} s; mean signed {np.mean([g for *_, g in gaps]):+.2f} s '
          f'(word start minus where the voice came back)')
    for s, b, g in sorted(gaps, key=lambda x: -abs(x[2]))[:8]:
        print(f'ONSET {tid}   word {s:7.2f}  voice back {b:7.2f}  gap {g:+.2f}')


def selftest():
    rms = np.full(20 * FPS, 0.001)
    rms[2 * FPS:5 * FPS] = 0.1      # voice from 2 s to 5 s
    rms[int(6.5 * FPS):9 * FPS] = 0.1  # and from 6.5 s
    phrases = [{'words': [{'start': 2.04, 'end': 4.9}]}, {'words': [{'start': 6.3, 'end': 8.9}]}]
    g = onset_gaps(rms, phrases)
    assert [round(x[2], 2) for x in g] == [0.04, -0.2], g
    print('selftest ok')


if __name__ == '__main__':
    if sys.argv[1:] == ['--selftest']:
        selftest()
    else:
        main()
