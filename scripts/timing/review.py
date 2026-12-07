"""A self-contained page for checking one recording by eye and ear: waveform, the words lit in time, click to seek,
and the correction mode (correct.py). Words the two models disagree about are marked. The audio is read from where it
is; nothing is copied.

usage: python review.py <folder of older review pages> <new folder>    adds the correction mode to pages made before it
"""
import html
import json
import re
import sys
from pathlib import Path

import numpy as np

import correct


def peaks(pcm, n=1600):
    step = max(1, len(pcm) // n)
    p = np.array([np.abs(pcm[i:i + step]).max() if i < len(pcm) else 0 for i in range(0, step * n, step)], np.float32)
    return [round(float(v), 2) for v in p / max(1e-6, p.max())]


def _page(path, src, title, summary, lines, qa_text, shape, duration):
    track = Path(path).stem
    kind = 'kirtan' if re.search(r'kirtan|\(sung\)', summary.split('|')[0], re.I) else 'nitnem' if summary.startswith('Nitnem') else 'paath'
    item = dict(item=track, track=track, kind=kind, title=title, offset=0, duration=duration, audio=src, peaks=shape,
                lines=[line['words'] for line in lines])
    intro = (f'<p>{html.escape(summary)}</p><p>Click a word to hear it from its start. Wavy underline: the two models disagree. '
             'Move a start with the keys below, or mark a word wrong. Press "Checked up to here" for what you have really heard, '
             'then "Export corrections". Nobody has listened to this recording yet.</p>')
    extra = f'<h3>Checks (automatic)</h3><pre>{html.escape(qa_text)}</pre>'
    correct.write(path, title, intro, [item], key=track, extra=extra)


def write(path, audio_path, title, summary, lines, qa, pcm, duration):
    """lines: [{start, words: [[text, start|None, end|None, agreed 0/1]]}]"""
    _page(path, Path(audio_path).resolve().as_uri(), title, summary, lines, json.dumps(qa, ensure_ascii=False, indent=1), peaks(pcm), duration)


def upgrade(old, new):
    """The first review pages hold their words, waveform and audio address: the same page with the correction mode."""
    text = Path(old).read_text(encoding='utf-8')
    data = re.search(r'const D=(.*),P=(\[.*?\]),a=document', text)
    title = re.search(r'<h2>(.*?)</h2><div>(.*?)</div><canvas', text, re.S)
    src = re.search(r'<audio id="a"[^>]*src="([^"]*)"', text)
    qa_text = re.search(r'nobody has listened\)</h3><pre>(.*?)</pre>', text, re.S)
    if not (data and title and src):
        return False
    d = json.loads(data.group(1))
    _page(new, html.unescape(src.group(1)), html.unescape(title.group(1)), html.unescape(title.group(2)), d['lines'],
          html.unescape(qa_text.group(1)) if qa_text else '', json.loads(data.group(2)), d['duration'])
    return True


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    source, target = Path(sys.argv[1]), Path(sys.argv[2])
    if source.resolve() == target.resolve():
        raise SystemExit('Give another folder: the old pages are kept.')
    for page in sorted(source.glob('*.html')):
        print(page.name, 'done' if upgrade(page, target / page.name) else 'NOT UPGRADED (unknown layout)')
