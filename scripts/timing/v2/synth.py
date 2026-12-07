"""A kirtan-like test set with KNOWN word times, made from recited paath that passed the checks.

Real kirtan has no ground truth until someone marks it by ear, and two models agreeing cannot show when both are
wrong. So whole lines are cut from verified-word paath recordings and put together as kirtan is sung: the rahao comes
back, lines and half lines repeat, there are interludes, the voice is slowed (0.5 to 0.85) and shifted in pitch
(up to 3 semitones), and a little of a real recording's accompaniment (the separator's "rest" stem) lies under it.

What it is NOT: singing. No melisma, no taan, only two reciters. The "true" times are the verified paath times, which
two models agreed on (typically within 40 ms) and nobody heard. Figures from it are an upper bound.

usage: python synth.py     (after stems2.py; writes V2/exp/synth/<name>.wav and .json)
"""
import json
import random
import subprocess
import sys
import wave

import numpy as np

import v2common as v
import engine
from common import AUDIO, HOME, OUT, ROOT, is_marker, read_json

SR = engine.SR
# Giani Mehnga Singh's Sehaj Paath (only read); the list of files is the app's own (feature/mehnga-audio).
SEHAJ_AUDIO = ROOT / 'audio-library' / 'sehaj-paath-mehnga-singh'
# Split by SOURCE TRACK, fixed before any method ran. Training data for the adapter never appears in dev or held out.
TRAIN = ['3fe9474c5f02', '474d0674bda3', '944bddf34687', '98cdfcc5019c', 'b212b313a6a7', 'c5352ae4af28', 'ed1ea847b065',
         'f02ed687681c', 'b1a5eb2dd386', 'a5b7fae24984', 'mehnga-002', 'mehnga-004']
DEV = ['3586299cc979', 'b019040a2b3b', 'mehnga-093']
HELD = ['d8ac5edd5a06', '2532ac704510', '996973873ba5', '9fa0cf3ebab3', 'mehnga-142']


def source_audio(track):
    if track.startswith('mehnga-'):
        seed = read_json(HOME / 'app' / 'src' / 'data' / 'seed' / 'sehaj_mehnga.json')  # the runner's copy names the files
        row = next(t for t in seed['tracks'] if f"mehnga-{t['no']:03d}" == track)
        return SEHAJ_AUDIO / row['file']
    return AUDIO / f'{track}.mp3'


def paath_lines(track, pcm):
    """[(words, [(start, end) in seconds within the cut], cut samples)] for lines every word of which was verified."""
    seq = read_json(OUT / f'{track}.json')['sequence']
    spoken = [[w for w in line['words'] if not is_marker(w['w'])] for line in seq]
    out = []
    for i, words in enumerate(spoken):
        if len(words) < 3 or len(words) > 14 or not all(w['sung'] for w in words):
            continue
        a, b = words[0]['start'], words[-1]['end']
        before = next((spoken[j][-1]['end'] for j in range(i - 1, -1, -1) if spoken[j]), 0.0)
        after = next((spoken[j][0]['start'] for j in range(i + 1, len(spoken)) if spoken[j]), len(pcm) / SR)
        if b - a < 1.0 or b - a > 20 or before > a + 0.05 or after < b - 0.05:
            continue
        lo, hi = max(a - 0.12, (before + a) / 2), min(b + 0.15, (after + b) / 2)
        out.append((i, [w['w'] for w in words], [(w['start'] - lo, w['end'] - lo) for w in words], pcm[int(lo * SR):int(hi * SR)]))
    return out


def stretch(samples, tempo, semitones):
    """Slower or faster and higher or lower (ffmpeg, in memory)."""
    shift = 2 ** (semitones / 12)
    chain = f'asetrate={int(round(SR * shift))},aresample={SR}'
    left = tempo / shift
    while left < 0.5:
        chain += ',atempo=0.5'
        left /= 0.5
    while left > 2.0:
        chain += ',atempo=2.0'
        left /= 2.0
    chain += f',atempo={left:.5f}'
    p = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', chain, '-f', 'f32le', '-'],
                       input=samples.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).copy()


def rms(x):
    return float(np.sqrt(np.mean(np.square(x, dtype=np.float64)) + 1e-12))


