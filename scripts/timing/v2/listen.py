"""The listening sheet: about 30 short clips (kirtan, Sehaj Paath, Nitnem) for someone who reads Gurmukhi, with the
words prefilled by the timing under test, in one self-contained page with the correction mode (correct.py).

usage: python listen.py <plan.json> <out.html>
plan: [{"track": id, "kind": "kirtan"|"nitnem"|"paath", "timing": path of a timing file, "label": text}] - one clip each;
a track may appear twice and then gets two different places. The audio of a clip is cut from the recording (which is
only read) and embedded in the page, so the page is all the listener needs.
"""
import base64
import io
import json
import random
import sys
import wave
from pathlib import Path

import numpy as np

import v2common as v  # noqa: F401
import correct
import engine
import synth
from common import is_marker, read_json

SECONDS = 20.0
RATE = engine.SR

INTRO = """
<p><b>What this is.</b> %d short clips. The words under each one are what the computer thinks is sung or read, and when
each word starts. Nobody has checked them. Your ears are the check. About two hours; you can stop and come back (your
marks are kept in this browser).</p>
<ol>
<li>Press play. The word the computer thinks you are hearing turns yellow.</li>
<li>If a word turns yellow clearly early or late (more than about a quarter second), click it, then use
<b>-0.05 / +0.05</b> (keys a, d; capitals for 0.25 s), or pause where it really starts and press <b>Starts here</b> (s).
Speed 0.5x helps.</li>
<li>If a word is not sung at that place at all, click it and press <b>Wrong</b> (x).</li>
<li>If something is sung that is not written, or another line is sung, write it in the box under the clip.</li>
<li>When the clip is done, press <b>Mark as checked</b>. A clip not marked is not counted, so skip any you cannot judge.</li>
<li>At the end (or whenever you stop) press <b>Export corrections</b> and keep the downloaded file in
<code>I:\\Gurbani App Data\\timing\\corrections</code>.</li>
</ol>"""


def lines_of(timing):
    """[[(word, start, end, sung)]] of the lines that have at least one placed word."""
    out = []
    for line in timing['sequence']:
        words = [(w['w'], w['start'], w['end'], bool(w.get('sung', True))) for w in line.get('words', [])]
        if any(e > s for _, s, e, _ in words):
            out.append(words)
    return out


def span(line):
    placed = [(s, e) for _, s, e, _ in line if e > s]
    return min(s for s, _ in placed), max(e for _, e in placed)


def choose(lines, duration, rng, taken):
    """A stretch of whole lines of about SECONDS, away from the ends and from clips already taken from this track."""
    starts = [i for i, l in enumerate(lines) if duration * 0.05 < span(l)[0] < duration * 0.9]
    rng.shuffle(starts)
    for i in starts or [0]:
        a, b = span(lines[i])
        j = i
        while j + 1 < len(lines) and span(lines[j + 1])[1] - a <= SECONDS + 4 and b - a < SECONDS - 4:
            j += 1
            b = span(lines[j])[1]
        lo, hi = max(0.0, a - 1.0), min(duration, max(b + 1.0, a + 8.0))
        if all(hi <= x or lo >= y for x, y in taken):
            return round(lo, 2), round(hi, 2), lines[i:j + 1]
    return None


def wav_uri(samples):
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes((np.clip(samples, -1, 1) * 32767).astype('<i2').tobytes())
    return 'data:audio/wav;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')


def build(plan, seed=30):
    rng = random.Random(seed)
    items, taken, audio = [], {}, {}
    for n, p in enumerate(plan):
        track = p['track']
        if track not in audio:
            audio[track] = engine.decode(synth.source_audio(track))
        pcm = audio[track]
        got = choose(lines_of(read_json(Path(p['timing']))), len(pcm) / RATE, rng, taken.setdefault(track, []))
        if not got:
            print('no free stretch in', track)
            continue
        lo, hi, lines = got
        taken[track].append((lo, hi))
        shown = [[[w, s if e > s and not is_marker(w) else None, e if e > s and not is_marker(w) else None, 1 if sung else 0]
                  for w, s, e, sung in line] for line in lines]
        items.append(dict(item=f'{track}@{lo}', track=track, kind=p['kind'], title=f"{len(items) + 1}. {p['label']}", offset=lo,
                          duration=round(hi - lo, 2), audio=wav_uri(pcm[int(lo * RATE):int(hi * RATE)]), lines=shown))
    return items


def main(argv):
    plan = json.loads(Path(argv[0]).read_text(encoding='utf-8'))
    items = build(plan)
    correct.write(argv[1], 'Listening sheet: is the word timing right?', INTRO % len(items), items, key='listening-sheet-1')
    total = sum(i['duration'] for i in items)
    print(f'{len(items)} clips, {total / 60:.1f} minutes of audio -> {argv[1]}')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    main(sys.argv[1:])
