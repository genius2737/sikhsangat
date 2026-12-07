"""Fix the experiment's track split once, before any method is run. Held-out tracks are drawn with a fixed seed from
kirtan the OLD line-level batch identified with grade A or B (so their shabad is known without the new methods). That
makes them easier than average kirtan; docs/TIMING-V2.md says so."""
import csv
import json
import random

import v2common as v
from common import BACKUP, HOME

rows = {r['id']: r for r in csv.DictReader(open(HOME / 'manifest.csv', encoding='utf-8-sig'))}
DEV = ['e6692235b67c', '784d678a918b', '379beb71d663', 'ba4006f5583b']  # the pilot's kirtan with an identified shabad
old = {}
for f in sorted((BACKUP / 'wordsync-original').glob('*.json')):
    d = json.loads(f.read_text(encoding='utf-8-sig'))
    r = rows.get(d['id'])
    if d.get('kind') == 'kirtan' and d.get('deployable') == 'yes' and r and r['category'] == 'kirtan' and not r['duplicate_of'] \
            and d['id'] not in DEV and 240 <= float(r['duration_s']) <= 480:
        old[d['id']] = r['artist']
pool = sorted(old)
random.Random(20261204).shuffle(pool)
held, artists = [], set()
for i in pool:
    if old[i] not in artists:
        held.append(i)
        artists.add(old[i])
    if len(held) == 6:
        break
(v.HERE / 'experiment-tracks.json').write_text(json.dumps(dict(seed=20261204, dev=DEV, held=held), indent=1), encoding='utf-8')
for i in DEV + held:
    print('dev ' if i in DEV else 'held', i, rows[i]['duration_s'], rows[i]['artist'], '|', rows[i]['title'])
