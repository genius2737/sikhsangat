r"""The ragi's voice and the backing (everything but the voice) of one recording, with Demucs htdemucs (MIT licence).

usage:  python sing_stems.py <recording> <vocals.wav> [--backing <backing.m4a>] [--threads N]
Same model and the same one-minute blocks as scripts/timing/separate.py, so a long programme needs no more memory than
a short one. The recording is only read (through ffmpeg). vocals.wav: mono 16-bit, 44.1 kHz, as long as the recording.
backing.m4a (only with --backing): stereo AAC 128 kb/s, for the owner to check by ear; it stays on the PC.
Both are written beside the target first and renamed when whole.
"""
import argparse
import os
import subprocess
import sys
import wave

import numpy as np

MODEL = 'htdemucs'
RATE = 44100
BLOCK = 60 * RATE
CTX = 4 * RATE


def decoder(path):
    return subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-vn', '-ac', '2', '-ar', str(RATE), '-f', 'f32le', '-'],
                            stdout=subprocess.PIPE)


def reader(process):
    def read(n):
        data = process.stdout.read(n * 8) if n > 0 else b''
        return np.frombuffer(data[:len(data) // 8 * 8], np.float32).reshape(-1, 2)
    return read


def stitch(read, fn, block, ctx):
    """Every input sample once, each one separated with ctx samples of its neighbours on both sides."""
    ahead = read(block + ctx)
    left = ahead[:0]
    while len(ahead):
        here, rest = ahead[:block], ahead[block:]
        after = rest[:ctx]
        out = fn(np.concatenate([left, here, after]))
        yield out[len(left):len(left) + len(here)]
        left = np.concatenate([left, here])[-ctx:] if ctx else here[:0]
        ahead = np.concatenate([rest, read(block + ctx - len(rest))])


def mean_std(path):
    p = decoder(path)
    read = reader(p)
    n, total, squares = 0, 0.0, 0.0
    while True:
        piece = read(BLOCK)
        if not len(piece):
            break
        mono = piece.mean(axis=1, dtype=np.float64)
        n += len(mono)
        total += mono.sum()
        squares += (mono ** 2).sum()
    if p.wait() or not n:
        raise RuntimeError('ffmpeg could not decode the recording')
    mean = total / n
    return mean, max(float(np.sqrt(max(0.0, squares / n - mean ** 2))), 1e-8)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('source')
    ap.add_argument('vocals')
    ap.add_argument('--backing')
    ap.add_argument('--threads', type=int, default=4)
    a = ap.parse_args()

    import torch
    from demucs.apply import apply_model
    from demucs.pretrained import get_model

    torch.set_num_threads(a.threads)
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    model = get_model(MODEL)
    model.eval()
    if model.samplerate != RATE:
        raise RuntimeError(f'{MODEL} works at {model.samplerate} Hz, not {RATE}')
    vi = model.sources.index('vocals')
    mean, std = mean_std(a.source)

    def separate(samples):
        mix = torch.from_numpy(((samples.T - mean) / std).astype(np.float32))
        with torch.inference_mode():
            src = apply_model(model, mix[None], shifts=0, split=True, overlap=0.1, device=device)[0]
        src = src * std + mean
        voice = src[vi].mean(dim=0)                                       # (T,)
        rest = src.sum(dim=0) - src[vi]                                   # (2, T): drums + bass + other
        return torch.cat([voice[None], rest], dim=0).T.cpu().numpy().astype(np.float32)   # (T, 3)

    vpart = a.vocals + '.part'
    enc, bpart = None, None
    if a.backing:
        os.makedirs(os.path.dirname(os.path.abspath(a.backing)), exist_ok=True)
        bpart = a.backing + '.part'
        enc = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '2', '-i', '-',
                                '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-f', 'mp4', bpart], stdin=subprocess.PIPE)
    p = decoder(a.source)
    with wave.open(vpart, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        for out in stitch(reader(p), separate, BLOCK, CTX):
            w.writeframes((np.clip(out[:, 0], -1.0, 1.0) * 32767).astype('<i2').tobytes())
            if enc:
                enc.stdin.write(np.ascontiguousarray(np.clip(out[:, 1:3], -1.0, 1.0)).astype('<f4').tobytes())
    if p.wait():
        raise RuntimeError('ffmpeg could not decode the recording')
    os.replace(vpart, a.vocals)
    if enc:
        enc.stdin.close()
        if enc.wait():
            raise RuntimeError('ffmpeg could not write the backing track')
        os.replace(bpart, a.backing)
    print(f'separated on {device}' + (' (voice and backing)' if a.backing else ' (voice)'), flush=True)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    main()
