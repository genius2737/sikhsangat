"""The owner's listening test: 10 finished grade A kirtans on one page that opens from the disk in Chrome (file://).

usage: python listening_test.py [--home <timing-kirtan-remaining>] [--new] [--count 10]
Writes <home>\\listening-test\\listen.html and tests.json, nothing else; safe while the timing runs and as often as wanted.
The same ten come back until their answers were used (deploy-a.cjs writes answers.json). --new: ten others.
Results heard from the voice alone (round 2) are another way of listening to the sound, so they get a test of their own
after the first one had a yes. The Gurbani lines on the page are those of lines.json, letter for letter.
"""
import argparse
import base64
import hashlib
import json
import os
import re
import sys
from pathlib import Path

ID = re.compile('[0-9a-f]{12}|[0-9a-f]{16}')


def read(path, default=None):
    try:
        return json.loads(Path(path).read_text(encoding='utf-8-sig'))
    except (OSError, ValueError):
        return default


def write(path, text):
    half = Path(str(path) + '.new')
    half.write_text(text, encoding='utf-8', newline='\n')
    os.replace(half, path)


def recordings(root):
    """id -> what the page needs of every kirtan of the app that is not deleted."""
    live = root / 'overnight' / 'live-data'
    gone = read(live / 'kirtan-removed.json', {}) or {}
    off = {str(r.get('id')) for r in gone.get('removed') or [] if isinstance(r, dict)} | {str(x) for x in gone.get('gone') or []}
    out = {}
    for t in (read(live / 'library.json', {}) or {}).get('tracks') or []:
        if t.get('heading') == 'Kirtan and Shabads' and t.get('approved') is not False and f"library:{t.get('id')}" not in off:
            out[str(t['id'])] = dict(title=str(t.get('title') or ''), ragi=str(t.get('artist') or ''), own=False, file=root / 'audio-library' / 'files' / f"{t['id']}.mp3")
    mine = read(live / 'kirtan-local.json', {}) or {}
    for x in mine.get('items') or []:
        if f"local:{x.get('id')}" in off or x.get('swap') in off or any(r in off for r in x.get('replaces') or []):
            continue
        out[str(x.get('id'))] = dict(title=str(x.get('title') or ''), ragi=str(x.get('ragi') or ''), own=True, file=Path(str(mine.get('root') or 'L:/')) / str(x.get('file')))
    return out


def timed(folder):
    """The lines and times of a grade A result, or None."""
    k = read(folder / 'lines.json')
    if not isinstance(k, dict) or k.get('grade') != 'A' or k.get('deployable') != 'yes' or k.get('id') != folder.name:
        return None
    lines = {str(x['id']): x['gur'] for x in k.get('lines') or [] if isinstance(x.get('gur'), str)}
    seq = [[str(o['line_id']), o['start'], o['end']] for o in k.get('sequence') or [] if str(o.get('line_id')) in lines]
    return dict(lines=lines, seq=seq, secs=k.get('duration') or seq[-1][2] + 5) if seq else None


def finished(home, known):
    """(first, voice): ids of the grade A kirtans whose sound is there, by the way they were timed."""
    out = ([], [])
    for p in sorted(home.glob('*/lines.json')):
        i = p.parent.name
        if ID.fullmatch(i) and i in known and known[i]['file'].is_file() and timed(p.parent):
            out[(home / '_first' / i).exists()].append(i)
    return out


def choose(ids, known, count, leave=(), keep=()):
    """Spread: one of each ragi before a second one, our own recordings up to half, the same choice every time."""
    picks = [i for i in keep if i in ids][:count]
    rest = sorted((i for i in ids if i not in leave and i not in picks), key=lambda i: hashlib.sha1(('v1' + i).encode()).hexdigest())
    while rest and len(picks) < count:
        used, want_own = [known[i]['ragi'] for i in picks], len(picks) % 2 == 1
        rest.sort(key=lambda i: (used.count(known[i]['ragi']), known[i]['own'] != want_own))
        picks.append(rest.pop(0))
    return picks


def main(argv=None):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    ap = argparse.ArgumentParser()
    ap.add_argument('--home', default=r'L:\Gurbani App Data\timing-kirtan-remaining')
    ap.add_argument('--new', action='store_true')
    ap.add_argument('--count', type=int, default=10)
    a = ap.parse_args(argv)
    home = Path(os.path.abspath(a.home))
    place = home / 'listening-test'
    known = recordings(home.parent)
    groups = dict(zip(('first', 'voice'), finished(home, known)))
    tests, answers = read(place / 'tests.json', []) or [], read(place / 'answers.json', {}) or {}
    yes = {t['group'] for t in tests if (answers.get(t['test']) or {}).get('ok')}
    last = tests[-1] if tests else None
    again = last if last and last['test'] not in answers and not a.new else None
    group = again['group'] if again else ('first' if 'first' not in yes else 'voice')
    if not again and 'first' in yes and ('voice' in yes or len(groups['voice']) < a.count) and not a.new:
        print('Nothing new to listen to: your yes is there already.' if 'voice' in yes else f"Your yes for the first round is there. Round 2 has {len(groups['voice'])} grade A kirtans so far; its own test comes when there are {a.count}.")
        return 3
    heard = {i for t in tests if t is not again for i in t['picks']}
    picks = choose(groups[group], known, a.count, heard, again['picks'] if again else ())
    if not picks:
        print('There is no finished grade A kirtan to listen to yet.')
        return 3
    if again:
        again['picks'] = picks
        test = again
    else:
        test = dict(test=f'K{len(tests) + 1}', group=group, picks=picks)
        tests.append(test)
    data = dict(test=test['test'], picks=[dict(id=i, title=known[i]['title'], ragi=known[i]['ragi'], own=known[i]['own'], audio=Path(os.path.abspath(known[i]['file'])).as_uri(), **timed(home / i)) for i in picks])
    text = json.dumps(data, ensure_ascii=False).replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
    page = (Path(__file__).resolve().parent / 'listen.html').read_text(encoding='utf-8').replace('/*DATA*/', text)
    font = Path(__file__).resolve().parents[2] / 'assets' / 'fonts' / 'TiroGurmukhi_400Regular.ttf'  # the app's own letters; Windows' where it is missing
    page = page.replace('/*FONT*/', f"@font-face{{font-family:Tiro;src:url(data:font/ttf;base64,{base64.b64encode(font.read_bytes()).decode()})}}" if font.is_file() else '')
    place.mkdir(exist_ok=True)
    write(place / 'listen.html', page)
    write(place / 'tests.json', json.dumps(tests, indent=1))
    print(f"The listening page is ready with {len(picks)} kirtans ({sum(known[i]['own'] for i in picks)} of them your own recordings, {len({known[i]['ragi'] for i in picks})} different ragis).")
    print(f"Finished with grade A so far: {len(groups['first']) + len(groups['voice'])}.")
    return 0


if __name__ == '__main__':
    sys.exit(main())
