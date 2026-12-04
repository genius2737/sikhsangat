"""The pilot of the chunking fix on recited banis: tracks that failed before (and some that passed, to see that none
gets worse), chosen by a fixed seed before running. Same pipeline, same checks, same tolerances. It works in its own
timing home on L:, so no live state and nothing in the app's data is written.

usage: python pilot.py pick | run | report"""
import json
import os
import random
import shutil
import subprocess
import sys

import v2common as v

LIVE = v.Path(os.environ.get('TIMING_HOME', r'I:\Gurbani App Data\timing'))
PILOT = v.V2 / 'pilot-home'
IDS = v.HERE / 'pilot-paath.json'
SEEN = {'b55d12584f95', 'bed61b2d2530', '9f9506219095', '58735f05385f'}  # inspected while finding the defect


def pick():
    rows = {}
    import csv
    for r in csv.DictReader(open(LIVE / 'manifest.csv', encoding='utf-8-sig')):
        rows[r['id']] = r
    failed, passed = [], []
    for f in sorted((LIVE / 'state' / 'status').glob('*.json')):
        s = json.loads(f.read_text(encoding='utf-8'))
        r = rows.get(s['id'])
        if not r or s['id'] in SEEN or s.get('shared_with') or r['category'] not in ('Nitnem bani', 'Guru Granth Sahib bani', 'Dasam Granth bani'):
            continue
        if float(r['duration_s']) > 900:
            continue
        (failed if s['status'] in ('needs-review', 'unverified') else passed if s['status'] == 'aligned' else []).append(s['id'])
    rng = random.Random(20261204)
    rng.shuffle(failed)
    rng.shuffle(passed)
    IDS.write_text(json.dumps(dict(seed=20261204, failed_before=failed[:10], passed_before=passed[:4]), indent=1), encoding='utf-8')
    print(IDS.read_text(), f'from {len(failed)} failed and {len(passed)} passed tracks of 15 minutes or less')


def home():
    (PILOT / 'state' / 'status').mkdir(parents=True, exist_ok=True)
    if not (PILOT / 'models').exists():
        subprocess.run(['cmd', '/c', 'mklink', '/J', str(PILOT / 'models'), str(LIVE / 'models')], check=True)
    (PILOT / 'text').mkdir(exist_ok=True)
    for f in (LIVE / 'text').glob('bani-*.json'):
        shutil.copy2(f, PILOT / 'text' / f.name)


def run():
    home()
    d = json.loads(IDS.read_text(encoding='utf-8'))
    for tid in d['failed_before'] + d['passed_before']:
        if (PILOT / 'state' / 'status' / f'{tid}.json').exists():
            continue
        code = ("import sys,v2common as v;v.below_normal();import track,argparse;"
                "track.process(argparse.Namespace(id=sys.argv[1],threads=2,review=False,deploy=False,keep_emissions=True,fail=False,separate=False))")
        r = subprocess.run([sys.executable, '-c', code, tid], cwd=str(v.HERE), env=dict(os.environ, TIMING_HOME=str(PILOT), TIMING_CONTEXT_S='5', PYTHONDONTWRITEBYTECODE='1'))
        if r.returncode:
            print(tid, 'did not finish', flush=True)


def report():
    d = json.loads(IDS.read_text(encoding='utf-8'))
    for group in ('failed_before', 'passed_before'):
        words = agree = wide = aligned = n = 0
        for tid in d[group]:
            new = PILOT / 'state' / 'status' / f'{tid}.json'
            if not new.exists():
                continue
            a = json.loads(new.read_text(encoding='utf-8'))
            b = json.loads((LIVE / 'state' / 'status' / f'{tid}.json').read_text(encoding='utf-8'))
            m = json.loads((PILOT / 'work' / tid / 'report.json').read_text(encoding='utf-8'))['metrics']
            n += 1
            aligned += a['status'] == 'aligned'
            words += m['words']
            agree += m.get('agree', 0) * m['words']
            wide += m.get('agree_wide', 0) * m['words']
            print(f"{tid}: {b['status']}/{b.get('tier')} -> {a['status']}/{a.get('tier')}  {a.get('reason', '')[:90]}")
        if n:
            print(f'GATE paath {group}: {n} tracks, {aligned} aligned, {agree / words:.1%} within 150 ms (needs 90%), {wide / words:.1%} within 500 ms -> '
                  f"{'PASS' if agree / words >= 0.9 and aligned * 2 >= n else 'FAIL'}")


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    dict(pick=pick, run=run, report=report)[sys.argv[1]]()
