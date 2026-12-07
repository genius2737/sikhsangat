"""One recording, start to end: text, two models, alignment, checks, timing file, review page, deploy.

usage: python track.py <id> [--threads N] [--separate] [--review] [--deploy] [--keep-emissions] [--fail]
--separate: both models, the shabad search and the checks hear the voice alone (stems.py); the file's times are the
recording's own. The checks and their tolerances are the same.
Exit 0: finished (whatever the verdict, it is in state/status/<id>.json). Anything else: it failed and may be retried.
"""
import argparse
import difflib
import functools
import json
import os
import shutil
import subprocess
import sys
import time

import numpy as np

import align
import engine
import qa
import review
import sehaj
import stems
import texts
from classify import classify
from common import (AUDIO, BACKUP, DATA, FRAME, HOME, KWORK, MMS_VOCAB, OUT, REMOVED, REVIEW, SCRIPTS, STATUS, WORK, is_marker,
                    mms_tokens, pa_tokens, read_json, romanize, words_of, write_json)

RAHAO = 'ਰਹਾਉ'
METHOD = ('line-graph CTC Viterbi on the exact BaniDB text (repeats and pauses kept); mms-300m forced aligner (int8), '
          'checked against a separately decoded Punjabi wav2vec2-xlsr-53; v1')


def method(separate):
    return METHOD + ('; on the vocals alone (Demucs htdemucs)' if separate else '')


def shareable(first, separate):
    """May a duplicate of this recording take over its result? Not one made the other way."""
    return bool(first) and first.get('status') in ('aligned', 'needs-review', 'unverified') and (bool(first.get('separated')) or not separate)


def too_long(error):
    """align.py's own refusal: the same every time, unlike a machine that is out of memory just now."""
    return str(error).startswith('too long for one pass')


def library_track(track_id):
    lib = read_json(DATA / 'library.json')
    for t in lib['tracks']:
        if t['id'] == track_id:
            return t
    raise SystemExit(f'{track_id} is not in library.json')


def silent_paath(w):
    return is_marker(w)


def silent_kirtan(w):
    return is_marker(w) or RAHAO in w


INVOCATION = ('ੴ', 'ਸਲੋਕ', 'ਪਾਤਿ')  # Ik Onkar, "salok", "patisahi"


def opening_headings(lines):
    """Short heading lines at the very start of a bani, which many reciters leave out."""
    out = []
    for i, ln in enumerate(lines[:4]):
        words = [w for w in ln['words'] if not is_marker(w)]
        if len(words) > 6 or not any(w.startswith(INVOCATION) for w in words):
            break
        out.append(i)
    return out


def start_guess(em, lines, among=None):
    """For a part recording: the line (of the first `among`) from which the first two minutes of heard letters fit best."""
    from common import MMS_VOCAB, romanize
    inv = {v: k for k, v in MMS_VOCAB.items()}
    ids = em[:6000].argmax(axis=1)
    heard = ''.join(inv[int(i)] for k, i in enumerate(ids) if i > 3 and (k == 0 or ids[k - 1] != i))
    grams = {heard[i:i + 3] for i in range(len(heard) - 2)}
    if len(grams) < 20:
        return 0
    rom = [''.join(romanize(w) for w in ln['words']) for ln in lines]
    scores = []
    for s in range(among or len(lines)):
        text = ''.join(rom[s:s + 20])[:max(40, len(heard))]
        mine = [text[i:i + 3] for i in range(len(text) - 2)]
        scores.append(sum(g in grams for g in mine) / max(1, len(mine)))
    best = int(np.argmax(scores))
    return best if scores[best] > scores[0] + 0.05 else 0


def opening_line(em, lines, among, seconds=30):
    """By Ang: the line (of the first `among`) whose text from there matches the first 30 s heard, letter by letter.
    start_guess (which counts letter triples over two minutes) cannot tell neighbouring lines apart; on a shared first Ang
    it started some recordings tens of lines off (docs/MEHNGA-QA.md). The first line is kept unless another is clearly better."""
    inv = {v: k for k, v in MMS_VOCAB.items()}
    ids = em[:seconds * 50].argmax(axis=1)
    heard = ''.join(inv[int(i)] for k, i in enumerate(ids) if i > 3 and (k == 0 or ids[k - 1] != i))
    if len(heard) < 20:
        return 0
    rom = [''.join(romanize(w) for w in ln['words'] if not is_marker(w)) for ln in lines]
    scores = [difflib.SequenceMatcher(None, heard, ''.join(rom[s:s + 30])[:len(heard)], autojunk=False).ratio() for s in range(among)]
    best = int(np.argmax(scores))
    return best if scores[best] > scores[0] + 0.05 else 0


