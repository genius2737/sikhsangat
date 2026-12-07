"""Harmonium suppression on a separated vocal stem. Used only for what the models hear; the stem's length and timing
are unchanged, and the recording is never touched.

1. What the separator put in the accompaniment still leaks into the voice: each time-frequency cell is weighted by
   voice^2 / (voice^2 + a * rest^2).
2. A harmonium holds a pitch; a singing voice wavers and moves. The part of each frequency band that stays put for
   about 1.5 s is turned down."""
import numpy as np
from scipy.ndimage import median_filter
from scipy.signal import istft, stft

N, HOP = 1024, 256


def suppress(voice, rest=None, a=1.0, b=0.6, floor=0.1):
    _, _, V = stft(voice, 16000, nperseg=N, noverlap=N - HOP)
    mag = np.abs(V).astype(np.float32)
    gain = np.ones_like(mag)
    if rest is not None:
        _, _, R = stft(rest[:len(voice)], 16000, nperseg=N, noverlap=N - HOP)
        r = np.abs(R).astype(np.float32)[:, :mag.shape[1]]
        r = np.pad(r, ((0, 0), (0, mag.shape[1] - r.shape[1])))
        gain *= mag ** 2 / (mag ** 2 + a * r ** 2 + 1e-12)
    still = median_filter(mag, size=(1, 95), mode='nearest')  # 95 hops of 16 ms
    gain *= np.clip((mag - b * still) / (mag + 1e-9), floor, 1.0)
    _, out = istft(V * gain, 16000, nperseg=N, noverlap=N - HOP)
    out = out[:len(voice)]
    return np.pad(out, (0, len(voice) - len(out))).astype(np.float32)
