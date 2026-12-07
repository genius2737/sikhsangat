"""Phase 1: every recording with its hash, duration, text, current timing and status.
Writes TIMING_HOME/manifest.csv, manifest-summary.json and state/duplicates.json. Reads audio only."""
import csv
import json
import os
import subprocess
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

import engine
import sehaj
from classify import GROUP_RANK, classify
from common import AUDIO, DATA, HOME, REMOVED, STATUS, read_json, write_json

COLS = ['order', 'id', 'category', 'group', 'heading', 'title', 'artist', 'album', 'duration_s', 'sha256', 'duplicate_of',
        'text_available', 'text', 'current_timing', 'status', 'tier', 'reason']


def probe(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)], capture_output=True, text=True)
    try:
        return round(float(r.stdout.strip()), 2)
    except ValueError:
        return None


def file_facts(cache, tid, path=None):  # the cache is saved as it grows, so a stopped run goes on
    path = path or AUDIO / f'{tid}.mp3'
    if not path.exists():
        return None
    st = path.stat()
    key = f'{st.st_size}:{int(st.st_mtime)}'
    hit = cache.get(tid)
    if hit and hit['key'] == key:
        return hit
    return dict(key=key, sha256=engine.sha256(path), duration=probe(path))


def current_timing(tid):
    data = read_json(DATA / 'wordsync' / f'{tid}.json')
    if data is None:
        return 'none'
    kind = 'kirtan line' if data.get('kind') == 'kirtan' else 'paath word'
    return f"{kind} ({data['tier']})" if data.get('tier') else f'{kind} (old, unverified)'


def build():
    lib = read_json(DATA / 'library.json')
    tracks = [t for t in lib['tracks'] if t.get('approved') and t['id'] not in REMOVED]
    cache = read_json(HOME / 'state' / 'file-facts.json', {})
    facts = {}
    with ThreadPoolExecutor(3) as pool:
        for n, (t, f) in enumerate(zip(tracks, pool.map(lambda t: file_facts(cache, t['id']), tracks)), 1):
            facts[t['id']] = f
            if f:
                cache[t['id']] = f
            if n % 100 == 0:
                write_json(HOME / 'state' / 'file-facts.json', cache)
                print(f'{n} of {len(tracks)} files read', file=sys.stderr, flush=True)

    rows = []
    for t in tracks:
        info = classify(t)
        f = facts[t['id']]
        target = info['target']
        text = '' if not target else (f"BaniDB bani {'/'.join(map(str, target['ids']))}" if target['type'] == 'bani' else 'BaniDB SGGS shabad (identified from the audio)')
        status, tier, reason = 'not-started', '', ''
        if not f:
            status, reason = 'blocked', 'no audio file on this PC'
        elif not target:
            status, reason = 'blocked', info['reason']
        done = read_json(STATUS / f"{t['id']}.json")
        if done:
            status, tier, reason = done['status'], done.get('tier', ''), done.get('reason', '')
        rows.append(dict(id=t['id'], category=info['category'], group=info['group'], heading=t['heading'], title=t['title'],
                         artist=t['artist'], album=t.get('album', ''), duration_s=f['duration'] if f else '',
                         sha256=f['sha256'] if f else '', duplicate_of='', text_available='yes' if target else 'no', text=text,
                         current_timing=current_timing(t['id']), status=status, tier=tier, reason=reason))
    # Giani Mehnga Singh's Sehaj Paath: not in the Library; the owner's files, with the text by Ang (sehaj.py).
    for t in sehaj.tracks():
        info = classify(t)
        f = file_facts(cache, t['id'], sehaj.source_path(t))
        if f:
            cache[t['id']] = f
        status, tier, reason = ('not-started', '', '') if f else ('blocked', '', 'no audio file on this PC')
        done = read_json(STATUS / f"{t['id']}.json")
        if done:
            status, tier, reason = done['status'], done.get('tier', ''), done.get('reason', '')
        rows.append(dict(id=t['id'], category=info['category'], group=info['group'], heading=t['heading'], title=t['title'],
                         artist=t['artist'], album=t['album'], duration_s=f['duration'] if f else '', sha256=f['sha256'] if f else '',
                         duplicate_of='', text_available='yes', text=f"SGGS Ang {t['angs'][0]}-{t['angs'][1]}",
                         current_timing=current_timing(t['id']), status=status, tier=tier, reason=reason))
    write_json(HOME / 'state' / 'file-facts.json', {k: v for k, v in cache.items() if v})

    # Nitnem banis, Guru Granth Sahib, Dasam Granth, kirtan, then the rest; shorter first inside a group.
    rows.sort(key=lambda r: (GROUP_RANK[r['group']], str(r['category']), float(r['duration_s'] or 0), r['id']))
    first, dups = {}, {}
    for i, r in enumerate(rows):
        r['order'] = i + 1
        if r['sha256']:
            if r['sha256'] in first:
                r['duplicate_of'] = dups[r['id']] = first[r['sha256']]
            else:
                first[r['sha256']] = r['id']
    write_json(HOME / 'state' / 'duplicates.json', dups)
    # Written beside, then renamed over: another run may be reading it.
    with open(HOME / 'manifest.csv.tmp', 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, COLS, extrasaction='ignore')
        w.writeheader()
        w.writerows(rows)
    os.replace(HOME / 'manifest.csv.tmp', HOME / 'manifest.csv')
    hours = lambda rs: round(sum(float(r['duration_s'] or 0) for r in rs) / 3600, 1)
    todo = [r for r in rows if r['status'] == 'not-started']
    summary = dict(tracks=len(rows), with_audio=sum(1 for r in rows if r['sha256']), hours_with_audio=hours([r for r in rows if r['sha256']]),
                   to_process=len(todo), hours_to_process=hours(todo), duplicates=len(dups), by_category=dict(Counter(r['category'] for r in rows)),
                   by_status=dict(Counter(r['status'] for r in rows)), by_current_timing=dict(Counter(r['current_timing'] for r in rows)),
                   blocked_reasons=dict(Counter(r['reason'] for r in rows if r['status'] == 'blocked')))
    write_json(HOME / 'manifest-summary.json', summary, indent=1)
    return summary


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    print(json.dumps(build(), indent=1, ensure_ascii=False))