def part_start(em, lines):
    """The line a part of a bani starts on. With TIMING_OPENING_MATCH, by the first 30 s heard (opening_line)."""
    return opening_line(em, lines, len(lines)) if sehaj.OPENING_MATCH else start_guess(em, lines)


def run_align(em, lines, tokenize, silent, mode, start, band):
    units = align.build_units(lines, tokenize, silent)
    over = {} if band is None else dict(band=band)
    occ, score = align.align(em, units, mode, start=_unit_of_line(units, start), **over)
    filler = align.MODES[mode]['filler']
    gain = score - float(np.maximum(em[:, 0], filler).sum())
    return occ, gain


def _unit_of_line(units, line):
    return next((k for k, u in enumerate(units) if u['line'] >= line), 0)


def pick_bani(em, target):
    """The bani and length variant that fits the recording best (by the first model)."""
    silent = silent_kirtan if target['mode'] == 'kirtan' else silent_paath
    best = None
    seen = []
    for bani_id in target['ids']:
        data = texts.bani(bani_id)
        for length, verses in data['variants'].items():
            key = [v['id'] for v in verses]
            if key in seen:
                continue
            seen.append(key)
            lines = texts.as_aligner_lines(verses)
            start = part_start(em, lines) if target.get('partial') else 0
            band = 40 if target['mode'] == 'kirtan' else None
            occ, gain = run_align(em, lines, mms_tokens, silent, target['mode'], start, band)
            if best is None or gain > best['gain']:
                name = f"{data.get('name') or ''} ({data.get('english') or ''}) [BaniDB bani {bani_id}]".strip()
                best = dict(gain=gain, occ=occ, lines=lines, verses=verses, start=start, band=band, name=name,
                            silent=silent, variant=f'bani {bani_id}, length {length}')
    return best


def pick_angs(em, target):
    """Sehaj Paath: the text of the recording's Angs. On a shared first Ang it may start part way down."""
    first, last = target['angs']
    verses = texts.ang_range(first, last)
    lines = texts.as_aligner_lines(verses)
    if sehaj.READ_HEADINGS:
        lines = sehaj.as_read(lines)
    on_first = sum(1 for v in verses if v['ang'] == first)
    guess = opening_line if sehaj.OPENING_MATCH else start_guess
    start = guess(em, lines, on_first) if target['shared'][0] else 0
    occ, _ = run_align(em, lines, mms_tokens, silent_paath, 'paath', start, None)
    return dict(occ=occ, lines=lines, verses=verses, start=start, band=None, silent=silent_paath, variant=f'angs {first}-{last}',
                name=f'Sri Guru Granth Sahib Ji, Ang {first}-{last} [BaniDB Angs]')


def pick_shabad(track, em, work):
    kdir = KWORK / 'kirtan' / track['id']
    kdir.mkdir(parents=True, exist_ok=True)
    em.astype(np.float32).tofile(kdir / 'emis.f32')
    write_json(kdir / 'emis.json', dict(frames=int(len(em)), V=int(em.shape[1]), duration=round(len(em) * FRAME, 2)))
    write_json(work / 'meta.json', dict(title=track.get('title'), artist=track.get('artist'), album=track.get('album')))
    out = work / 'shabad.json'
    r = subprocess.run(['node', str(SCRIPTS / 'identify.cjs'), track['id'], str(work / 'meta.json'), str(out)],
                       env=dict(os.environ, KIRTAN_WORK=str(KWORK)), capture_output=True)
    shutil.rmtree(kdir, ignore_errors=True)
    if r.returncode:
        raise RuntimeError('shabad search failed: ' + r.stderr.decode('utf-8', 'replace')[-500:])
    return read_json(out)


def sequence_words(occurrences, lines, diffs, wide, tier):
    """Every word of every sung line, in order. Words that were not placed (verse marks, a part line) are shown, never lit."""
    out, k, last = [], 0, 0.0
    for o in occurrences:
        placed = {w['i']: w for w in o['words']}
        agreed = {}
        for w in o['words']:
            agreed[w['i']] = bool(abs(diffs[k]) <= wide)
            k += 1
        words = []
        for i, text in enumerate(lines[o['line']]['words']):
            w = placed.get(i)
            if w:
                start, end = engine.seconds(w['start']), engine.seconds(w['end'])
                sung = agreed[i] or tier == 'line-level'
                words.append(dict(w=text, start=start, end=end, conf=round(w['conf'], 3), sung=sung, agreed=agreed[i], placed=True))
                last = end
            else:
                words.append(dict(w=text, start=last, end=last, conf=0, sung=False, agreed=True, placed=False))
        out.append((o['line'], words))
    return out


