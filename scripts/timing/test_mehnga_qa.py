"""python test_mehnga_qa.py : the cause classifier and the clip picker of mehnga_qa.py, on made-up results. No models,
no audio."""
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import mehnga_qa as m


def metrics(**over):
    base = dict(agree=0.96, agree_wide=0.99, back_agree=0.99, line_agree=0.98, lost_run=1, overlaps=0, median_conf=-0.1,
                bad_conf_share=0.005, complete=dict(ok=True, missing_words=0, out_of_order=0),
                coverage=dict(speech_gap_s=1.0, cover=0.98), windows=[])
    base.update(over)
    return base


class Edges(unittest.TestCase):
    def test_a_gap_just_before_a_20_s_boundary_is_at_the_chunk_end(self):
        self.assertTrue(m.at_chunk_end(377.9, 379.3))   # 17.9 s to 19.3 s of a piece
        self.assertTrue(m.at_chunk_end(1479.6, 1481.3))  # across the boundary at 1480
        self.assertFalse(m.at_chunk_end(366.0, 367.0))   # the middle of a piece


class Causes(unittest.TestCase):
    def test_a_short_file_comes_first(self):
        causes = m.causes(metrics(complete=dict(ok=False, missing_words=1900, out_of_order=0)), length_ratio=0.544,
                          missing=[], disputed=[])
        self.assertEqual(causes[0][0], 'short file')

    def test_words_lost_at_chunk_ends(self):
        gaps = [dict(words=6, after=377.9, before=379.3)]
        causes = m.causes(metrics(complete=dict(ok=False, missing_words=6, out_of_order=0)), 1.0, gaps, [])
        self.assertEqual(causes[0][0], 'words missing at a 20 s chunk end')
        self.assertIn('6 words', causes[0][1])

    def test_words_missing_elsewhere_are_not_blamed_on_the_chunks(self):
        gaps = [dict(words=22, after=1108.6, before=1126.0), dict(words=1, after=366.0, before=366.5)]
        causes = m.causes(metrics(complete=dict(ok=False, missing_words=23, out_of_order=0)), 1.0, gaps, [])
        self.assertEqual(causes[0][0], 'words missing elsewhere')

    def test_a_long_disputed_stretch(self):
        causes = m.causes(metrics(lost_run=123), 1.0, [], [dict(words=123, start=1077.4, end=1162.1, text='ਗਉੜੀ ਮਹਲਾ')])
        self.assertEqual(causes[0][0], 'models disagree over a stretch')
        self.assertIn('17:57', causes[0][1])

    def test_an_opening_timed_on_the_wrong_line(self):
        causes = m.causes(metrics(complete=dict(ok=False, missing_words=49, out_of_order=0)), 1.0, [dict(words=49, after=1.4, before=1.8)], [],
                          opening=(0, 7))
        self.assertEqual(causes[0][0], 'opening timed on the wrong line')
        self.assertEqual(m.causes(metrics(), 1.0, [], [], opening=(5, 6)), [])  # a heading apart is not wrong

    def test_a_passing_track_has_no_cause(self):
        self.assertEqual(m.causes(metrics(), 1.0, [], []), [])


class Clips(unittest.TestCase):
    def test_clock(self):
        self.assertEqual(m.clock(1077.4), '17:57')

    def test_clips_come_from_different_tracks_and_controls_only_from_passed_ones(self):
        suspects = [dict(track=f't{i % 4}', score=i, start=10.0 * i) for i in range(12)]
        passed = [dict(track=f'p{i}', start=5.0) for i in range(9)]
        chosen, controls = m.pick_clips(suspects, passed, want=4, controls=5, seed=1)
        self.assertEqual(sorted(c['track'] for c in chosen), ['t0', 't1', 't2', 't3'])
        self.assertEqual(len(controls), 5)
        self.assertTrue(all(c['track'].startswith('p') for c in controls))


@unittest.skipUnless(sys.platform == 'win32', 'the run script is PowerShell')
class RunQa(unittest.TestCase):
    """run-qa.ps1 with a stand-in for python: it notes what it was asked, with the settings it was given."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix='timing-qa-'))
        for d in ('shared/models', 'shared/text', 'run/state/status'):
            (self.tmp / d).mkdir(parents=True)
        self.fake = self.tmp / 'python.cmd'
        self.fake.write_text('@echo off\necho %2 ctx=%TIMING_CONTEXT_S% open=%TIMING_OPENING_MATCH% >> "%TIMING_HOME%\\calls.txt"\n')
        (self.tmp / 'list.txt').write_text('mehnga-001\nmehnga-005\n')

    def go(self):
        script = Path(__file__).resolve().parent / 'run-qa.ps1'
        subprocess.run(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', str(script), '-Dir', str(self.tmp / 'run'),
                        '-List', str(self.tmp / 'list.txt'), '-Context', '5', '-OpeningMatch', '-Shared', str(self.tmp / 'shared'),
                        '-Python', str(self.fake)], capture_output=True, timeout=120, check=True)
        calls = self.tmp / 'run' / 'calls.txt'
        return [line.split() for line in calls.read_text().splitlines()] if calls.exists() else []

    def test_a_finished_track_is_not_run_again(self):
        (self.tmp / 'run' / 'state' / 'status' / 'mehnga-001.json').write_text('{}')
        self.assertEqual(self.go(), [['mehnga-005', 'ctx=5', 'open=1']])

    def test_a_stop_file_stops_it(self):
        (self.tmp / 'run' / 'STOP').write_text('')
        self.assertEqual(self.go(), [])


if __name__ == '__main__':
    unittest.main(verbosity=1)
