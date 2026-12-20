r"""Word timings for singing: when each word of each sung line starts and ends, found in the ragi's separated voice.

usage:  python sing_words.py --vocals <vocals.wav> --timing <wordsync\<id>.json> --out <singwords\<id>.json>
        python sing_words.py --selftest
Only reads the voice and the line timing file; the output is written whole or not at all. The model (MMS forced
alignment, torchaudio, CC-BY-NC 4.0 weights, about 1.2 GB) is downloaded once into TORCH_HOME.

How: inside each sung line (its start and end from the line timing file, plus a little on each side) the line's words,
written in Latin letters, are lined up with the voice by forced alignment. The words are split exactly as the app splits
them (closing marks such as ॥੧॥ stay with the word before), so word k here is word k on the screen.

Output (kind "sing-words"): for every sung occurrence, its line_id, start and end, and its words, each with w (the
Gurmukhi word), start and end in seconds of the recording, and score (0 to 1, how sure the alignment is). A line whose
words could not be lined up (too little voice, or the words fill under a fifth of it) is kept without words, and the app
falls back to the tune for it. "deployable" is yes when at least 80% of the lines have words.
"""
import argparse
import json
import math
import os
import re
import sys

SR = 16000
PAD = 0.35           # seconds of voice read on each side of a line
MIN_SPAN = 0.2       # the words must cover at least this share of the line, or the line is left without words
MIN_LINES = 0.8      # share of lines with words for the file to be used

CONS = {
    'ਸ': 's', 'ਹ': 'h', 'ਕ': 'k', 'ਖ': 'kh', 'ਗ': 'g', 'ਘ': 'gh', 'ਙ': 'ng', 'ਚ': 'ch', 'ਛ': 'chh', 'ਜ': 'j', 'ਝ': 'jh',
    'ਞ': 'n', 'ਟ': 't', 'ਠ': 'th', 'ਡ': 'd', 'ਢ': 'dh', 'ਣ': 'n', 'ਤ': 't', 'ਥ': 'th', 'ਦ': 'd', 'ਧ': 'dh', 'ਨ': 'n',
    'ਪ': 'p', 'ਫ': 'ph', 'ਬ': 'b', 'ਭ': 'bh', 'ਮ': 'm', 'ਯ': 'y', 'ਰ': 'r', 'ਲ': 'l', 'ਵ': 'v', 'ੜ': 'r', 'ਸ਼': 'sh',
    'ਖ਼': 'kh', 'ਗ਼': 'g', 'ਜ਼': 'z', 'ਫ਼': 'f', 'ਲ਼': 'l',
}
VOWELS = {'ਅ': 'a', 'ਆ': 'aa', 'ਇ': 'i', 'ਈ': 'ii', 'ਉ': 'u', 'ਊ': 'uu', 'ਏ': 'e', 'ਐ': 'ai', 'ਓ': 'o', 'ਔ': 'au', 'ੳ': 'u', 'ੲ': 'i'}
MATRAS = {'ਾ': 'aa', 'ਿ': 'i', 'ੀ': 'ii', 'ੁ': 'u', 'ੂ': 'uu', 'ੇ': 'e', 'ੈ': 'ai', 'ੋ': 'o', 'ੌ': 'au'}
NASAL = {'ੰ', 'ਂ'}
VIRAMA = '੍'
CLOSING = re.compile(r'^[॥।0-9੦-੯]+$')


def split_words(line):
    """The app's splitWords (src/sing/studio.ts): closing marks and verse numbers stay with the word before."""
    out = []
    for w in line.split():
        if out and CLOSING.match(w):
            out[-1] += ' ' + w
        else:
            out.append(w)
    return out


def roman(word):
    """Gurmukhi -> plain Latin letters for the aligner (a-z only). Not a scholarly transliteration: sounds only."""
    s = re.sub(r'[॥।0-9੦-੯\s]', '', word).replace('\u0a3c', '')
    s = (s.replace('ਸ\u0a3c', 'ਸ਼').replace('ਖ\u0a3c', 'ਖ਼').replace('ਗ\u0a3c', 'ਗ਼').replace('ਜ\u0a3c', 'ਜ਼').replace('ਫ\u0a3c', 'ਫ਼'))
    out, chars = [], list(s)
    for i, ch in enumerate(chars):
        nxt = chars[i + 1] if i + 1 < len(chars) else ''
        if ch in CONS:
            out.append(CONS[ch])
            # The vowel a consonant carries when nothing follows it inside the word; silent at the end of a word.
            if nxt and nxt not in MATRAS and nxt != VIRAMA and nxt not in NASAL and nxt != '\u0a71' and nxt in CONS:
                out.append('a')
            elif nxt in NASAL:
                out.append('a')
        elif ch in VOWELS:
            out.append(VOWELS[ch])
        elif ch in MATRAS:
            out.append(MATRAS[ch])
        elif ch in NASAL:
            out.append('n')
    r = re.sub(r'[^a-z]', '', ''.join(out))
    return r or 'a'


def align_line(model, tokenizer, aligner, torch, clip, words):
    """Word spans (seconds from the clip's start, with scores) for one line, or None."""
    wave = torch.from_numpy(clip).float().unsqueeze(0)
    with torch.inference_mode():
        emission, _ = model(wave)
    rom = [roman(w) for w in words]
    spans = aligner(emission[0], tokenizer(rom))
    ratio = wave.size(1) / emission.size(1) / SR
    out = []
    for w, sp in zip(words, spans):
        if not sp:
            return None
        score = sum(t.score * (t.end - t.start) for t in sp) / max(1, sum(t.end - t.start for t in sp))
        out.append({'w': w, 'start': sp[0].start * ratio, 'end': sp[-1].end * ratio, 'score': round(float(score), 2)})
    return out


