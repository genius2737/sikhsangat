"""The sung voice of one recording, without the instruments: Demucs htdemucs (MIT licence), on the CPU or a CUDA GPU.

usage (with the separator's own Python, TIMING_HOME/sep-venv): python separate.py <recording> <vocals.wav> [--threads N]
The recording is only read (through ffmpeg). The output is mono 16-bit WAV at the model's 44.1 kHz, sample for sample
as long as the recording. It is worked through a minute at a time, so a long programme needs no more memory than a
short one.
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
CTX = 4 * RATE  # heard on each side of a block, then thrown away


def stitch(read, fn, block, ctx):
    """read(n) -> up to n samples (T, channels); fn(samples) -> as many output samples.
    Yields the output block by block: every input sample once, each one separated with its neighbours around it."""
    ahead = read(block + ctx)
    left = ahead[:0]
    while len(ahead):
        here, rest = ahead[:block], ahead[block:]
        after = rest[:ctx]
        out = fn(np.concatenate([left, here, after]))
        yield out[len(left):len(left) + len(here)]
        left = np.concatenate([left, here])[-ctx:] if ctx else here[:0]
        ahead = np.concatenate([rest, read(block + ctx - len(rest))])


def _decoder(path):
    return subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-vn', '-ac', '2', '-ar', str(RATE), '-f', 'f32le', '-'],
                            stdout=subprocess.PIPE)


def _reader(process):
    def read(n):
        data = process.stdout.read(n * 8) if n > 0 else b''
        return np.frombuffer(data[:len(data) // 8 * 8], np.float32).reshape(-1, 2)
    return read


def _blocks(path):
    p = _decoder(path)
    read = _reader(p)
    while True:
        piece = read(BLOCK)
        if not len(piece):
            break
        yield piece
    if p.wait():
        raise RuntimeError('ffmpeg could not decode the recording')


def mean_std(path):
    """Of the whole recording's mono mix: what Demucs normalises by."""
    n, total, squares = 0, 0.0, 0.0
    for piece in _blocks(path):
        mono = piece.mean(axis=1, dtype=np.float64)
        n += len(mono)
        total += mono.sum()
        squares += (mono ** 2).sum()
    if not n:
        raise RuntimeError('ffmpeg gave no audio')
    mean = total / n
    return mean, max(float(np.sqrt(max(0.0, squares / n - mean ** 2))), 1e-8)


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument('source')
    ap.add_argument('out')
    ap.add_argument('--threads', type=int, default=4)
    args = ap.parse_args(argv)

    import torch
    from demucs.apply import apply_model
    from demucs.pretrained import get_model

    torch.set_num_threads(args.threads)
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    model = get_model(MODEL)
    if model.samplerate != RATE:
        raise RuntimeError(f'{MODEL} works at {model.samplerate} Hz, not {RATE}')
    vocals = model.sources.index('vocals')
    mean, std = mean_std(args.source)

    def separate(samples):
        mix = torch.from_numpy(((samples.T - mean) / std).astype(np.float32))
        with torch.inference_mode():
            sources = apply_model(model, mix[None], shifts=0, split=True, overlap=0.1, device=device)[0]
        return (sources[vocals].mean(dim=0).cpu().numpy() * std + mean).astype(np.float32)

    p = _decoder(args.source)
    part = args.out + '.part'
    with wave.open(part, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        for out in stitch(_reader(p), separate, BLOCK, CTX):
            w.writeframes((np.clip(out, -1.0, 1.0) * 32767).astype('<i2').tobytes())
    if p.wait():
        raise RuntimeError('ffmpeg could not decode the recording')
    os.replace(part, args.out)
    print(f'vocals separated on {device}', flush=True)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    main()
