"""python test_kirtan.py : the vocal-separation step of the kirtan run, without the separation model.
Needs numpy (the timing venv). Nothing here reads the audio library or writes outside a temporary folder."""
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import numpy as np

import report
import separate
import stems
import track


def run_stitch(x, block, ctx, fn=lambda a: a[:, 0]):
    at = [0]

    def read(n):
        piece = x[at[0]:at[0] + n]
        at[0] += len(piece)
        return piece

    out = list(separate.stitch(read, fn, block, ctx))
    return np.concatenate(out) if out else np.zeros(0)


class Stitch(unittest.TestCase):
    def test_every_sample_comes_out_once_and_in_place(self):
        for n in (1, 7, 99, 100, 101, 105, 110, 200, 201, 1234):
            x = np.stack([np.arange(n, dtype=np.float32)] * 2, axis=1)
            np.testing.assert_array_equal(run_stitch(x, 100, 10), x[:, 0], err_msg=str(n))

    def test_each_piece_is_separated_with_context_from_both_sides(self):
        x = np.stack([np.arange(250, dtype=np.float32)] * 2, axis=1)
        seen = []

        def fn(a):
            seen.append((int(a[0, 0]), int(a[-1, 0])))
            return a[:, 0]

        run_stitch(x, 100, 10, fn)
        self.assertEqual(seen, [(0, 109), (90, 209), (190, 249)])


FAKE = '''import sys, shutil, os
if os.environ.get("FAKE_FAIL"):
    open(sys.argv[2] + ".part", "wb").write(b"half")
    sys.exit("separator broke")
shutil.copy(sys.argv[1], sys.argv[2])
'''


class Stems(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        root = Path(self.tmp.name)
        (root / 'fake.py').write_text(FAKE)
        (root / 'source').write_bytes(b'audio')
        self.root, self.source = root / 'stems', root / 'source'
        patch = mock.patch.dict(os.environ, TIMING_STEMS=str(self.root), TIMING_SEP_PYTHON=sys.executable,
                                TIMING_SEPARATE_SCRIPT=str(root / 'fake.py'))
        patch.start()
        self.addCleanup(patch.stop)

    def test_stem_is_decoded_then_deleted(self):
        seen = []

        def decode(path):
            seen.append(Path(path).read_bytes())
            return np.zeros(16000, np.float32)

        pcm = stems.vocal_pcm('abcdef123456', self.source, 2, 16000, decode)
        self.assertEqual((len(pcm), seen), (16000, [b'audio']))
        self.assertFalse((self.root / 'abcdef123456').exists())

    def test_nothing_is_left_when_separation_fails(self):
        with mock.patch.dict(os.environ, FAKE_FAIL='1'), self.assertRaisesRegex(RuntimeError, 'separator broke'):
            stems.vocal_pcm('abcdef123456', self.source, 2, 16000, lambda p: np.zeros(16000))
        self.assertFalse((self.root / 'abcdef123456').exists())

    def test_a_stem_of_another_length_is_refused(self):
        """Word times come from the stem: if it is not as long as the recording, they would be shifted."""
        with self.assertRaisesRegex(RuntimeError, 'length'):
            stems.vocal_pcm('abcdef123456', self.source, 2, 16000 * 10, lambda p: np.zeros(16000 * 9))
        self.assertFalse((self.root / 'abcdef123456').exists())


class Track(unittest.TestCase):
    def test_timing_made_without_separation_is_not_shared_with_a_separated_run(self):
        old = dict(status='unverified')
        self.assertFalse(track.shareable(old, separate=True))
        self.assertTrue(track.shareable(dict(old, separated=True), separate=True))
        self.assertTrue(track.shareable(old, separate=False))
        self.assertFalse(track.shareable(dict(status='failed', separated=True), separate=True))
        self.assertFalse(track.shareable(None, separate=True))

    def test_the_file_says_the_vocals_were_separated(self):
        self.assertIn('htdemucs', track.method(True))
        self.assertNotIn('htdemucs', track.method(False))
        self.assertLessEqual(len(track.method(True)), 300)  # the backend cuts it there

    def test_only_a_recording_too_long_to_align_is_final(self):
        self.assertTrue(track.too_long(MemoryError('too long for one pass (9 frames x 9 states)')))
        self.assertFalse(track.too_long(MemoryError('Unable to allocate 2 GiB')))


class Report(unittest.TestCase):
    def test_only_separated_results_count_for_kirtan(self):
        rows = [dict(id=i, category='kirtan', status='not-started', duration_s='100') for i in 'abcde']
        rows += [dict(id='p', category='Nitnem bani', status='not-started', duration_s='999'),
                 dict(id='z', category='kirtan', status='blocked', duration_s='')]
        done = {'a': dict(status='aligned', tier='line-level', separated=True, seconds=150, duration=100),
                'b': dict(status='unverified', tier='unverified', separated=True, seconds=250, duration=100),
                'c': dict(status='unverified', tier='unverified', seconds=10, duration=100),  # old: no separation
                'd': dict(status='failed', tier='', separated=True),
                'p': dict(status='aligned', tier='verified-word', separated=True, seconds=1, duration=999)}
        k = report.kirtan(rows, done.get)
        self.assertEqual((k['total'], k['done'], k['left']), (5, 3, 2))
        self.assertEqual(k['results'], {'line-level': 1, 'unverified': 1, 'failed': 1})
        self.assertEqual(k['speed'], 2.0)
        self.assertEqual(k['hours_left'], 200 * 2.0 / 3600)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    unittest.main(verbosity=1)
