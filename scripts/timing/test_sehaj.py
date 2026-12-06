"""python test_sehaj.py : Giani Mehnga Singh's Sehaj Paath in the timing run: his files as audio, the text by Ang, the
shared boundary Angs, the pilot gate for paath alone, and the run's queue. No models, no network, no real audio."""
import csv
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
TMP = Path(tempfile.mkdtemp(prefix='timing-sehaj-'))
os.environ['TIMING_HOME'] = str(TMP / 'home')
os.environ['TIMING_SEHAJ_AUDIO'] = str(TMP / 'audio')

import numpy as np  # noqa: E402

import align  # noqa: E402
import gate  # noqa: E402
import qa  # noqa: E402
import sehaj  # noqa: E402
import texts  # noqa: E402
import track  # noqa: E402
from classify import classify  # noqa: E402
from common import STATUS, WORK, is_marker, mms_tokens, write_json  # noqa: E402


class Tracks(unittest.TestCase):
    def test_all_143_have_their_exact_file(self):
        tracks = sehaj.tracks()
        self.assertEqual(len(tracks), 143)
        self.assertEqual(tracks[0]['id'], 'mehnga-001')
        self.assertEqual(sehaj.source_path(tracks[0]), TMP / 'audio' / 'SGGS Ang-0001-0013.mp3')
        self.assertEqual((tracks[69]['title'], tracks[69]['file']), ('SGGS Ang-0696-0705', 'SGGS Ang-0695-0705.mp3'))

    def test_classified_as_paath_with_text_by_ang(self):
        c = classify(sehaj.track('mehnga-003'))
        self.assertEqual((c['category'], c['group']), ('Guru Granth Sahib paath (by Ang)', 'sggs'))
        self.assertEqual(c['target'], dict(type='ang', mode='paath', partial=True, angs=[22, 28], shared=[True, True]))

    def test_which_ends_are_shared(self):
        self.assertEqual(classify(sehaj.track('mehnga-001'))['target']['shared'], [False, False])
        self.assertEqual(classify(sehaj.track('mehnga-002'))['target']['shared'], [False, True])
        self.assertEqual(classify(sehaj.track('mehnga-143'))['target']['shared'], [True, False])


class Text(unittest.TestCase):
    def test_angs_are_fetched_once_in_order_and_unaltered(self):
        asked = []

        def fake(url, tries=4):
            ang = int(url.split('/angs/')[1].split('/')[0])
            asked.append(ang)
            return dict(page=[dict(verseId=ang * 10 + n, shabadId=ang, lineNo=n, verse=dict(unicode=f'ਪੰਨਾ {ang} {n} ॥')) for n in (1, 2)])

        real, texts.get = texts.get, fake
        try:
            first = texts.ang_range(22, 23)
            again = texts.ang_range(22, 23)
        finally:
            texts.get = real
        self.assertEqual(asked, [22, 23])
        self.assertEqual(first, again)
        self.assertEqual([(v['ang'], v['line']) for v in first], [(22, 1), (22, 2), (23, 1), (23, 2)])
        self.assertEqual(first[0]['gur'], 'ਪੰਨਾ 22 1 ॥')

    def test_an_empty_page_is_an_error(self):
        real, texts.get = texts.get, lambda url, tries=4: dict(page=[])
        try:
            with self.assertRaises(RuntimeError):
                texts.ang_range(9, 9)
        finally:
            texts.get = real


class HeadingsAsRead(unittest.TestCase):
    """He reads the number after Mahalla / Ghar as an ordinal word, and the abbreviation as the whole word."""

    LINES = [dict(words=['ਸਿਰੀਰਾਗੁ', 'ਮਹਲਾ', '੩', 'ਘਰੁ', '੧', '॥']), dict(words=['ਮਃ', '੫', '॥']), dict(words=['ਨਾਮੁ', '੧', '॥'])]

    def test_what_the_aligner_listens_for(self):
        said = [ln['say'] for ln in sehaj.as_read(self.LINES)]
        self.assertEqual(said[0][1], ['ਮਹਲਾ', 'ਤੀਜਾ'])
        self.assertEqual(said[0][3], ['ਘਰੁ', 'ਪਹਿਲਾ'])
        self.assertEqual(said[1][0], ['ਮਹਲਾ', 'ਪੰਜਵਾ'])
        self.assertEqual(said[2], [['ਨਾਮੁ'], ['੧'], ['॥']])  # a verse number is not touched

    def test_the_text_is_not_changed_and_numbers_stay_silent(self):
        lines = sehaj.as_read(self.LINES)
        self.assertEqual([ln['words'] for ln in lines], [ln['words'] for ln in self.LINES])
        units = align.build_units(lines, mms_tokens, is_marker)
        self.assertEqual(sorted(set(units[0]['own'])), [0, 1, 3])  # the same words are placed as before
        self.assertEqual(units[0]['toks'][units[0]['own'].index(1):][:len(mms_tokens('ਮਹਲਾ') + mms_tokens('ਤੀਜਾ'))],
                         mms_tokens('ਮਹਲਾ') + mms_tokens('ਤੀਜਾ'))
        self.assertEqual(units[2]['toks'], mms_tokens('ਨਾਮੁ'))