def public(w):
    return {k: w[k] for k in ('w', 'start', 'end', 'conf', 'sung')}


def timing_file(track_id, picked, seq, metrics, tier, duration, kirtan_lines, separate=False):
    base = dict(id=track_id, method=method(separate), avg_conf=metrics['avg_conf'], threshold=qa.BAD_CONF, duration=duration, tier=tier,
                qa=dict(agree=metrics['agree'], median_abs_diff_s=metrics['median_abs_diff_s'], line_agree=metrics['line_agree'], listened=False))
    if not kirtan_lines:
        sequence = []
        for line, words in seq:
            v = picked['verses'][line]
            sequence.append(dict(ang=v.get('ang'), line=v.get('line'), words=[public(w) for w in words]))
        return dict(base, bani_or_shabad=picked['name'], sequence=sequence)
    used, sequence = {}, []
    for line, words in seq:
        v = picked['verses'][line]
        used[v['id']] = dict(id=v['id'], shabad=v['shabad'], ang=v['ang'], line=v['line'], gur=v['gur'])
        placed = [w for w in words if w['placed']]
        sequence.append(dict(line_id=v['id'], ang=v['ang'], line=v['line'], start=placed[0]['start'], end=placed[-1]['end'],
                             conf=round(float(np.mean([w['conf'] for w in placed])), 3), words=[public(w) for w in words]))
    grade = {'verified-word': 'A', 'line-level': 'B'}.get(tier, 'C')
    return dict(base, kind='kirtan', bani_or_shabad=picked['name'], grade=grade, deployable='yes' if grade != 'C' else 'no',
                lines=list(used.values()), sequence=sequence)


def deploy(track_id, data):
    """Only tracks that passed. Whatever is there is copied to the backup folder first."""
    target = DATA / 'wordsync' / f'{track_id}.json'
    if target.exists():
        keep = BACKUP / 'replaced' / f'{track_id}-{time.strftime("%Y%m%d-%H%M%S")}.json'
        keep.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(target, keep)
    write_json(target, data)


def finish(track_id, separate=False, **fields):
    if separate:
        fields['separated'] = True
    fields['context_s'] = engine.CTX // engine.SR  # which chunking made this result (docs/TIMING-V2.md)
    if sehaj.READ_HEADINGS and sehaj.is_sehaj(track_id):
        fields['read_headings'] = True
    if sehaj.OPENING_MATCH:
        fields['opening_match'] = True
    write_json(STATUS / f'{track_id}.json', dict(id=track_id, finished=time.strftime('%Y-%m-%d %H:%M:%S'), **fields), indent=1)
    print(track_id, fields.get('status'), fields.get('tier', ''), fields.get('reason', ''), flush=True)


