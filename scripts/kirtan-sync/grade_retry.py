"""Can grade B kirtan line timings become A with settings already in the repo? A trial on a seeded sample of B tracks.

usage (timing venv): python grade_retry.py --out <results dir> --tmp <temp dir> [--count 10] [--seed 60]
Three arms, each graded by the unchanged kirtan-sync.cjs:
  ctx1    the recording as it is, 1 s of context between model pieces (the default)
  ctx5    5 s of context (TIMING_CONTEXT_S=5 of scripts/timing/engine.py)
  vocals  the voice alone (scripts/timing/separate.py), default context
Results go to <out>/<arm>/<id>/ only: nothing in the app's data is written. Audio is streamed from the library's own
link into <tmp> and deleted at the end. One heavy step at a time, and only when enough memory is free. Resumable.
"""
import argparse
import ctypes
import json
import os
import random
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'timing'))
import engine  # noqa: E402
import stems  # noqa: E402
from common import DATA, KWORK, read_json, write_json  # noqa: E402

ARMS = {'ctx1': (1, False), 'ctx5': (5, False), 'vocals': (1, True)}
NODE = "require(process.argv[1]).analyse(process.argv[2], JSON.parse(process.argv[3])).then((r) => console.log(JSON.stringify(r)))"


def free_commit_mb():
    class Status(ctypes.Structure):
        _fields_ = [('length', ctypes.c_ulong), ('load', ctypes.c_ulong)] + [(n, ctypes.c_ulonglong) for n in
                    ('phys', 'free_phys', 'commit', 'free_commit', 'virtual', 'free_virtual', 'extended')]
    s = Status(length=ctypes.sizeof(Status))
    ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(s))
    return s.free_commit >> 20


def wait_for_memory(mb):
    waited = False
    while free_commit_mb() < mb:
        if not waited:
            print(f'  waiting for {mb} MB of free memory', flush=True)
            waited = True
        time.sleep(30)


def sample(count, seed):
    ids = []
    for f in sorted((DATA / 'wordsync').glob('*.json')):
        j = read_json(f)
        if j.get('kind') == 'kirtan' and j.get('grade') == 'B':
            ids.append(j['id'])
    return random.Random(seed).sample(ids, count)


def download(url, path):
    if path.exists():
        return
    part = path.with_suffix('.part')
    req = urllib.request.Request(url, headers={'User-Agent': 'kirtan-sync/1.0'})
    with urllib.request.urlopen(req, timeout=120) as r, open(part, 'wb') as f:
        shutil.copyfileobj(r, f)
    os.replace(part, path)


def emissions(tid, audio, vocals, threads):
    pcm = engine.decode(audio)
    if vocals:
        wait_for_memory(3500)
        pcm = stems.vocal_pcm(tid, audio, threads, len(pcm))
    wait_for_memory(2000)
    return engine.Model('mms', threads).emissions(pcm), len(pcm) / engine.SR


def run(arm, tid, track, args):
    done = args.out / arm / tid / 'result.json'
    if done.exists():
        return
    context, vocals = ARMS[arm]
    engine.CTX = context * engine.SR
    audio = args.tmp / f'{tid}.mp3'
    download(track['url'], audio)
    work = args.tmp / arm
    folder = work / 'kirtan' / tid
    folder.mkdir(parents=True, exist_ok=True)
    index = work / 'kirtan' / 'sggs-lines.json'
    if not index.exists():
        shutil.copyfile(KWORK / 'kirtan' / 'sggs-lines.json', index)
    started = time.time()
    lp, duration = emissions(tid, audio, vocals, args.threads)
    lp.tofile(folder / 'emis.f32')
    write_json(folder / 'emis.json', {'frames': len(lp), 'V': lp.shape[1], 'duration': duration})
    del lp
    meta = {'title': track.get('title'), 'artist': track.get('artist'), 'album': track.get('album')}
    wait_for_memory(1500)
    p = subprocess.run(['node', '-e', NODE, str(HERE / 'kirtan-sync.cjs'), tid, json.dumps(meta)],
                       env=dict(os.environ, KIRTAN_WORK=str(work)), capture_output=True, encoding='utf-8')
    if p.returncode:
        raise RuntimeError(p.stderr[-800:])
    result = json.loads(p.stdout.strip().splitlines()[-1])
    done.parent.mkdir(parents=True, exist_ok=True)
    for name in ('lines.json', 'report.txt'):
        if (folder / name).exists():
            shutil.copyfile(folder / name, done.parent / name)
    result['seconds'] = round(time.time() - started)
    write_json(done, result, indent=1)
    shutil.rmtree(folder)
    print(f"{arm} {tid} grade {result['grade']} ({result['seconds']} s)", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', type=Path, required=True)
    ap.add_argument('--tmp', type=Path, required=True)
    ap.add_argument('--count', type=int, default=10)
    ap.add_argument('--seed', type=int, default=60)
    ap.add_argument('--threads', type=int, default=2)
    args = ap.parse_args()
    args.tmp.mkdir(parents=True, exist_ok=True)
    os.environ['TIMING_STEMS'] = str(args.tmp / 'stems')
    ids = sample(args.count, args.seed)
    write_json(args.out / 'sample.json', ids)
    tracks = {t['id']: t for t in read_json(DATA / 'library.json')['tracks']}
    errors = 0
    for arm in ARMS:
        for tid in ids:
            try:
                run(arm, tid, tracks[tid], args)
            except Exception as e:  # noqa: BLE001 - one bad track must not stop the trial; it is reported
                errors += 1
                print(f'{arm} {tid} FAILED: {e}', flush=True)
    if not errors:
        for f in args.tmp.glob('*.mp3'):
            f.unlink()
    print(f'end, {errors} errors', flush=True)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    main()
