"""python test_timing.py : the aligner on synthetic model output with a known order and known times, the checks,
the text rules and (when node and the SGGS index are there) the romanizer against the repo's JavaScript one."""
import json
import subprocess
import sys
import unittest

import numpy as np

import align
import qa
from classify import classify
from common import KWORK, SCRIPTS, is_marker, read_json, romanize, words_of

V = 31


def synth(lines, order, seed=1, noise_s=0.0):
    """lines: [[word tokens]]; order: [line index or ('rest', seconds)] -> emissions and the true word starts (frames)."""
    rng = np.random.default_rng(seed)
    frames, truth = [], []
    def put(tok, n):
        for _ in range(n):
            row = np.full(V, -9.0, np.float32)
            row[tok] = -0.05
            frames.append(row)
    for item in order:
        if isinstance(item, tuple):
            put(0, int(item[1] * 50))
            continue
        for wi, word in enumerate(lines[item]):
            truth.append((item, wi, len(frames)))
            for tok in word:
                put(tok, 1)
                put(0, int(rng.integers(2, 9)))  # uneven: a held syllable is just more frames
            put(0, int(rng.integers(0, 12)))
    return np.stack(frames), truth


def make_lines(n, words=5, seed=3):
    rng = np.random.default_rng(seed)
    return [[[int(t) for t in rng.integers(4, V, 4)] for _ in range(words)] for _ in range(n)]


def units_of(lines, **flags):
    return align.build_units([dict(words=ln, shabad=1, **flags) for ln in lines], lambda w: w)


def starts(occ):
    return [(o['line'], w['i'], w['start']) for o in occ for w in o['words']]


class Align(unittest.TestCase):
    def check(self, occ, truth, tol=3):
        got = starts(occ)
        self.assertEqual([g[:2] for g in got], [t[:2] for t in truth])
        self.assertLessEqual(max(abs(g[2] - t[2]) for g, t in zip(got, truth)), tol)

    def test_intro_pauses_and_a_long_rest(self):
        lines = make_lines(6)
        em, truth = synth(lines, [('rest', 20), 0, 1, ('rest', 4), 2, 3, ('rest', 30), 4, 5, ('rest', 10)])
        occ, _ = align.align(em, units_of(lines), 'paath')
        self.check(occ, truth)

    def test_repeats_and_refrain_are_kept_as_sung(self):
        lines = make_lines(6)
        em, truth = synth(lines, [0, 1, 1, 2, ('rest', 8), 1, 3, 1, 4, 5])
        occ, _ = align.align(em, units_of(lines), 'kirtan')
        self.check(occ, truth)

    def test_long_bani_in_a_moving_band(self):
        lines = make_lines(150)
        em, truth = synth(lines, list(range(150)))
        occ, _ = align.align(em, units_of(lines), 'paath', band=12)
        self.check(occ, truth)

    def test_part_recording_starts_in_the_middle(self):
        lines = make_lines(80)
        em, truth = synth(lines, [('rest', 5)] + list(range(40, 60)) + [('rest', 5)])
        occ, _ = align.align(em, units_of(lines), 'paath', start=40, band=16)
        self.check(occ, truth)

    def test_nothing_is_evenly_spaced(self):
        lines = make_lines(4)
        em, _ = synth(lines, [0, 1, 2, 3])
        occ, _ = align.align(em, units_of(lines), 'paath')
        s = [x[2] for x in starts(occ)]
        self.assertGreater(len(set(np.diff(s))), 5)


class Checks(unittest.TestCase):
    def run_checks(self, second_shift=0.0, seek_ok=True):
        lines = make_lines(40)
        em, _ = synth(lines, list(range(40)))
        occ, _ = align.align(em, units_of(lines), 'paath')
        other = [dict(line=o['line'], words=[dict(w, start=w['start'] + int(second_shift * 50), end=w['end'] + int(second_shift * 50)) for w in o['words']]) for o in occ]
        spoken = [list(range(5))] * 40
        return qa.evaluate(occ, other, em, np.zeros(len(em)), spoken, 'paath', False, seek_ok)

    def test_agreement_gives_verified_word(self):
        self.assertEqual(self.run_checks()[1:3], ('verified-word', 'aligned'))

    def test_half_a_second_apart_is_only_line_level(self):
        self.assertEqual(self.run_checks(0.4)[1:3], ('line-level', 'aligned'))

    def test_far_apart_is_unverified(self):
        self.assertEqual(self.run_checks(30)[1:3], ('unverified', 'unverified'))

    def test_a_file_a_player_cannot_seek_is_not_verified(self):
        self.assertEqual(self.run_checks(seek_ok=False)[1], 'unverified')

    def test_skipped_word_is_reported(self):
        words = [(0, 0, 0.0, 0.1, -0.1, 0), (0, 2, 0.2, 0.3, -0.1, 0)]
        self.assertFalse(qa.complete(words, [[0, 1, 2]], 'paath', False)['ok'])
        self.assertFalse(qa.complete(words, [[0, 1, 2]], 'kirtan', False)['ok'])
        self.assertTrue(qa.complete(words[:1], [[0], [0]], 'paath', True)['ok'])