class OpeningLine(unittest.TestCase):
    """A recording that shares its first Ang may start part way down it: find the line from what is heard at first."""
    LINES = [dict(words=w.split()) for w in ('ਸੋਰਠਿ ਮਹਲਾ ੫ ॥', 'ਗੁਰ ਪੂਰੈ ਕੀਤੀ ਪੂਰੀ ॥', 'ਪ੍ਰਭੁ ਰਵਿ ਰਹਿਆ ਭਰਪੂਰੀ ॥', 'ਸੋਰਠਿ ਮਹਲਾ ੫ ॥',
                                             'ਦੁਖ ਭੰਜਨ ਤੇਰਾ ਨਾਮੁ ਜੀ ॥', 'ਆਠ ਪਹਰ ਆਰਾਧੀਐ ਪੂਰਨ ਸਤਿਗੁਰ ਗਿਆਨੁ ॥')]

    def heard(self, lines):
        """Letter scores that spell these lines, each letter two frames and a blank."""
        ids = [t for i in lines for w in self.LINES[i]['words'] if not is_marker(w) for t in mms_tokens(w)]
        em = np.full((len(ids) * 3 + 100, 32), -12.0, np.float32)
        em[:, 0] = -0.01
        for k, t in enumerate(ids):
            em[3 * k:3 * k + 2, t] = -0.01
            em[3 * k:3 * k + 2, 0] = -12.0
        return em

    def test_it_starts_at_the_later_heading_that_is_followed_by_what_is_heard(self):
        self.assertEqual(track.opening_line(self.heard([3, 4, 5]), self.LINES, 6), 3)

    def test_from_the_top_when_that_is_what_is_heard(self):
        self.assertEqual(track.opening_line(self.heard([0, 1, 2, 3]), self.LINES, 6), 0)

    def test_silence_starts_at_the_top(self):
        self.assertEqual(track.opening_line(self.heard([]), self.LINES, 6), 0)

    def picked_start(self, partial, opening_match):
        """pick_bani's starting line; each of the two guesses answers with its own line, to see which one was asked."""
        verses = [dict(id=n, gur=' '.join(ln['words']), shabad=1, ang=1, line=n) for n, ln in enumerate(self.LINES)]
        real = texts.bani, sehaj.OPENING_MATCH, track.start_guess, track.opening_line
        texts.bani = lambda bani_id: dict(name='x', english='x', variants=dict(long=verses))
        sehaj.OPENING_MATCH = opening_match
        track.start_guess = lambda em, lines, among=None: 1
        track.opening_line = lambda em, lines, among, seconds=30: 3 if among == len(lines) else -1
        try:
            return track.pick_bani(self.heard([3, 4, 5]), dict(type='bani', ids=[31], mode='paath', partial=partial))['start']
        finally:
            texts.bani, sehaj.OPENING_MATCH, track.start_guess, track.opening_line = real

    def test_a_part_of_a_bani_uses_the_opening_match_when_asked(self):
        self.assertEqual(self.picked_start(True, True), 3)

    def test_without_the_switch_a_part_of_a_bani_is_guessed_as_before(self):
        self.assertEqual(self.picked_start(True, False), 1)

    def test_a_whole_bani_starts_at_the_top_either_way(self):
        self.assertEqual((self.picked_start(False, True), self.picked_start(False, False)), (0, 0))


