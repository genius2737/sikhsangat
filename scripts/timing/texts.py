"""The app's own text: banis from BaniDB (api.banidb.com/v2), cached under TIMING_HOME/text, and the SGGS line index
built by scripts/kirtan-sync. Gurbani is never altered. Run once: python texts.py"""
import json
import subprocess
import sys
import time
import urllib.request
import os

from common import KWORK, SCRIPTS, TEXT, read_json, write_json, words_of

API = 'https://api.banidb.com/v2'
LENGTHS = {'s': 'existsSGPC', 'm': 'existsMedium', 't': 'existsTaksal', 'xt': 'existsBuddhaDal'}


def get(url, tries=4):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'timing-tool/1.0', 'Accept': 'application/json'})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception:
            if k == tries - 1:
                raise
            time.sleep(3 * (k + 1))


def fetch_bani(bani_id):
    out = {'id': bani_id, 'variants': {}}
    seen = []
    for length, flag in LENGTHS.items():
        j = get(f'{API}/banis/{bani_id}?length={length}')
        out.setdefault('name', j.get('baniInfo', {}).get('unicode') or j.get('baniInfo', {}).get('gurmukhiUni'))
        out.setdefault('english', j.get('baniInfo', {}).get('english') or j.get('baniInfo', {}).get('transliteration'))
        lines = []
        for item in j.get('verses', []):
            if item.get(flag) == 0:
                continue
            v = item.get('verse', {})
            gur = v.get('verse', {}).get('unicode')
            if gur:
                lines.append(dict(id=v.get('verseId'), shabad=v.get('shabadId'), ang=v.get('pageNo'), line=v.get('lineNo'), gur=gur))
        ids = [x['id'] for x in lines]
        if lines and ids not in seen:
            seen.append(ids)
            out['variants'][length] = lines
        time.sleep(0.3)
    return out


def bani(bani_id):
    path = TEXT / f'bani-{bani_id}.json'
    data = read_json(path)
    if data is None:
        data = fetch_bani(bani_id)
        if not data['variants']:
            raise RuntimeError(f'BaniDB returned no text for bani {bani_id}')
        write_json(path, data)
    return data


def ang(number):
    """One Ang of Sri Guru Granth Sahib Ji, line by line, kept under TIMING_HOME/text."""
    path = TEXT / f'ang-{number}.json'
    lines = read_json(path)
    if lines is None:
        lines = []
        for item in get(f'{API}/angs/{number}/G').get('page', []):
            gur = item.get('verse', {}).get('unicode')
            if gur:
                lines.append(dict(id=item.get('verseId'), shabad=item.get('shabadId'), ang=number, line=item.get('lineNo'), gur=gur))
        if not lines:
            raise RuntimeError(f'BaniDB returned no text for Ang {number}')
        write_json(path, lines)
        time.sleep(0.3)
    return lines


def ang_range(first, last):
    return [x for number in range(first, last + 1) for x in ang(number)]


_sggs = None


def sggs_by_shabad():
    global _sggs
    if _sggs is None:
        raw = read_json(KWORK / 'kirtan' / 'sggs-lines.json')
        if raw is None:
            raise RuntimeError('No SGGS index: run python texts.py')
        _sggs = {}
        for lid, shabad, ang, line, gur in raw['lines']:
            _sggs.setdefault(shabad, []).append(dict(id=lid, shabad=shabad, ang=ang, line=line, gur=gur))
    return _sggs


def as_aligner_lines(lines):
    return [dict(words=words_of(x['gur']), shabad=x.get('shabad', 0)) for x in lines]


if __name__ == '__main__':
    if sys.argv[1:] == ['angs']:  # every Ang once, so a long run does not depend on the network
        for n in range(1, 1431):
            ang(n)
            if n % 100 == 0 or n == 1430:
                print('Ang', n, flush=True)
        sys.exit(0)
    from classify import BANI_IDS
    for i in sorted(BANI_IDS):
        d = bani(i)
        print('bani', i, d.get('english'), {k: len(v) for k, v in d['variants'].items()}, flush=True)
    env = dict(os.environ, KIRTAN_WORK=str(KWORK))
    index = KWORK / 'kirtan' / 'sggs-lines.json'
    if not index.exists():
        r = subprocess.run(['node', str(SCRIPTS.parent / 'kirtan-sync' / 'kirtan-sync.cjs'), 'index'], env=env)
        sys.exit(r.returncode)
