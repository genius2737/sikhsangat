r"""CI only: word timings for sample kirtans from the live preview (the Sing words workflow).

usage:  python ci_words.py --api <preview address> --ids a,b,c --out <folder>
For each track: its line timings and its address from the preview's API, the recording, the ragi's voice (sing_stems.py),
then sing_words.py. Prints every file into the log after "WORDSFILE <id> " (base64), so it can be read from the log.
"""
import argparse
import base64
import json
import os
import subprocess
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'sangat-saathi-ci'})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--api', required=True)
    ap.add_argument('--ids', required=True)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    page = json.loads(get(a.api + '/api/kirtan-library?karaoke=1&tune=1&limit=50'))
    audio = {e.get('trackId'): e.get('audio') for e in page.get('items', [])}
    failed = 0
    for tid in [x for x in a.ids.split(',') if x]:
        work = os.path.join(a.out, tid)
        os.makedirs(work, exist_ok=True)
        timing = json.loads(get(f'{a.api}/api/library/track/{tid}/lines'))
        timing.setdefault('deployable', 'yes')  # the server serves only deployable timings
        tpath = os.path.join(work, 'timing.json')
        with open(tpath, 'w', encoding='utf-8') as f:
            json.dump(timing, f, ensure_ascii=False)
        url = audio.get(tid)
        if not url:
            print(f'{tid}: no address in the library page', flush=True); failed += 1; continue
        mp3 = os.path.join(work, 'recording.mp3')
        with open(mp3, 'wb') as f:
            f.write(get(url))
        vocals = os.path.join(work, 'vocals.wav')
        subprocess.run([sys.executable, os.path.join(HERE, 'sing_stems.py'), mp3, vocals, '--threads', '4'], check=True)
        out = os.path.join(a.out, f'{tid}.json')
        subprocess.run([sys.executable, os.path.join(HERE, 'sing_words.py'), '--vocals', vocals, '--timing', tpath, '--out', out], check=True)
        for p in (mp3, vocals):
            os.remove(p)
        data = open(out, 'rb').read()
        print(f'WORDSFILE {tid} ' + base64.b64encode(data).decode(), flush=True)
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