def process(args):
    t0 = time.time()
    tid = args.id
    done = functools.partial(finish, tid, args.separate)
    if tid in REMOVED:
        raise SystemExit(f'{tid} was removed and is never processed')
    by_ang = sehaj.is_sehaj(tid)
    track = sehaj.track(tid) if by_ang else library_track(tid)
    info = classify(track)
    if info['target'] is None:
        return done(status='blocked', reason=info['reason'])
    source = sehaj.source_path(track) if by_ang else AUDIO / f'{tid}.mp3'
    if not source.exists():
        return done(status='blocked', reason='no audio file on this PC')

    # Exact duplicate audio shares timing (the manifest names the first copy); a different performance never does.
    dup = (read_json(HOME / 'state' / 'duplicates.json', {}) or {}).get(tid)
    first = read_json(STATUS / f'{dup}.json') if dup else None
    if shareable(first, args.separate):
        data = read_json(OUT / f'{dup}.json')
        if data and engine.sha256(source) == engine.sha256(AUDIO / f'{dup}.mp3'):
            data['id'] = tid
            write_json(OUT / f'{tid}.json', data)
            if args.deploy and first['status'] == 'aligned':
                deploy(tid, data)
            return done(status=first['status'], tier=first.get('tier'), reason=f'same audio as {dup}', shared_with=dup,
                          published=bool(args.deploy and first['status'] == 'aligned'))

    work = WORK / tid
    work.mkdir(parents=True, exist_ok=True)
    facts = engine.mp3_facts(source)
    pcm = engine.decode(source)
    duration = round(len(pcm) / engine.SR, 2)
    separate_seconds = None
    if args.separate:
        started = time.time()
        pcm = stems.vocal_pcm(tid, source, args.threads, len(pcm))
        separate_seconds = round(time.time() - started)
    db = engine.levels(pcm)
    emis = {}
    for kind in ('mms', 'pa'):
        cache = work / f"emis-{kind}{'-vocals' if args.separate else ''}.npy"
        if cache.exists():
            emis[kind] = np.load(cache)
        else:
            emis[kind] = engine.Model(kind, args.threads).emissions(pcm)
            if args.keep_emissions:
                np.save(cache, emis[kind])
    if args.fail:
        raise RuntimeError('forced failure (test)')

    target = info['target']
    mode = target['mode']
    if target['type'] in ('bani', 'ang'):
        picked = pick_angs(emis['mms'], target) if by_ang else pick_bani(emis['mms'], target)
        partial = bool(target.get('partial'))
        occ = picked['occ']
    else:
        found = pick_shabad(track, emis['mms'], work)
        if not found['lines'] or found['grade'] not in ('A', 'B'):
            return done(status='unverified', tier='unverified', reason=f"the shabad sung could not be identified with confidence (grade {found['grade']})",
                          shabads=found['shabads'], seconds=round(time.time() - t0))
        verses = found['lines']
        lines = [dict(words=v['words'], shabad=v['shabad'], refrain=v['refrain']) for v in verses]
        occ, _ = run_align(emis['mms'], lines, mms_tokens, silent_kirtan, mode, 0, None)
        first_line = verses[0]
        picked = dict(lines=lines, verses=verses, start=0, band=None, silent=silent_kirtan, variant='shabad ' + '+'.join(map(str, found['shabads'])),
                      name=f"Shabad {' + '.join(map(str, found['shabads']))}, Ang {first_line['ang']}: {first_line['gur']} [BaniDB shabad {found['shabads'][0]}]")
        partial = False

    # The second model decodes on its own: its own letters, its own choice of repeats and order.
    second, _ = run_align(emis['pa'], picked['lines'], pa_tokens, picked['silent'], mode, picked['start'], picked['band'])
    spoken = [[i for i, w in enumerate(ln['words']) if not picked['silent'](w)] for ln in picked['lines']]
    required = sehaj.required_words(spoken, [v['ang'] for v in picked['verses']], target['angs'], target['shared']) if by_ang else ()
    metrics, tier, status, reasons, diffs = qa.evaluate(occ, second, emis['mms'], db, spoken, mode, partial, facts['seek_ok'],
                                                        opening_headings(picked['lines']) if mode == 'paath' else (), required)
    metrics['mp3'] = facts
    metrics['duration_decoded_s'] = duration
    report = dict(id=tid, title=track.get('title'), artist=track.get('artist'), album=track.get('album'), category=info['category'],
                  mode=mode, text=picked['variant'], tier=tier, separated=args.separate, status=status, reasons=reasons, metrics=metrics, listened=False)
    write_json(work / 'report.json', report, indent=1)

    if occ:
        seq = sequence_words(occ, picked['lines'], diffs, qa.TOL[mode]['wide'], tier)
        data = timing_file(tid, picked, seq, metrics, tier, duration, target['type'] == 'shabad', args.separate)
        write_json(OUT / f'{tid}.json', data)
        if args.review:
            shown = [dict(start=next((w['start'] for w in ws if w['placed']), 0),
                          words=[[w['w'], w['start'] if w['placed'] else None, w['end'] if w['placed'] else None, 1 if w['agreed'] else 0] for w in ws])
                     for _, ws in seq]
            review.write(REVIEW / f'{tid}.html', source, f"{track.get('title')} - {track.get('artist')} ({tid})",
                         f"{info['category']} | {picked['variant']} | {status} / {tier} | {'; '.join(reasons) or 'all automatic checks passed'}",
                         shown, report, pcm, duration)
        if args.deploy and status == 'aligned':
            deploy(tid, data)
    done(status=status, tier=tier, reason='; '.join(reasons), text=picked['variant'], duration=duration,
           published=bool(args.deploy and status == 'aligned' and occ),
           agree=metrics.get('agree'), median_abs_diff_s=metrics.get('median_abs_diff_s'), line_agree=metrics.get('line_agree'),
           seconds=round(time.time() - t0), separate_seconds=separate_seconds)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    ap = argparse.ArgumentParser()
    ap.add_argument('id')
    ap.add_argument('--threads', type=int, default=4)
    ap.add_argument('--review', action='store_true')
    ap.add_argument('--deploy', action='store_true')
    ap.add_argument('--keep-emissions', action='store_true')
    ap.add_argument('--fail', action='store_true')
    ap.add_argument('--separate', action='store_true')
    args = ap.parse_args()
    try:
        process(args)
    except MemoryError as e:
        if not too_long(e):
            raise
        finish(args.id, args.separate, status='unverified', tier='unverified', reason=f'the recording is {e}')