def add_bed(voice, beds, rng, snr_db):
    """A stretch of real accompaniment residue under everything."""
    bed = beds[rng.randrange(len(beds))]
    reps = int(np.ceil((len(voice) + 1) / max(1, len(bed))))
    bed = np.tile(bed, reps)
    at = rng.randrange(max(1, len(bed) - len(voice)))
    bed = bed[at:at + len(voice)]
    return voice + bed * (rms(voice) / max(1e-6, rms(bed))) * 10 ** (-snr_db / 20)


PATTERN = [0, 0, 1, 1, 0, 2, 3, 1, 2, 3, 1, 4, 5, 5, 1, 0, 4, 5, 1]


def make(name, lines, beds, rng):
    """lines: 6 consecutive usable paath lines. Line 1 is the refrain (rahao), line 0 may also come back."""
    tempo = rng.uniform(0.5, 0.85)
    pitch = rng.uniform(-3, 3)
    pieces, truth, at, order = [np.zeros(int(2 * SR), np.float32)], [], 2.0, []
    for n, li in enumerate(PATTERN[:rng.randrange(12, len(PATTERN) + 1)]):
        _, words, times, cut = lines[li]
        first = 0
        if n and PATTERN[n - 1] == li and len(words) >= 4 and rng.random() < 0.35:
            first = len(words) // 2  # the second half again
        offset = max(0.0, times[first][0] - 0.08) if first else 0.0
        local = tempo * rng.uniform(0.9, 1.1)
        sung = stretch(cut[int(offset * SR):], local, pitch)
        fade = min(160, len(sung) // 2)
        sung[:fade] *= np.linspace(0, 1, fade)
        sung[-fade:] *= np.linspace(1, 0, fade)
        scale = len(sung) / max(1, len(cut) - int(offset * SR))
        for wi in range(first, len(words)):
            truth.append([li, wi, round(at + (times[wi][0] - offset) * scale, 3), len(order)])
        order.append(li)
        pieces.append(sung)
        at += len(sung) / SR
        gap = rng.uniform(5, 18) if rng.random() < 0.18 else rng.uniform(0.2, 1.4)
        pieces.append(np.zeros(int(gap * SR), np.float32))
        at += int(gap * SR) / SR
    voice = np.concatenate(pieces)
    snr = rng.uniform(5, 15)
    mix = add_bed(voice, beds, rng, snr)
    mix = np.clip(mix / max(1.0, float(np.abs(mix).max())), -1, 1)
    folder = v.EXP / 'synth'
    folder.mkdir(parents=True, exist_ok=True)
    with wave.open(str(folder / f'{name}.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype('<i2').tobytes())
    (folder / f'{name}.json').write_text(json.dumps(dict(
        name=name, lines=[l[1] for l in lines], refrain=[i < 2 for i in range(len(lines))], order=order, truth=truth,
        tempo=round(tempo, 3), pitch=round(pitch, 2), snr_db=round(snr, 1), duration=round(len(mix) / SR, 2)), ensure_ascii=False), encoding='utf-8')
    return len(mix) / SR


def main():
    v.below_normal()
    tracks = v.tracks()
    sets = dict(dev=(DEV, tracks['dev'], 2, 11), held=(HELD, tracks['held'], 2, 22))
    for kind, (sources, bed_ids, per_track, seed) in sets.items():
        beds = [engine.decode(v.STEMS / f'{i}.rest.wav') for i in bed_ids if (v.STEMS / f'{i}.rest.wav').exists()]
        if not beds:
            print(kind, 'no accompaniment stems yet')
            continue
        rng = random.Random(seed)
        for track in sources:
            pcm = engine.decode(source_audio(track))
            usable = paath_lines(track, pcm)
            runs = [usable[i:i + 6] for i in range(0, len(usable) - 5) if usable[i + 5][0] - usable[i][0] <= 9]
            if not runs:
                print(track, 'has no six usable lines in a row')
                continue
            for k in range(per_track):
                name = f'{kind}-{track}-{k}'
                seconds = make(name, runs[rng.randrange(len(runs))], beds, rng)
                print(name, f'{seconds:.0f} s', flush=True)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    main()
