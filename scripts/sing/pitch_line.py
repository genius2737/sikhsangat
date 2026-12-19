r"""Pitch guide for one kirtan recording: the notes the ragi sings inside each sung line, from the separated voice.

usage:  python pitch_line.py --vocals <vocals.wav> --timing <wordsync\<id>.json> --out <pitch\<id>.json>
        python pitch_line.py --selftest
Only reads the voice and the timing file. The output is written whole or not at all. No network.

Output (kind "sing-pitch"): for every sung occurrence in the timing file, its line_id, start and end, and one point
every 0.1 s: the note as MIDI x 10 (600 = middle C, 0 = no clear note). The app matches occurrences by line_id and
start, so its own filtering of the timing file does not shift them.
"""
import argparse
import json
import math
import os
import sys

import numpy as np

SR = 16000
HOP = 320            # 20 ms between pitch frames
FRAME = 1024
STEP = 0.1           # seconds per stored point
FMIN, FMAX = 65.4, 1046.5   # C2 to C6: low male voices to high female and child voices
PAD = 0.2            # seconds of voice read on each side of a line, so its first note is found
MIN_VOICED = 0.5     # share of points inside sung lines that must hold a note for the file to be used
WESTERN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def points_for(f0, times, start, end):
    """f0 (Hz, NaN when unvoiced) at frame times -> one value per STEP from start to end (MIDI x 10, 0 for none)."""
    n = max(1, int(math.ceil((end - start) / STEP - 1e-9)))
    out = []
    for k in range(n):
        a, b = start + k * STEP, start + (k + 1) * STEP
        sel = (times >= a) & (times < b)
        here = f0[sel]
        good = here[np.isfinite(here)]
        if len(here) and len(good) * 2 >= len(here):
            midi = 69 + 12 * np.log2(np.median(good) / 440.0)
            out.append(int(round(midi * 10)))
        else:
            out.append(0)
    return out


def sa_guess(all_points):
    """The pitch class the ragi rests on most. A guess only: in kirtan it is often Sa, sometimes Pa."""
    notes = [p / 10 for p in all_points if p > 0]
    if len(notes) < 20:
        return None
    hist = np.zeros(12)
    for m in notes:
        hist[int(round(m)) % 12] += 1
    pc = int(hist.argmax())
    return {'pc': pc, 'name': WESTERN[pc], 'share': round(float(hist[pc] / hist.sum()), 2), 'note': 'guess: set Sa by ear'}


def build(y, timing, pyin):
    dur = len(y) / SR
    segs, every = [], []
    for o in timing.get('sequence', []):
        s, e = float(o['start']), float(o['end'])
        if not (e > s) or s >= dur:
            continue
        a, b = max(0.0, s - PAD), min(dur, e + PAD)
        clip = y[int(a * SR):int(b * SR)]
        if len(clip) < FRAME * 2:
            pts = [0] * max(1, int(math.ceil((e - s) / STEP)))
        else:
            f0, _, _ = pyin(clip)
            times = a + np.arange(len(f0)) * HOP / SR
            pts = points_for(f0, times, s, min(e, dur))
        every.extend(pts)
        segs.append({'line_id': o.get('line_id'), 'start': round(s, 2), 'end': round(e, 2), 'p': pts})
    voiced = round(sum(1 for p in every if p > 0) / len(every), 2) if every else 0.0
    ok_timing = timing.get('kind') == 'kirtan' and timing.get('grade') in ('A', 'B') and timing.get('deployable') == 'yes'
    return {
        'id': timing.get('id'), 'kind': 'sing-pitch', 'version': 1,
        'method': 'pYIN (librosa) on the Demucs htdemucs voice; one point per 0.1 s; MIDI x 10, 0 = no clear note',
        'step': STEP, 'duration': round(dur, 2), 'voiced_in_lines': voiced,
        'deployable': 'yes' if ok_timing and voiced >= MIN_VOICED else 'no',
        'sa_guess': sa_guess(every), 'segments': segs,
    }


def make_pyin():
    import librosa

    def pyin(clip):
        f0, flag, prob = librosa.pyin(clip, fmin=FMIN, fmax=FMAX, sr=SR, frame_length=FRAME, hop_length=HOP, center=True)
        f0 = np.where(flag, f0, np.nan)
        return f0, flag, prob
    return pyin


def write_whole(path, obj):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, path)


def selftest():
    t = np.arange(int(SR * 1.0)) / SR
    tone = lambda hz: 0.3 * np.sin(2 * np.pi * hz * t) + 0.1 * np.sin(4 * np.pi * hz * t)
    y = np.concatenate([tone(220.0), np.zeros(SR), tone(329.63)]).astype(np.float32)  # A3, silence, E4
    timing = {'id': 'selftest', 'kind': 'kirtan', 'grade': 'A', 'deployable': 'yes',
              'sequence': [{'line_id': 1, 'start': 0.0, 'end': 1.0}, {'line_id': 2, 'start': 1.2, 'end': 1.8}, {'line_id': 3, 'start': 2.0, 'end': 3.0}]}
    r = build(y, timing, make_pyin())
    first = [p for p in r['segments'][0]['p'][2:-2] if p]
    third = [p for p in r['segments'][2]['p'][2:-2] if p]
    assert first and abs(np.median(first) - 570) <= 3, ('A3 expected (570)', first)
    assert third and abs(np.median(third) - 640) <= 3, ('E4 expected (640)', third)
    assert sum(r['segments'][1]['p']) == 0, ('silence must hold no note', r['segments'][1]['p'])
    print('selftest ok: A3 ->', int(np.median(first)), ' E4 ->', int(np.median(third)), ' silence -> 0  voiced', r['voiced_in_lines'])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--vocals')
    ap.add_argument('--timing')
    ap.add_argument('--out')
    ap.add_argument('--selftest', action='store_true')
    a = ap.parse_args()
    if a.selftest:
        selftest()
        return
    if not (a.vocals and a.timing and a.out):
        ap.error('--vocals, --timing and --out are needed')
    import librosa
    with open(a.timing, encoding='utf-8-sig') as f:
        timing = json.load(f)
    y, _ = librosa.load(a.vocals, sr=SR, mono=True)
    r = build(y, timing, make_pyin())
    write_whole(a.out, r)
    print(f"pitch: {len(r['segments'])} lines, voiced {r['voiced_in_lines']}, deployable {r['deployable']}", flush=True)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    main()
