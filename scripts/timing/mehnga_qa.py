"""Why Mehnga Singh recordings did not pass, and a short list to check by ear. Reads results only; publishes nothing.

  python mehnga_qa.py causes <out.csv> [--home DIR ...] [--edges DIR]
  python mehnga_qa.py listen <page.html> [--home DIR ...]

--home: TIMING_HOME-like folders with newer results of some tracks; the last one that has a track wins over the main one.
--edges: what the model heard in the first and last 30 s of each recording (docs/MEHNGA-QA.md).
"""
import argparse
import base64
import csv
import io
import random
import sys
import wave
from pathlib import Path

import correct
import engine
import sehaj
import texts
from common import HOME, SEHAJ_AUDIO, is_marker, read_json

CHUNK_S = engine.CHUNK / engine.SR
# Found by re-reading the samples at another rate in memory (docs/MEHNGA-QA.md); the file is not changed.
SPED_UP = {'mehnga-047': 'a 24 kHz recording saved as 44.1 kHz: it plays 1.84x too fast. Read at the right speed it lasts 2108.1 s, '
                         'as SikhNet lists (35:08). Complete, not cut short; it needs a correct copy'}
IDS = [f'mehnga-{i:03d}' for i in range(1, 144)]


def clock(seconds):
    s = int(seconds)
    return f'{s // 60}:{s % 60:02d}'


