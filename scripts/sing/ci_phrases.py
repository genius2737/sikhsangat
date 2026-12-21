r"""CI only: what the ragi sings, phrase by phrase, for sample kirtans from the live preview (the Sing phrases workflow).

usage:  python ci_phrases.py --api <preview address> --ids a,b,c --cache <folder> --out <folder>
The ragi's voice of each recording is kept in --cache (the workflow keeps that folder between runs), so a second run
only searches. Extra lines (the rest of the shabad, and lines found by first letters in samples/queries) come from sing_banidb.py.
Prints every file into the log after "WORDSFILE <id> " (base64).
"""
import argparse
import base64
import json
import os
import subprocess
import sys

import urllib.request


def get(url, tries=5):
    import time
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'sangat-saathi-ci'})
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except OSError as e:  # a dropped connection or route: tried again, more slowly each time
            if k == tries - 1:
                raise
            print(f'{url}: {e}; trying again', flush=True)
            time.sleep(10 * (k + 1))

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--api', required=True); ap.add_argument('--ids', required=True)
    ap.add_argument('--cache', required=True); ap.add_argument('--out', required=True)
    ap.add_argument('--voices-only', action='store_true')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); os.makedirs(a.cache, exist_ok=True)
    page = json.loads(get(a.api + '/api/kirtan-library?karaoke=1&tune=1&limit=50'))
    audio = {e.get('trackId'): e.get('audio') for e in page.get('items', [])}
    for tid in [x for x in a.ids.split(',') if x]:
        timing = json.loads(get(f'{a.api}/api/library/track/{tid}/lines'))
        timing.setdefault('deployable', 'yes')
        tpath = os.path.join(a.out, f'{tid}.timing.json')
        with open(tpath, 'w', encoding='utf-8') as f:
            json.dump(timing, f, ensure_ascii=False)
        vocals = os.path.join(a.cache, f'{tid}.vocals.wav')
        if not os.path.exists(vocals):
            mp3 = os.path.join(a.out, f'{tid}.mp3')
            with open(mp3, 'wb') as f:
                f.write(get(audio[tid]))
            subprocess.run([sys.executable, os.path.join(HERE, 'sing_stems.py'), mp3, vocals, '--threads', '4'], check=True)
            os.remove(mp3)
        if a.voices_only:
            continue
        out = os.path.join(a.out, f'{tid}.json')
        cmd = [sys.executable, os.path.join(HERE, 'sing_phrases.py'), '--vocals', vocals, '--timing', tpath, '--out', out]
        extra = os.path.join(a.out, f'{tid}.extra.json')
        subprocess.run([sys.executable, os.path.join(HERE, 'sing_banidb.py'), '--timing', tpath, '--id', tid, '--out', extra], check=True)
        cmd += ['--extra', extra]
        print(f'TRACK {tid}', flush=True)
        subprocess.run(cmd, check=True)
        print(f'WORDSFILE {tid} ' + base64.b64encode(open(out, 'rb').read()).decode(), flush=True)


if __name__ == '__main__':
    main()
