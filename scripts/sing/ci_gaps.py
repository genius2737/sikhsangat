r"""CI only: where the ragi sings outside the timed lines, and what is sung there (the Sing gaps workflow).

usage:  python ci_gaps.py --api <preview address> --ids a,b,c --out <folder>
For each track: the recording and its line timings from the preview, the ragi's voice (sing_stems.py), then every
stretch of voice of 2 s or more that no timed line covers, with a transcript guess (faster-whisper large-v3, Punjabi).
Prints "GAP <id> <start> <end> <loudness> <text>" lines, and the voice's loudness inside the timed lines for comparison.
"""
import argparse
import json
import os
import subprocess
import sys
import urllib.request

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 16000
FRAME = 0.1


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'sangat-saathi-ci'})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def regions(y, timed, rel=0.25, min_len=2.0, join=1.5):
    n = int(len(y) / SR / FRAME)
    rms = np.array([np.sqrt(np.mean(y[int(i * FRAME * SR):int((i + 1) * FRAME * SR)] ** 2) + 1e-12) for i in range(n)])
    inside = np.zeros(n, bool)
    for s, e in timed:
        inside[max(0, int((s - 0.5) / FRAME)):min(n, int((e + 0.5) / FRAME))] = True
    ref = np.median(rms[inside]) if inside.any() else np.median(rms)
    loud = rms > rel * ref
    out, i = [], 0
    while i < n:
        if loud[i] and not inside[i]:
            j = i
            while j < n and not inside[j] and (loud[j] or (j + int(join / FRAME) < n and loud[j:j + int(join / FRAME)].any())):
                j += 1
            if (j - i) * FRAME >= min_len:
                out.append((round(i * FRAME, 1), round(j * FRAME, 1), round(float(np.mean(rms[i:j]) / ref), 2)))
            i = j
        else:
            i += 1
    return out, float(ref)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--api', required=True)
    ap.add_argument('--ids', required=True)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    import librosa
    from faster_whisper import WhisperModel
    model = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
    page = json.loads(get(a.api + '/api/kirtan-library?karaoke=1&tune=1&limit=50'))
    audio = {e.get('trackId'): e.get('audio') for e in page.get('items', [])}
    for tid in [x for x in a.ids.split(',') if x]:
        work = os.path.join(a.out, tid)
        os.makedirs(work, exist_ok=True)
        timing = json.loads(get(f'{a.api}/api/library/track/{tid}/lines'))
        timed = [(float(o['start']), float(o['end'])) for o in timing.get('sequence', [])]
        mp3 = os.path.join(work, 'recording.mp3')
        with open(mp3, 'wb') as f:
            f.write(get(audio[tid]))
        vocals = os.path.join(work, 'vocals.wav')
        subprocess.run([sys.executable, os.path.join(HERE, 'sing_stems.py'), mp3, vocals, '--threads', '4'], check=True)
        y, _ = librosa.load(vocals, sr=SR, mono=True)
        gaps, ref = regions(y, timed)
        print(f'TRACK {tid} duration {len(y) / SR:.1f} s, {len(timed)} timed lines from {timed[0][0] if timed else 0} to {timed[-1][1] if timed else 0}', flush=True)
        for s, e, loud in gaps:
            clip = y[int(max(0, s - 0.3) * SR):int((e + 0.3) * SR)]
            segs, _ = model.transcribe(clip, language='pa', beam_size=5, vad_filter=False, condition_on_previous_text=False)
            text = ' '.join(x.text.strip() for x in segs)
            print(f'GAP {tid} {s} {e} {loud} {text}', flush=True)
        os.remove(mp3)
        os.remove(vocals)


if __name__ == '__main__':
    main()