def build(y, timing, align):
    dur = len(y) / SR
    lines = {l['id']: l for l in timing.get('lines', []) if isinstance(l, dict)}
    segs, with_words = [], 0
    for o in timing.get('sequence', []):
        s, e = float(o['start']), float(o['end'])
        line = lines.get(o.get('line_id'))
        if not (e > s) or s >= dur or not line:
            continue
        words = split_words(line.get('gur', ''))
        seg = {'line_id': o['line_id'], 'start': round(s, 2), 'end': round(e, 2)}
        a, b = max(0.0, s - PAD), min(dur, e + PAD)
        clip = y[int(a * SR):int(b * SR)]
        got = align(clip, words) if words and len(clip) > SR * 0.5 else None
        if got:
            ws = [{'w': x['w'], 'start': round(a + x['start'], 2), 'end': round(a + x['end'], 2), 'score': x['score']} for x in got]
            # Each word starts at or after the one before (the aligner guarantees it; kept as a check).
            ok = all(ws[i]['start'] >= ws[i - 1]['start'] for i in range(1, len(ws))) and (ws[-1]['end'] - ws[0]['start']) >= MIN_SPAN * (e - s)
            if ok:
                seg['words'] = ws
                with_words += 1
        segs.append(seg)
    share = round(with_words / len(segs), 2) if segs else 0.0
    ok_timing = timing.get('kind') == 'kirtan' and timing.get('grade') in ('A', 'B') and timing.get('deployable') == 'yes'
    scores = [w['score'] for g in segs for w in g.get('words', [])]
    return {
        'id': timing.get('id'), 'kind': 'sing-words', 'version': 1,
        'method': 'MMS forced alignment (torchaudio MMS_FA) of the line words, in Latin letters, on the Demucs htdemucs voice, inside each timed line',
        'duration': round(dur, 2), 'lines_with_words': share,
        'mean_score': round(sum(scores) / len(scores), 2) if scores else 0.0,
        'deployable': 'yes' if ok_timing and share >= MIN_LINES else 'no',
        'segments': segs,
    }


def make_align():
    import torch
    import torchaudio
    bundle = torchaudio.pipelines.MMS_FA
    model = bundle.get_model(with_star=False)
    model.eval()
    tokenizer, aligner = bundle.get_tokenizer(), bundle.get_aligner()
    return lambda clip, words: align_line(model, tokenizer, aligner, torch, clip, words)


def write_whole(path, obj):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, path)


def selftest():
    assert split_words('ਤੂੰ ਸਾਗਰੋ ਰਾਮ ॥੧॥') == ['ਤੂੰ', 'ਸਾਗਰੋ', 'ਰਾਮ ॥੧॥'], split_words('ਤੂੰ ਸਾਗਰੋ ਰਾਮ ॥੧॥')
    for g, want in [('ਤੂੰ', 'tuun'), ('ਸਾਗਰੋ', 'saagaro'), ('ਰਤਨਾਗਰੋ', 'ratanaagaro'), ('ਰਾਮ ॥੧॥', 'raam'), ('ਪ੍ਰਭ', 'prabh'), ('ਕਿਰਪਾ', 'kirapaa')]:
        assert roman(g) == want, (g, roman(g), want)
    # The words are timed inside their lines and kept in order, with fake alignments.
    timing = {'id': 't', 'kind': 'kirtan', 'grade': 'B', 'deployable': 'yes', 'lines': [{'id': 1, 'gur': 'ਤੂੰ ਸਾਗਰੋ ਰਾਮ ॥'}],
              'sequence': [{'line_id': 1, 'start': 2.0, 'end': 5.0}]}
    fake = lambda clip, words: [{'w': w, 'start': 0.35 + i, 'end': 1.2 + i, 'score': 0.8} for i, w in enumerate(words)]
    import numpy as np
    r = build(np.zeros(SR * 8, dtype=np.float32), timing, fake)
    ws = r['segments'][0]['words']
    assert [w['w'] for w in ws] == ['ਤੂੰ', 'ਸਾਗਰੋ', 'ਰਾਮ ॥'] and ws[0]['start'] == 2.0 and ws[2]['start'] == 4.0, ws
    assert r['deployable'] == 'yes' and r['lines_with_words'] == 1.0
    print('selftest ok')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--vocals')
    ap.add_argument('--timing')
    ap.add_argument('--out')
    ap.add_argument('--selftest', action='store_true')
    a = ap.parse_args()
    if a.selftest:
        selftest()
        return
    if not (a.vocals and a.timing and a.out):
        ap.error('--vocals, --timing and --out are needed')
    import librosa
    with open(a.timing, encoding='utf-8-sig') as f:
        timing = json.load(f)
    y, _ = librosa.load(a.vocals, sr=SR, mono=True)
    r = build(y, timing, make_align())
    write_whole(a.out, r)
    print(f"words: {len(r['segments'])} lines, {r['lines_with_words']} with words, score {r['mean_score']}, deployable {r['deployable']}", flush=True)


if __name__ == '__main__':
    main()
