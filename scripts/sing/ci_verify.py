r"""CI only: a second, independent opinion on when each word is sung. Whisper (large-v3, Punjabi, word timestamps)
listens to the ragi's voice on its own; each word in the phrases file is compared with the Whisper word that sounds most
like it nearby. Prints how far apart the two starts are (median, 90%, share within 0.3 s).

usage:  python ci_verify.py --vocals <vocals.wav> --phrases <id.json>
"""
import argparse
import difflib
import json

import numpy as np

from sing_text import roman

SR = 16000


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--vocals', required=True); ap.add_argument('--phrases', required=True)
    a = ap.parse_args()
    import librosa
    from faster_whisper import WhisperModel
    y, _ = librosa.load(a.vocals, sr=SR, mono=True)
    model = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
    segs, _ = model.transcribe(y, language='pa', beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=True)
    heard = [(w.start, w.end, roman(w.word.strip())) for s in segs for w in (s.words or []) if w.word.strip()]
    ph = json.load(open(a.phrases, encoding='utf-8'))
    diffs, unmatched = [], 0
    for p in ph['phrases']:
        for w in p['words']:
            if not w.get('score'):
                continue  # a word lit with its neighbour, not heard on its own
            r = roman(w['w'])
            near = [(abs(h[0] - w['start']), h) for h in heard if abs(h[0] - w['start']) <= 1.5 and difflib.SequenceMatcher(None, r, h[2]).ratio() >= 0.6]
            if not near:
                unmatched += 1
                continue
            d, h = min(near, key=lambda x: x[0])
            diffs.append(w['start'] - h[0])
    ab = np.abs(np.array(diffs)) if diffs else np.array([])
    if len(ab):
        print(f"VERIFY {ph['id']}: {len(ab)} words matched by Whisper, {unmatched} not; start difference median {np.median(ab):.2f} s, "
              f"90% within {np.percentile(ab, 90):.2f} s, {np.mean(ab <= 0.3) * 100:.0f}% within 0.3 s; ours minus Whisper's on average {np.mean(diffs):+.2f} s", flush=True)
    else:
        print(f"VERIFY {ph['id']}: no word matched", flush=True)


if __name__ == '__main__':
    main()
