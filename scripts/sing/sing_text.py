r"""Gurmukhi words for the singing scripts: the app's word split and a plain Latin spelling for the aligner."""
import json
import os
import re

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