class Text(unittest.TestCase):
    def test_classify(self):
        def bani(title, album='', heading='Nitnem and Paths'):
            c = classify(dict(heading=heading, title=title, album=album))
            return c['target'] and c['target']['ids']
        for title, ids in [('Japji Sahib', [2]), ('Jap Ji Sahib', [2]), ('Jaap Sahib', [4]), ('Jap Sahib', [4]), ('Tva Prasaad Svaiye', [6]),
                           ('Twaprasad Swayai', [6]), ('Tva Prasad Svaiye (Deenan)', [7]), ('Benti Choupai', [9]), ('Anand Sahib', [10]),
                           ('Rehraas Sahib', [21]), ('Keertan Shoila', [23]), ('Sukhmani Sahib Part 1', [31]), ('Asa Di War Part 1s', [90]),
                           ('Chandi Di Vaar', [13]), ('Shabad Hazare Patsahi 10', [5]), ('Shabad Hazare', [3])]:
            self.assertEqual(bani(title), ids, title)
        self.assertIsNone(bani('Anything', heading='Katha and Vichar'))

    def test_kirtan_sohila_is_recited_not_sung(self):
        mode = lambda t: classify(dict(heading='Nitnem and Paths', title=t, album=t))['target']['mode']
        self.assertEqual([mode('Keertan Shoila'), mode('Kirtan Sohelia'), mode('Japji Sahib Kirtan (Advanced)')], ['paath', 'paath', 'kirtan'])

    def test_markers(self):
        self.assertTrue(is_marker('॥੧॥'))
        self.assertFalse(is_marker('ੴ'))

    def test_romanizer_matches_javascript(self):
        index = read_json(KWORK / 'kirtan' / 'sggs-lines.json')
        if not index:
            self.skipTest('no SGGS index on this machine')
        words = sorted({w for row in index['lines'] for w in words_of(row[4]) if not is_marker(w)})
        js = SCRIPTS.parent / 'kirtan-sync' / 'romanize.cjs'
        code = 'const R=require(process.argv[1]);let s="";process.stdin.setEncoding("utf8").on("data",d=>s+=d).on("end",()=>process.stdout.write(JSON.stringify(JSON.parse(s).map(w=>R.romanize(w)))))'
        out = subprocess.run(['node', '-e', code, str(js)], input=json.dumps(words).encode('utf-8'), capture_output=True, check=True).stdout
        theirs = json.loads(out)
        differ = [(w, a, romanize(w)) for w, a in zip(words, theirs) if a != romanize(w)]
        self.assertEqual(differ[:5], [], f'{len(differ)} of {len(words)} words differ')


class Chunks(unittest.TestCase):
    def test_with_5_s_of_context_no_words_are_lost_where_a_piece_ends(self):
        """The int8 aligner sometimes hears nothing in the last seconds of the audio it is given (seen on
        b55d12584f95: 4 s). With 5 s of context (opt-in) those seconds are not part of what is kept."""
        import engine
        self.addCleanup(setattr, engine, 'CTX', engine.CTX)
        engine.CTX = 5 * engine.SR

        class Deaf:
            def run(self, _, feed):
                x = feed['input_values'][0]
                logits = np.zeros((1, (len(x) - 400) // engine.HOP + 1, V), np.float32)
                logits[0, :, 7] = 9.0  # a letter everywhere ...
                logits[0, -200:, :] = 0.0
                logits[0, -200:, 0] = 9.0  # ... except the last 4 seconds of the input
                return [logits]

        m = engine.Model.__new__(engine.Model)
        m.kind, m.input, m.sess = 'mms', 'input_values', Deaf()
        pcm = np.random.default_rng(1).normal(size=65 * engine.SR).astype(np.float32)
        heard = m.emissions(pcm).argmax(axis=1)
        self.assertTrue((heard[:60 * 50] == 7).all(), f'{int((heard[:60 * 50] != 7).sum())} frames lost')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    unittest.main(verbosity=1)