def at_chunk_end(after, before):
    """Is the gap between two heard words short (8 s at most) and in the last 4 s of a 20 s piece, or across its end?
    A 2 s gap anywhere would qualify about 30% of the time, so this points to a cause; the 5 s context run shows it."""
    return before - after <= 8 and (int(after // CHUNK_S) != int(before // CHUNK_S) or after % CHUNK_S >= CHUNK_S - 4)


def causes(metrics, length_ratio, missing, disputed, opening=None):
    """[(cause, evidence)], the most telling first. missing: [{words, after, before}], disputed: [{words, start, end, text}].
    opening: (line of the first timed word, line the first 30 s sound like), when the latter could be told."""
    out = []
    comp, cov = metrics['complete'], metrics['coverage']
    if length_ratio is not None and abs(length_ratio - 1) > 0.05:
        out.append(('short file' if length_ratio < 1 else 'long file', f'the file is {length_ratio:.0%} of the length SikhNet lists'))
    if metrics['back_agree'] < 0.9:
        out.append(('alignment lost', f"the two models place only {metrics['agree_wide']:.0%} of word starts within 500 ms of each other"))
    if opening and abs(opening[0] - opening[1]) > 2 and not out:
        out.append(('opening timed on the wrong line', f'the first timed words are on line {opening[0] + 1} of the text; the first 30 s '
                    f'sound like line {opening[1] + 1}'))
    if not comp['ok'] and not any(c in ('short file', 'alignment lost') for c, _ in out):
        total = sum(g['words'] for g in missing)
        edge = [g for g in missing if at_chunk_end(g['after'], g['before'])]
        n = sum(g['words'] for g in edge)
        name = 'words missing at a 20 s chunk end' if total and n * 2 > total else 'words missing elsewhere'
        places = ', '.join(f"{g['words']} at {clock(g['after'])}" for g in sorted(missing, key=lambda g: -g['words'])[:4])
        out.append((name, f"{comp['missing_words']} words missing ({n} at a chunk end): {places or 'at an end of the recording'}"))
    if metrics['lost_run'] >= 5:
        worst = max(disputed, key=lambda d: d['words'], default=None)
        where = f"; longest at {clock(worst['start'])}-{clock(worst['end'])}, from '{worst['text']}'" if worst else ''
        out.append(('models disagree over a stretch', f"{metrics['lost_run']} words in a row{where}"))
    if metrics['agree'] < 0.90 or metrics['agree_wide'] < 0.98:
        out.append(('agreement below the limit', f"{metrics['agree']:.1%} within 150 ms (needs 90%), {metrics['agree_wide']:.1%} within 500 ms (needs 98%)"))
    if cov['speech_gap_s'] > 20:
        out.append(('speech with no line', f"{cov['speech_gap_s']} s in one place"))
    if metrics['median_conf'] < -1.5 or metrics['bad_conf_share'] > 0.05:
        out.append(('low confidence', f"median {metrics['median_conf']}, {metrics['bad_conf_share']:.0%} very low"))
    if metrics['overlaps']:
        out.append(('overlapping words', str(metrics['overlaps'])))
    if not out and any(w['share'] < 0.80 for w in metrics.get('windows', [])):
        w = next(w for w in metrics['windows'] if w['share'] < 0.80)
        out.append(('drift', f"agreement {w['share']:.0%} in the part from {clock(w['from_s'])}"))
    return out


def home_of(tid, extra):
    for home in reversed(extra):
        if (home / 'state' / 'status' / f'{tid}.json').exists():
            return home
    return HOME


def load(tid, extra):
    """The newest result of a track: status, metrics, and its words in text order with their times."""
    home = home_of(tid, extra)
    status = read_json(home / 'state' / 'status' / f'{tid}.json')
    report = read_json(home / 'work' / tid / 'report.json')
    data = read_json(home / 'out' / f'{tid}.json')
    track = sehaj.track(tid)
    verses = texts.ang_range(*track['angs'])
    lines = texts.as_aligner_lines(verses)
    where = {}
    for i, v in enumerate(verses):
        where.setdefault((v['ang'], v['line']), []).append(i)
    placed, last = {}, -1
    for entry in data['sequence']:
        shown = [w['w'] for w in entry['words']]
        same = [i for i in where[(entry['ang'], entry['line'])] if lines[i]['words'] == shown]
        last = next((i for i in same if i > last), same[0])
        for wi, w in enumerate(entry['words']):
            if w['end'] > w['start']:
                placed.setdefault((last, wi), w)
    words = [(li, wi, w) for li, ln in enumerate(lines) for wi, w in enumerate(ln['words']) if not is_marker(w)]
    return dict(id=tid, track=track, status=status, metrics=report['metrics'], lines=lines, words=words, placed=placed,
                newer=home != HOME)


def gaps_and_disputes(d):
    """Missing words between the first and last placed one, and stretches of 5 or more words the check disagrees on.
    (A word's 'sung' flag is false when the second model starts it more than 500 ms away, for a track that failed.)"""
    words, placed = d['words'], d['placed']
    have = [k for k, (li, wi, _) in enumerate(words) if (li, wi) in placed]
    missing, disputed = [], []
    if not have:
        return missing, disputed
    k, after = have[0], 0.0
    while k <= have[-1]:
        li, wi, _ = words[k]
        w = placed.get((li, wi))
        if w is None:
            j = k
            while (words[j][0], words[j][1]) not in placed:
                j += 1
            missing.append(dict(words=j - k, after=after, before=placed[(words[j][0], words[j][1])]['start']))
            k = j
        elif not w['sung']:
            j = k
            while j <= have[-1] and (words[j][0], words[j][1]) in placed and not placed[(words[j][0], words[j][1])]['sung']:
                j += 1
            after = placed[(words[j - 1][0], words[j - 1][1])]['end']
            if j - k >= 5:
                disputed.append(dict(words=j - k, start=w['start'], end=after, text=' '.join(x[2] for x in words[k:k + 3])))
            k = j
        else:
            after = w['end']
            k += 1
    return missing, disputed


def sikhnet_seconds():
    out = {}
    with open(SEHAJ_AUDIO / 'MANIFEST.csv', encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            total = 0
            for part in r['SikhNet duration'].split(':'):
                total = total * 60 + int(part)
            out[f"mehnga-{int(r['track number']):03d}"] = total
    return out


COLUMNS = ['id', 'file', 'ang_from', 'ang_to', 'status', 'tier', 'cause', 'also', 'evidence', 'words_missing', 'longest_disputed_run',
           'agree_150ms', 'agree_500ms', 'seconds', 'sikhnet_seconds', 'length_ratio', 'first_word_s', 'last_word_s',
           'heard_at_start', 'heard_at_end', 'context_s']


def opening_lines(d, edges):
    """(line of the first timed word, line of the text the first 30 s sound like), or None when that is unclear."""
    e = read_json(edges / f"{d['id']}.json") if edges else None
    if not e or e['head']['score'] < 0.5 or not d['placed']:
        return None
    verses = texts.ang_range(*d['track']['angs'])
    heard = next((i for i, v in enumerate(verses) if (v['ang'], v['line']) == (e['head']['ang'], e['head']['line'])), None)
    first = min(d['placed'].items(), key=lambda kv: kv[1]['start'])[0][0]
    return None if heard is None else (first, heard)


def edge_note(edges, tid, end):
    e = read_json(edges / f'{tid}.json') if edges else None
    if not e:
        return ''
    x = e[end]
    return f"Ang {x['ang']} line {x['line']} (match {x['score']:.2f})"


def write_causes(path, extra, edges):
    listed = sikhnet_seconds()
    rows = []
    for tid in IDS:
        d = load(tid, extra)
        m, s, t = d['metrics'], d['status'], d['track']
        seconds = m['duration_decoded_s']
        ratio = seconds / listed[tid] if listed.get(tid) else None
        opening = opening_lines(d, edges)
        found = [] if s['status'] == 'aligned' else causes(m, ratio, *gaps_and_disputes(d), opening=opening)
        if s['status'] != 'aligned' and not found:
            found = [('other', s.get('reason', ''))]
        evidence = '; '.join(f'{c}: {e}' for c, e in found)
        if s['status'] == 'aligned' and s.get('reason'):
            evidence = 'passed at line level: ' + s['reason']
        if s['status'] == 'aligned' and opening and abs(opening[0] - opening[1]) > 2:
            evidence += f'; CHECK BY EAR: first words timed on line {opening[0] + 1}, the first 30 s sound like line {opening[1] + 1}'
        if ratio and abs(ratio - 1) > 0.05 and s['status'] == 'aligned':
            evidence += f'; file is {ratio:.0%} of the SikhNet length'
        if tid in SPED_UP:
            found.insert(0, ('file plays too fast', SPED_UP[tid]))
            evidence = f'file plays too fast: {SPED_UP[tid]}; ' + evidence
        rows.append([tid, t['file'], *t['angs'], s['status'], s.get('tier', ''), found[0][0] if found else '',
                     ', '.join(c for c, _ in found[1:]), evidence, m['complete'].get('missing_words'), m['lost_run'], m['agree'],
                     m['agree_wide'], round(seconds), listed.get(tid), round(ratio, 3) if ratio else '',
                     m['coverage'].get('first_s'), m['coverage'].get('last_s'), edge_note(edges, tid, 'head'),
                     edge_note(edges, tid, 'tail'), s.get('context_s', 1)])
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(COLUMNS)
        w.writerows(rows)
    return rows


# ---------- the listen list ----------

CLIP_S = 15.0


def pick_clips(suspects, passed, want=15, controls=5, seed=5):
    """The worst place of each track first, one per track while there are tracks left; controls at random."""
    ordered = sorted(suspects, key=lambda c: -c['score'])
    chosen, used = [], set()
    for c in ordered:
        if len(chosen) < want and c['track'] not in used:
            chosen.append(c)
            used.add(c['track'])
    return chosen, random.Random(seed).sample(passed, min(controls, len(passed)))


def places(d):
    """Where a failed recording is most likely wrong: missing words, then the longest disagreements."""
    missing, disputed = gaps_and_disputes(d)
    out = [dict(track=d['id'], start=max(0.0, g['after'] - 5), score=1000 + g['words'],
                why=f"{g['words']} words have no time here") for g in missing]
    out += [dict(track=d['id'], start=max(0.0, x['start'] - 4), score=x['words'],
                 why=f"the two models disagree on {x['words']} words") for x in disputed]
    return out


def clip_item(n, c, d, pcm):
    rate = engine.SR
    lo = c['start']
    hi = min(len(pcm) / rate, lo + CLIP_S)
    # Every word of the text from the first to the last one timed inside the clip: words with no time between them are
    # shown greyed, because they should be heard here.
    keys = [(li, wi) for li, wi, _ in d['words']]
    inside = [k for k, key in enumerate(keys) if key in d['placed'] and lo <= d['placed'][key]['start'] < hi]
    shown, line = [], None
    for k in range(inside[0], inside[-1] + 1) if inside else ():
        li, wi = keys[k]
        if li != line:
            shown.append([])
            line = li
        x = d['placed'].get((li, wi))
        shown[-1].append([d['lines'][li]['words'][wi], x['start'] if x else None, x['end'] if x else None, 1])
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes((pcm[int(lo * rate):int(hi * rate)].clip(-1, 1) * 32767).astype('<i2').tobytes())
    title = f"{n}. {d['track']['file']}  from {clock(lo)} to {clock(hi)} ({lo:.1f} s to {hi:.1f} s), Ang {d['track']['angs'][0]}-{d['track']['angs'][1]}"
    return dict(item=f"{d['id']}@{lo:.1f}", track=d['id'], kind='paath', title=title, offset=round(lo, 2), duration=round(hi - lo, 2),
                audio='data:audio/wav;base64,' + base64.b64encode(buf.getvalue()).decode('ascii'), lines=shown)


INTRO = """
<p><b>What this is.</b> %d clips of Giani Mehnga Singh's Sehaj Paath, about 15 seconds each (about 30 minutes of your time).
Some are the places the computer is most likely wrong; five are from recordings that passed its checks. Which is which is
not shown, so that it cannot steer your ear. Passing the checks is not proof. Nobody has listened to any of them.</p>
<ol>
<li>Press play. The word the computer thinks you are hearing turns yellow.</li>
<li>Yellow clearly early or late (more than about a quarter second)? Click the word and press a or d to move it (capital
A or D moves more), or pause where it really starts and press s.</li>
<li>A word that is not read at that place: click it and press x.</li>
<li>Words read but not shown, or shown greyed (they have no time): say so in the box under the clip.</li>
<li>Press <b>Mark as checked</b> under each clip you judged. Skip what you cannot judge.</li>
<li>At the end press <b>Export corrections</b> and put the downloaded file in <code>I:\\Gurbani App Data\\timing\\corrections</code>.</li>
</ol>"""


def write_listen(path, extra, edges=None, want=15, controls=5, seed=5):
    """Likely wrong: openings of PASSED recordings that sound like another line (these are in the app), then places where
    words have no time, then long disagreements. Controls: random places in recordings that passed in the main run."""
    openings, gone, disputed, passed, data = [], [], [], [], {}
    rng = random.Random(seed)
    for tid in IDS:
        if tid in SPED_UP:
            continue
        d = load(tid, extra)
        data[tid] = d
        if d['status']['status'] != 'aligned':
            for c in places(d):
                (gone if c['score'] >= 1000 else disputed).append(c)
            continue
        if read_json(HOME / 'state' / 'status' / f'{tid}.json')['status'] != 'aligned':
            continue  # passes only in a newer run: neither a suspect nor a control
        opening = opening_lines(d, edges)
        if opening and abs(opening[0] - opening[1]) > 2:
            openings.append(dict(track=tid, start=0.0, score=1,
                                 why='passed, but its first words may be timed on the wrong line'))
            continue
        starts = sorted(w['start'] for w in d['placed'].values())
        passed.append(dict(track=tid, start=max(0.0, rng.choice(starts[len(starts) // 20:-len(starts) // 10]) - 0.5),
                           why=f"control: passed ({d['status']['tier']})"))
    chosen = pick_clips(openings, [], min(4, want), 0, seed)[0]

    def add(pool, n):
        used = {c['track'] for c in chosen}
        chosen.extend(pick_clips([c for c in pool if c['track'] not in used], [], n, 0, seed)[0])

    add(gone, (want - len(chosen) + 1) // 2)
    add(disputed, want - len(chosen))
    _, kept = pick_clips([], passed, 0, controls, seed)
    clips = chosen + kept
    rng.shuffle(clips)
    audio, items, key = {}, [], []
    for n, c in enumerate(clips, 1):
        tid = c['track']
        if tid not in audio:
            audio[tid] = engine.decode(sehaj.source_path(data[tid]['track']))
        items.append(clip_item(n, c, data[tid], audio[tid]))
        key.append(f"{items[-1]['title']}\n    {c['why']}; result: {data[tid]['status']['status']}")
    path = Path(path)
    correct.write(path, 'Mehnga Singh: listen to these first', INTRO % len(items), items, key='mehnga-listen-1')
    path.with_name(path.stem + '-key.txt').write_text(
        'Read this only after marking the clips: why each one was chosen.\n\n' + '\n'.join(key) + '\n', encoding='utf-8')
    return len(chosen), len(kept)


def main(argv):
    ap = argparse.ArgumentParser()
    ap.add_argument('what', choices=['causes', 'listen'])
    ap.add_argument('out')
    ap.add_argument('--home', action='append', default=[], type=Path)
    ap.add_argument('--edges', type=Path)
    a = ap.parse_args(argv)
    if a.what == 'causes':
        rows = write_causes(a.out, a.home, a.edges)
        from collections import Counter
        for (status, cause), n in sorted(Counter((r[4], r[6]) for r in rows).items()):
            print(f'{n:4}  {status:13} {cause}')
    else:
        print('%d likely wrong clips and %d controls -> ' % write_listen(a.out, a.home, a.edges) + a.out)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    main(sys.argv[1:])
