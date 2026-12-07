"""Which audio finds the shabad better? The first kirtan run searched with the separated voice and could not identify
34 of 38 recordings. This runs the same search (identify.cjs, unchanged) on
  - a seeded sample of those 34, on the original recording, and
  - the held-out tracks, on both, where the old batch's shabad is a (model-made, not heard) reference.
usage: python ident.py [minutes]  (mms aligner only; results in V2/ident.json; no recording is started after the
given minutes, 75 unless said, and running it again goes on)"""
import json
import os
import random
import sys
import time

import v2common as v
import engine
import exp
import track as t1
from common import AUDIO, BACKUP, KWORK, STATUS, read_json

RESULT = v.V2 / 'ident.json'


def sample(n=10):
    failed = sorted(f.stem for f in STATUS.glob('*.json')
                    if (s := read_json(f)).get('separated') and 'could not be identified' in s.get('reason', ''))
    random.Random(20261204).shuffle(failed)
    return failed[:n], len(failed)


def identify(tid, kind, net):
    track = t1.library_track(tid)
    out = v.EXP / 'emis' / f'{tid}-{kind}-mms.npy'
    if out.exists():
        em = exp.emissions(tid, kind, 'mms')
    else:
        em = net().emissions(exp.audio(tid, kind))
        out.parent.mkdir(parents=True, exist_ok=True)
        import numpy as np
        np.save(out, em.astype(np.float16))
    work = v.V2 / 'ident' / f'{tid}-{kind}'
    work.mkdir(parents=True, exist_ok=True)
    return t1.pick_shabad(track, em, work)


def main():
    v.below_normal()
    made = []

    def net():
        if not made:
            made.append(engine.Model('mms', 2))
        return made[0]

    # pick_shabad writes its working files under KWORK: keep them off the live folder.
    t1.KWORK = v.V2 / 'kwork'
    (t1.KWORK / 'kirtan').mkdir(parents=True, exist_ok=True)
    index = t1.KWORK / 'kirtan' / 'sggs-lines.json'
    if not index.exists():
        index.write_bytes((KWORK / 'kirtan' / 'sggs-lines.json').read_bytes())
    results = read_json(RESULT, {}) or {}
    failed, total = sample()
    jobs = [(i, 'mix', 'failed-before') for i in failed]
    jobs += [(i, k, 'held') for i in v.tracks()['held'] for k in ('mix', 'voc') if k == 'mix' or (v.STEMS / f'{i}.vocals.wav').exists()]
    deadline = time.time() + 60 * float(sys.argv[1] if len(sys.argv) > 1 else 75)
    for tid, kind, group in jobs:
        key = f'{tid}|{kind}'
        if key in results:
            continue
        if time.time() > deadline:
            print('time is up;', len(results), 'of', len(jobs), 'done')
            break
        found = identify(tid, kind, net)
        row = dict(group=group, grade=found['grade'], shabads=found['shabads'], found_by=found['foundBy'], of_failed=total)
        if group == 'held':
            old = read_json(BACKUP / 'wordsync-original' / f'{tid}.json')
            row['old_shabads'] = list(dict.fromkeys(l['shabad'] for l in old['lines']))
        results[key] = row
        RESULT.write_text(json.dumps(results, indent=1), encoding='utf-8')
        print(key, group, row['grade'], row['shabads'], row.get('old_shabads', ''), flush=True)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    main()
