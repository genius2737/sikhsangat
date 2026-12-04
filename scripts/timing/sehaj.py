"""Giani Mehnga Singh's Sehaj Paath (143 recordings by Ang): not in library.json. The app's list names each file, its
title and its Angs; the owner's copies are in audio-library\\sehaj-paath-mehnga-singh. They are only ever read.

Neighbouring recordings often share a boundary Ang: each reads part of it. So the lines of a shared Ang may be partly
unread at that end of a recording; every line of an Ang the recording has to itself must be there (qa.complete)."""
from common import SCRIPTS, SEHAJ_AUDIO, read_json

HEADING = 'Sehaj Paath'
SEED = SCRIPTS.parent.parent / 'src' / 'data' / 'seed' / 'sehaj_mehnga.json'

_tracks = None


def tracks():
    global _tracks
    if _tracks is None:
        seed = read_json(SEED)
        rows = seed['tracks']
        _tracks = []
        for i, t in enumerate(rows):
            shared = [i > 0 and rows[i - 1]['angTo'] == t['angFrom'], i + 1 < len(rows) and rows[i + 1]['angFrom'] == t['angTo']]
            _tracks.append(dict(id=f"mehnga-{t['no']:03d}", heading=HEADING, title=t['original_name'], artist=seed['reciter'],
                                album=seed['title'], file=t['file'], angs=[t['angFrom'], t['angTo']], shared=shared))
    return _tracks


def is_sehaj(track_id):
    return track_id.startswith('mehnga-')


def track(track_id):
    for t in tracks():
        if t['id'] == track_id:
            return t
    raise SystemExit(f'{track_id} is not in {SEED.name}')


def source_path(t):
    return SEHAJ_AUDIO / t['file']


def required_words(lines_words, line_angs, angs, shared):
    """The words a recording must have: all of them, except on a boundary Ang it shares with a neighbour."""
    may_miss = {angs[end] for end in (0, 1) if shared[end]}
    return {(li, wi) for li, words in enumerate(lines_words) if line_angs[li] not in may_miss for wi in words}
