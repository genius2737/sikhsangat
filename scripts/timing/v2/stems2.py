"""Vocals and accompaniment of the experiment tracks, kept on L: as 16 kHz mono WAV. Run with the separator's own Python
(TIMING_HOME\sep-venv, only read). The source recordings are only read.  usage: python stems2.py <id> ... [--threads 2]"""
import argparse
import os
import subprocess
import wave

import numpy as np

import v2common as v
import separate as s
from common import AUDIO, HOME

ap = argparse.ArgumentParser()
ap.add_argument('ids', nargs='+')
ap.add_argument('--threads', type=int, default=2)
args = ap.parse_args()
v.below_normal()
os.environ['HF_HOME'] = str(HOME / 'models' / 'demucs-hf')
os.environ['HF_HUB_OFFLINE'] = '1'

import torch
from demucs.apply import apply_model
from demucs.pretrained import get_model

torch.set_num_threads(args.threads)
model = get_model(s.MODEL)
iv = model.sources.index('vocals')
v.STEMS.mkdir(parents=True, exist_ok=True)
for tid in args.ids:
    done = v.STEMS / f'{tid}.rest.wav'
    if done.exists():
        continue
    source = str(AUDIO / f'{tid}.mp3')
    mean, std = s.mean_std(source)

    def separate(samples):
        mix = torch.from_numpy(((samples.T - mean) / std).astype(np.float32))
        with torch.inference_mode():
            out = apply_model(model, mix[None], shifts=0, split=True, overlap=0.1)[0]
        voc = out[iv].mean(dim=0).numpy() * std + mean
        rest = (out.sum(dim=0) - out[iv]).mean(dim=0).numpy() * std + mean
        return np.stack([voc, rest], axis=1).astype(np.float32)

    p = s._decoder(source)
    names = [v.STEMS / f'{tid}.{k}.44k.wav' for k in ('vocals', 'rest')]
    files = [wave.open(str(n), 'wb') for n in names]
    for w in files:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(s.RATE)
    for block in s.stitch(s._reader(p), separate, s.BLOCK, s.CTX):
        for k, w in enumerate(files):
            w.writeframes((np.clip(block[:, k], -1, 1) * 32767).astype('<i2').tobytes())
    for w in files:
        w.close()
    if p.wait():
        raise RuntimeError('ffmpeg could not decode ' + tid)
    for n, k in zip(names, ('vocals', 'rest')):
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(n), '-ar', '16000', '-ac', '1', str(v.STEMS / f'{tid}.{k}.wav')], check=True)
        n.unlink()
    print(tid, 'separated', flush=True)
