"""results.csv and summary.txt from the manifest and the per-track checkpoints."""
import csv
import sys
from collections import Counter

from common import HOME, STATUS, read_json

COLS = ['order', 'id', 'category', 'title', 'artist', 'duration_s', 'status', 'tier', 'agree', 'median_abs_diff_s', 'line_agree', 'reason', 'finished']


def kirtan(rows, status_of):
    """The kirtan set as run-kirtan.ps1 does it: only results made with the vocals separated count."""
    mine = [r for r in rows if r['category'] == 'kirtan' and r['status'] != 'blocked']
    results, spent, audio, left = Counter(), 0.0, 0.0, 0.0
    for r in mine:
        s = status_of(r['id'])
        if not s or not s.get('separated'):
            left += float(r['duration_s'] or 0)
            continue
        results[s['tier'] if s['status'] == 'aligned' else s['status']] += 1
        if s.get('seconds') and s.get('duration'):
            spent += s['seconds']
            audio += s['duration']
    speed = spent / audio if audio else None
    done = sum(results.values())
    return dict(total=len(mine), done=done, left=len(mine) - done, results=dict(results), speed=speed,
                audio_hours_left=left / 3600, hours_left=left * speed / 3600 if speed else None)


def kirtan_line(k):
    results = ', '.join(f'{a} {b}' for a, b in sorted(k['results'].items())) or 'none yet'
    text = f"kirtan with vocals separated: {k['done']} of {k['total']} done ({results}); {k['audio_hours_left']:.0f} h of audio left"
    if k['speed']:
        text += f"; {k['speed']:.2f} s of work per s of audio, about {k['hours_left']:.0f} h ({k['hours_left'] / 24:.0f} days) left"
    return text


def read_manifest():
    with open(HOME / 'manifest.csv', encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def status_of(track_id):
    return read_json(STATUS / f'{track_id}.json')


def build():
    rows = read_manifest()
    of_kirtan = kirtan_line(kirtan(rows, status_of))
    seconds_spent = audio_done = 0.0
    for r in rows:
        s = read_json(STATUS / f"{r['id']}.json")
        if s:
            r.update(status=s['status'], tier=s.get('tier', ''), reason=s.get('reason', ''), finished=s.get('finished', ''))
            for k in ('agree', 'median_abs_diff_s', 'line_agree'):
                r[k] = s.get(k, '')
            if s.get('seconds') and s.get('duration'):
                seconds_spent += s['seconds']
                audio_done += s['duration']
    with open(HOME / 'results.csv', 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, COLS, extrasaction='ignore')
        w.writeheader()
        w.writerows(rows)
    status = Counter(r['status'] for r in rows)
    tiers = Counter(r['tier'] for r in rows if r['status'] == 'aligned')
    left = sum(float(r['duration_s'] or 0) for r in rows if r['status'] == 'not-started')
    speed = seconds_spent / audio_done if audio_done else None
    lines = [f'tracks {len(rows)}',
             'status: ' + ', '.join(f'{k} {v}' for k, v in sorted(status.items())),
             'aligned by tier: ' + (', '.join(f'{k} {v}' for k, v in sorted(tiers.items())) or 'none yet'),
             f'audio still to process: {left / 3600:.0f} h']
    if speed:
        lines.append(f'measured speed: {speed:.2f} s of work per s of audio; about {left * speed / 3600:.0f} h left')
    lines.append(of_kirtan)
    lines.append('by category:')
    for cat in sorted({r['category'] for r in rows}):
        c = Counter(r['tier'] if r['status'] == 'aligned' else r['status'] for r in rows if r['category'] == cat)
        lines.append(f'  {cat}: ' + ', '.join(f'{k} {v}' for k, v in sorted(c.items())))
    lines.append('Nothing here was checked by ear; "verified-word" means the automatic checks passed.')
    text = '\n'.join(lines) + '\n'
    (HOME / 'summary.txt').write_text(text, encoding='utf-8')
    return text


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    if sys.argv[1:] == ['--kirtan']:  # read only: nothing is written
        print(kirtan_line(kirtan(read_manifest(), status_of)))
    else:
        print(build(), end='')
