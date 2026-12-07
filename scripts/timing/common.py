"""Paths, small file helpers and the two text-to-letter mappings. Used by every timing script."""
import json
import os
import unicodedata
from pathlib import Path

ROOT = Path(os.environ.get('TIMING_APPROOT', r'I:\Gurbani App Data'))
HOME = Path(os.environ.get('TIMING_HOME', str(ROOT / 'timing')))
AUDIO = Path(os.environ.get('TIMING_AUDIO', str(ROOT / 'audio-library' / 'files')))
SEHAJ_AUDIO = Path(os.environ.get('TIMING_SEHAJ_AUDIO', str(ROOT / 'audio-library' / 'sehaj-paath-mehnga-singh')))
DATA = Path(os.environ.get('TIMING_DATA', str(ROOT / 'sangat-saathi-work' / 'data' / 'backend')))
BACKUP = Path(os.environ.get('TIMING_BACKUP', str(ROOT / '_backup-timing')))
SCRIPTS = Path(__file__).resolve().parent

TEXT = HOME / 'text'
MODELS = HOME / 'models'
WORK = HOME / 'work'
OUT = HOME / 'out'
REVIEW = HOME / 'review'
STATUS = HOME / 'state' / 'status'
LOGS = HOME / 'logs'
KWORK = HOME / 'kirtanwork'  # KIRTAN_WORK of scripts/kirtan-sync

FRAME = 0.02  # seconds per model frame (both models: 50 a second)
REMOVED = {'7925830c9edb', 'c01b4fcb7999', 'd8e3f8136c4b'}


def read_json(path, default=None):
    try:
        with open(path, encoding='utf-8-sig') as f:
            return json.load(f)
    except FileNotFoundError:
        return default


def write_json(path, obj, indent=None):
    """Whole file or nothing: written beside the target, then renamed over it."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + '.tmp')
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=indent)
    os.replace(tmp, path)


# ---------- text -> letters ----------
# mms-300m forced aligner: 31 romanized letters. A straight port of scripts/kirtan-sync/romanize.cjs
# (test_timing.py checks the two give the same letters).
MMS_VOCAB = {'<blank>': 0, '<pad>': 1, '</s>': 2, '<unk>': 3}
for _i, _c in enumerate("aienoutsrmkldghybpwcvjzf'qx"):
    MMS_VOCAB[_c] = 4 + _i

_CONS = dict(zip('ਕਖਗਘਙਚਛਜਝਞਟਠਡਢਣਤਥਦਧਨਪਫਬਭਮਯਰਲਵੜਸਹ',
                 ['k', 'kh', 'g', 'gh', 'n', 'ch', 'chh', 'j', 'jh', 'n', 't', 'th', 'd', 'dh', 'n', 't', 'th', 'd',
                  'dh', 'n', 'p', 'f', 'b', 'bh', 'm', 'y', 'r', 'l', 'v', 'r', 's', 'h']))
# Letters with a nukta, as one code point each (NFC splits them; they are put back together here).
_NUKTA = {'ਸ਼': 'ਸ਼', 'ਖ਼': 'ਖ਼', 'ਗ਼': 'ਗ਼', 'ਜ਼': 'ਜ਼',
          'ਫ਼': 'ਫ਼', 'ਲ਼': 'ਲ਼'}
_CONS.update({'ਸ਼': 'sh', 'ਖ਼': 'kh', 'ਗ਼': 'g', 'ਜ਼': 'z', 'ਫ਼': 'f', 'ਲ਼': 'l'})


def _recompose(s):
    s = unicodedata.normalize('NFC', s)
    for two, one in _NUKTA.items():
        s = s.replace(two, one)
    return s


_CARRIER = {'ੳ': 'u', 'ਅ': 'a', 'ੲ': 'i', 'ਉ': 'u', 'ਊ': 'u', 'ਆ': 'a', 'ਇ': 'i', 'ਈ': 'i', 'ਏ': 'e', 'ਐ': 'ai', 'ਓ': 'o', 'ਔ': 'au'}
_MATRA = {'ਾ': 'a', 'ਿ': 'i', 'ੀ': 'i', 'ੁ': 'u', 'ੂ': 'u', 'ੇ': 'e', 'ੈ': 'ai', 'ੋ': 'o', 'ੌ': 'au'}
_NASAL = {'ਂ', 'ੰ', 'ਁ'}


def is_marker(word):
    """Dandas, verse numbers and the like: shown, never spoken."""
    return not any(('ਅ' <= c <= 'ਹ') or ('ਖ਼' <= c <= 'ਫ਼') or c in 'ੲੳੴ' for c in _recompose(word))


def romanize(word):
    ch = list(_recompose(word))
    out = ''
    i = 0
    n = len(ch)
    while i < n:
        c = ch[i]
        if c == 'ੴ':
            out += 'ikonkar'
        elif c in _CARRIER:
            out += _CARRIER[c]
        elif c in _CONS:
            r = _CONS[c]
            j = i + 1
            vowel = ''
            halant = False
            while j < n:
                d = ch[j]
                if d == '਼':
                    j += 1
                elif d in _MATRA:
                    vowel = _MATRA[d]
                    j += 1
                elif d in _NASAL:
                    vowel += 'n'
                    j += 1
                elif d == 'ੱ':
                    j += 1
                elif d == '੍':
                    halant = True
                    j += 1
                    break
                else:
                    break
            out += r
            if halant:
                i = j
                continue
            at_end = j >= n
            if vowel and at_end and vowel in ('i', 'u') and any(x in ('ਿ', 'ੁ') for x in ch[i + 1:j]):
                pass  # silent final short vowel
            elif vowel:
                out += vowel
            elif j < n and ch[j] in _CONS:
                out += 'a'
            elif j < n and ch[j] == 'ੱ':
                out += 'a'
            i = j
            continue
        elif c == 'ੱ':
            if i + 1 < n and ch[i + 1] in _CONS:
                out += _CONS[ch[i + 1]][0]
        i += 1
    return ''.join(x for x in out if 'a' <= x <= 'z' or x == "'")


def mms_tokens(word):
    return [MMS_VOCAB[c] for c in romanize(word) if c in MMS_VOCAB]


# Punjabi wav2vec2 (XLSR-53): Gurmukhi characters as written.
_PA_VOCAB = None


def pa_tokens(word):
    global _PA_VOCAB
    if _PA_VOCAB is None:
        _PA_VOCAB = read_json(MODELS / 'pa-xlsr' / 'vocab.json')
    s = _recompose(word).replace('ੴ', 'ਇਕਓਅੰਕਾਰ')
    out = []
    for c in s:
        # the model's vocabulary may hold a nukta letter composed or not at all: fall back to the pair or the base letter
        if c in _PA_VOCAB:
            out.append(_PA_VOCAB[c])
        else:
            out += [_PA_VOCAB[x] for x in unicodedata.normalize('NFD', c) if x in _PA_VOCAB]
    return [t for t in out if t > 4]


def words_of(line):
    return unicodedata.normalize('NFC', str(line or '')).split()
