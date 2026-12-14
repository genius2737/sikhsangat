"""python test_retry_mehnga.py : which combination retry_mehnga.py reports. No audio, no models."""
import unittest

from retry_mehnga import METHODS, closest, combos, pick
from retry_mehnga_report import homes_for, verdict


def row(status='aligned', tier='verified-word', methods=(), untimed=0, reason='', agree=0.9):
    return dict(status=status, tier=tier, methods=list(methods), untimed=untimed, reason=reason, agree=agree)


class Pick(unittest.TestCase):
    def test_every_combination_once_plainest_first(self):
        all_ = combos()
        self.assertEqual(len(all_), 2 ** len(METHODS))
        self.assertEqual(len({tuple(c) for c in all_}), len(all_))
        self.assertEqual(all_[0], [])

    def test_no_pass(self):
        self.assertIsNone(pick([row('needs-review'), row('unverified')]))

    def test_all_text_timed_beats_untimed_headings(self):
        full = row(tier='line-level', methods=['opening', 'repair'])
        self.assertIs(pick([row(untimed=1, methods=['heading-lines']), full]), full)

    def test_word_level_then_fewest_methods(self):
        few = row(methods=['repair'])
        self.assertIs(pick([row(tier='line-level'), row(methods=['opening', 'repair']), few]), few)

    def test_closest_failure_has_fewest_failed_checks(self):
        one = row('needs-review', reason='1 words missing', agree=0.8)
        self.assertIs(closest([row('needs-review', reason='a; b'), one]), one)


class Verdict(unittest.TestCase):
    def test_not_finished_until_every_home_ran(self):
        failed = dict(best=None, closest=row('needs-review', reason='x'))
        self.assertEqual(verdict({'ctx5': failed}, ['ctx5', 'ctx1'])[0], 'not finished')
        self.assertEqual(verdict({'ctx5': failed, 'ctx1': failed}, ['ctx5', 'ctx1'])[0], 'still failing')

    def test_pass_on_original_audio_before_a_copy(self):
        found = {'ctx5-corrected': dict(best=row()), 'ctx1': dict(best=row(tier='line-level'))}
        self.assertEqual(verdict(found, homes_for('mehnga-136'))[:2], ('PASS', 'ctx1'))

    def test_broken_file_is_only_timed_on_its_copy(self):
        self.assertEqual(homes_for('mehnga-047'), ['ctx5-corrected', 'ctx1-corrected'])


if __name__ == '__main__':
    unittest.main()