class Boundaries(unittest.TestCase):
    """Three Angs of two lines of two words; (line, word, start, end, conf, occurrence)."""
    LINES = [[0, 1]] * 6
    ANGS = [22, 22, 23, 23, 24, 24]

    def words(self, lines):
        return [(li, wi, li + wi * 0.5, li + wi * 0.5 + 0.2, -0.1, li) for li in lines for wi in (0, 1)]

    def done(self, lines, shared):
        required = sehaj.required_words(self.LINES, self.ANGS, [22, 24], shared)
        return qa.complete(self.words(lines), self.LINES, 'paath', True, required=required)['ok']

    def test_part_of_a_shared_ang_may_be_unread(self):
        self.assertTrue(self.done([1, 2, 3, 4], [True, True]))

    def test_an_ang_of_its_own_must_be_read_to_its_end(self):
        self.assertFalse(self.done([1, 2, 3, 4], [False, True]))
        self.assertFalse(self.done([1, 2, 3, 4], [True, False]))
        self.assertTrue(self.done([0, 1, 2, 3, 4], [False, True]))

    def test_the_middle_may_not_be_lost(self):
        self.assertFalse(self.done([0, 1], [False, True]))
        self.assertFalse(self.done([1, 3, 4], [True, True]))


class Gate(unittest.TestCase):
    def pilot(self, tid, agree, status):
        write_json(STATUS / f'{tid}.json', dict(status=status, tier='verified-word'))
        write_json(WORK / tid / 'report.json', dict(mode='paath', metrics=dict(words=100, agree=agree, agree_wide=1.0)))

    def test_a_paath_only_pilot_is_judged_on_paath(self):
        for tid in ('mehnga-003', 'mehnga-072', 'mehnga-142'):
            self.pilot(tid, 0.95, 'aligned')
        ids = ['mehnga-003', 'mehnga-072', 'mehnga-142']
        self.assertEqual(gate.main(ids, modes=['paath']), 0)
        self.assertEqual(gate.main(ids), 1)  # the first, two-group gate is unchanged
        self.pilot('mehnga-003', 0.60, 'aligned')
        self.assertEqual(gate.main(ids, modes=['paath']), 1)

    def test_a_track_that_did_not_run_fails_the_gate(self):
        self.pilot('mehnga-010', 0.99, 'aligned')
        self.assertEqual(gate.main(['mehnga-010', 'mehnga-011'], modes=['paath']), 1)


@unittest.skipUnless(sys.platform == 'win32', 'the run script is PowerShell')
class Queue(unittest.TestCase):
    def test_paath_only_takes_the_mehnga_tracks(self):
        home = TMP / 'queue'
        home.mkdir()
        rows = [('mehnga-001', 'Guru Granth Sahib paath (by Ang)', 'SGGS Ang 1-13', 'not-started'),
                ('mehnga-002', 'Guru Granth Sahib paath (by Ang)', 'SGGS Ang 14-22', 'blocked'),
                ('aaaaaaaaaaaa', 'Nitnem bani', 'BaniDB bani 2', 'not-started'),
                ('bbbbbbbbbbbb', 'Nitnem bani (sung)', 'BaniDB bani 2', 'not-started'),
                ('cccccccccccc', 'kirtan', 'BaniDB SGGS shabad (identified from the audio)', 'not-started')]
        with open(home / 'manifest.csv', 'w', encoding='utf-8-sig', newline='') as f:
            w = csv.writer(f)
            w.writerow(['order', 'id', 'category', 'title', 'text', 'status'])
            for n, (tid, cat, text, status) in enumerate(rows):
                w.writerow([n + 1, tid, cat, tid, text, status])
        fake = home / 'python.cmd'  # stands for python: notes what it was asked to run, and fails
        fake.write_text('@echo off\r\necho %* >> "%TIMING_HOME%\\calls.txt"\r\nexit /b 1\r\n')
        env = dict(os.environ, TIMING_HOME=str(home), TIMING_PYTHON=str(fake), TIMING_DATA=str(home / 'data'), TIMING_BACKUP=str(home / 'backup'))
        subprocess.run(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', str(HERE / 'run-timing.ps1'), '-Action', 'run', '-PlainPaathOnly'],
                       env=env, capture_output=True, timeout=120)
        calls = (home / 'calls.txt').read_text(errors='replace')
        asked = [t for t, *_ in rows if f'"{t}"' in calls]
        self.assertEqual(asked, ['mehnga-001', 'aaaaaaaaaaaa'])


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    unittest.main(verbosity=1)
