r"""Lines a ragi sings that the line timing file leaves out, as exact BaniDB text: every other line of the timed
shabads, and lines found by their first letters (samples/queries/<id>.txt, one search a line, e.g. an opening line
from another shabad). Writes samples/extra/<id>.json for sing_phrases.py --extra.

usage:  python sing_banidb.py --timing <timing.json> --id <track id> --out <extra.json> [--queries <folder>]
"""
import argparse
import json
import os
import re
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
API = 'https://api.banidb.com/v2'


def get(url, tries=5):
    import time
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'sangat-saathi-ci'})
            with urllib.request.urlopen(req, timeout=120) as r:
                return json.loads(r.read())
        except OSError as e:  # a dropped connection or route: tried again, more slowly each time
            if k == tries - 1:
                raise
            print(f'{url}: {e}; trying again', flush=True)
            time.sleep(10 * (k + 1))


def heading(gur):
    return any(x in gur for x in ('ੴ', 'ਮਹਲਾ', 'ਰਾਗੁ', 'ਘਰੁ'))


def first_letters(line):
    out = []
    for w in line.split():
        w = re.sub(r'[॥।0-9੦-੯]', '', w)
        if w:
            out.append(w[0])
    return ''.join(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--timing', required=True); ap.add_argument('--id', required=True); ap.add_argument('--out', required=True)
    ap.add_argument('--queries', default=os.path.join(HERE, 'samples', 'queries'))
    a = ap.parse_args()
    timing = json.load(open(a.timing, encoding='utf-8'))
    have = {l['id'] for l in timing.get('lines', [])}
    shabads = sorted({l.get('shabad') for l in timing.get('lines', []) if l.get('shabad')})
    extra = []
    for sid in shabads:
        data = get(f'{API}/shabads/{sid}')
        first = True
        for v in data.get('verses', []):
            vid, gur = v.get('verseId'), (v.get('verse') or {}).get('unicode', '')
            if not (vid and gur) or heading(gur):
                continue
            # The shabad's first line and its rahao are sung again and again; its other lines only where the timings say.
            why = 'first' if first else 'rahao' if 'ਰਹਾਉ' in gur else f'shabad {sid}'
            first = False
            if vid not in have:
                extra.append({'id': vid, 'gur': gur.strip(), 'why': why}); have.add(vid)
    qf = os.path.join(a.queries, f'{a.id}.txt')
    for q in (open(qf, encoding='utf-8').read().split() if os.path.exists(qf) else []):
        found = None
        for st in (1, 0):
            try:
                res = get(f'{API}/search/{urllib.parse.quote(q)}?searchtype={st}&source=G&results=20')
            except Exception as e:
                print(f'search {q} type {st}: {e}', flush=True); continue
            for v in res.get('verses', []):
                gur = (v.get('verse') or {}).get('unicode', '')
                if first_letters(gur) == q:
                    found = v; break
            if found:
                break
        if not found:
            print(f'QUERY {q}: nothing with exactly these first letters', flush=True); continue
        vid, gur = found.get('verseId'), found['verse']['unicode'].strip()
        print(f'QUERY {q}: verse {vid} shabad {found.get("shabadId")} ang {found.get("pageNo")}: {gur}', flush=True)
        # The line found, and the lines on either side of it (an opening is often a pair of lines).
        verses = [v for v in get(f'{API}/shabads/{found.get("shabadId")}').get('verses', []) if not heading((v.get('verse') or {}).get('unicode', ''))]
        at = next((i for i, v in enumerate(verses) if v.get('verseId') == vid), None)
        near = verses[max(0, at - 1):at + 2] if at is not None else [found]
        for v in near:
            g = (v.get('verse') or {}).get('unicode', '').strip()
            if v.get('verseId') and g and v['verseId'] not in have:
                extra.append({'id': v['verseId'], 'gur': g, 'why': f'search {q}'}); have.add(v['verseId'])
    with open(a.out, 'w', encoding='utf-8') as f:
        json.dump(extra, f, ensure_ascii=False, indent=1)
    for x in extra:
        print(f'EXTRA {a.id} {x["id"]} ({x["why"]}): {x["gur"]}', flush=True)


if __name__ == '__main__':
    main()
