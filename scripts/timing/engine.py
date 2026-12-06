"""Audio decoding (read-only), MP3 seek facts and the two acoustic models."""
import hashlib
import os
import subprocess

import numpy as np

from common import FRAME, MODELS

SR = 16000
CHUNK = 20 * SR  # 20 s
# Context each side of a piece, dropped from the output. With 1 s the int8 aligner can lose whole words in the last
# seconds of a piece (docs/TIMING-V2.md). 5 s cures that, but its pilot did not pass and recordings that passed before
# were not re-checked with it, so it is opt-in: TIMING_CONTEXT_S=5.
CTX = int(os.environ.get('TIMING_CONTEXT_S', '1')) * SR
HOP = 320  # samples per model frame


def decode(path):
    """16 kHz mono float32. ffmpeg only reads the source file."""
    p = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(path), '-vn', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                       capture_output=True)
    pcm = np.frombuffer(p.stdout, np.float32)
    if len(pcm) < SR:
        raise RuntimeError('ffmpeg gave no audio: ' + p.stderr.decode('utf-8', 'replace')[-300:])
    return pcm


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''):
            h.update(block)
    return h.hexdigest()


_BITRATES = {1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
             2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]}
_RATES = {3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000]}


def mp3_facts(path):
    """Whether a player can seek this file accurately: constant bitrate, or variable with a Xing/VBRI table.
    Walks the frame headers of the whole file."""
    with open(path, 'rb') as f:
        data = f.read()
    i = 0
    if data[:3] == b'ID3' and len(data) > 10:
        i = 10 + ((data[6] & 127) << 21 | (data[7] & 127) << 14 | (data[8] & 127) << 7 | (data[9] & 127))
    rates, frames, seconds, table, first = set(), 0, 0.0, False, True
    n = len(data)
    while i + 4 <= n:
        if data[i] != 0xFF or (data[i + 1] & 0xE0) != 0xE0:
            i += 1
            continue
        ver = (data[i + 1] >> 3) & 3
        layer = (data[i + 1] >> 1) & 3
        br = data[i + 2] >> 4
        sr = (data[i + 2] >> 2) & 3
        if ver == 1 or layer != 1 or br in (0, 15) or sr == 3:
            i += 1
            continue
        kbps = _BITRATES[1 if ver == 3 else 2][br]
        rate = _RATES[ver][sr]
        samples = 1152 if ver == 3 else 576
        size = (samples // 8) * kbps * 1000 // rate + ((data[i + 2] >> 1) & 1)
        if first:
            head = data[i:i + min(size, 200)]
            first = False
            if b'Xing' in head or b'VBRI' in head:
                table = True
            if b'Xing' in head or b'VBRI' in head or b'Info' in head:
                i += size
                continue
        rates.add(kbps)
        frames += 1
        seconds += samples / rate
        i += size
    vbr = len(rates) > 1
    return dict(vbr=vbr, seek_table=table, seek_ok=(not vbr) or table, frame_seconds=round(seconds, 2))


class Model:
    """One CTC model run in 20 s pieces. Output: (T, V) float32 log-probs, blank at column 0, 50 frames a second."""

    def __init__(self, kind, threads=4):
        import onnxruntime as ort
        self.kind = kind
        o = ort.SessionOptions()
        o.intra_op_num_threads = threads
        o.log_severity_level = 3
        path = MODELS / 'model_int8.onnx' if kind == 'mms' else MODELS / 'pa-xlsr' / 'onnx' / 'model.onnx'
        self.sess = ort.InferenceSession(str(path), o, providers=['CPUExecutionProvider'])
        self.input = self.sess.get_inputs()[0].name

    def emissions(self, pcm):
        total = len(pcm) // HOP
        out = None
        for s in range(0, len(pcm), CHUNK):
            a, b = max(0, s - CTX), min(len(pcm), s + CHUNK + CTX)
            if b - a < 800:
                break
            x = pcm[a:b].astype(np.float32)
            x = (x - x.mean()) / np.sqrt(x.var() + 1e-7)
            logits = self.sess.run(None, {self.input: x[None]})[0][0]
            left = (s - a) // HOP
            take = len(logits) - left if b >= len(pcm) else CHUNK // HOP
            piece = logits[left:left + take]
            m = piece.max(axis=1, keepdims=True)
            lp = piece - m - np.log(np.exp(piece - m).sum(axis=1, keepdims=True))
            if out is None:
                out = np.full((total, lp.shape[1]), -30.0, np.float32)
                out[:, 0] = 0.0
            at = s // HOP
            k = min(len(lp), total - at)
            if k > 0:
                out[at:at + k] = lp[:k]
        if out is None:
            raise RuntimeError('no audio to model')
        if self.kind == 'pa':
            # Column 1 is the CTC blank; this model also uses the word delimiter (4) as a rest. Both mean "no letter".
            out[:, 0] = np.logaddexp(out[:, 1], out[:, 4])
            out[:, 1] = -30.0
            out[:, 4] = -30.0
        return out


def levels(pcm):
    """Loudness per model frame in dB (read-only measurement, used to check starts after pauses)."""
    n = len(pcm) // HOP
    x = pcm[:n * HOP].reshape(n, HOP)
    return 10 * np.log10((x.astype(np.float64) ** 2).mean(axis=1) + 1e-10)


def seconds(frames):
    return round(frames * FRAME, 2)
