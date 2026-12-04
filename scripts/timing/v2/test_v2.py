"""python test_v2.py : the scorer for corrections made by ear, the correction pages, and (as they are added) the second
generation decoder. Synthetic input only; no audio, no models."""
import contextlib
import io
import json
import re
import tempfile
import random
import unittest
from pathlib import Path

import numpy as np

import v2common  # noqa: F401  (puts the first generation on the path)
import align
import benchmark
import correct as pages
import decode2
from test_timing import make_lines, starts, synth, units_of


def item(words, checked=True, kind='kirtan', track='t1'):
    return dict(item=f'{track}@0', track=track, kind=kind, checked=checked, words=words)


def word(w, model, start=None, verdict='ok'):
    return dict(w=w, model_start=model, start=model if start is None else start, verdict=verdict)


class Scorer(unittest.TestCase):
    def test_unchecked_clips_count_only_what_the_listener_changed(self):
        it = item([word('a', 1.0), word('b', 2.0, 2.5, 'moved')], checked=False)
        r = benchmark.score([it], {'t1': [('a', 1.0), ('b', 2.5)]})['kirtan']
        self.assertEqual(r['words'], 1)
        self.assertEqual(r['within'], 1.0)

    def test_shares_use_the_tolerance_of_the_kind_and_a_missing_word_is_a_miss(self):
        words = [word('a', 1.0), word('b', 2.0), word('c', 3.0), word('d', 4.0)]
        got = {'t1': [('a', 1.2), ('b', 2.9), ('c', 4.5)]}  # d never placed
        r = benchmark.score([item(words)], got)['kirtan']
        self.assertEqual((r['words'], r['within'], r['wide'], r['missing']), (4, 0.25, 0.5, 1))
        paath = benchmark.score([item(words, kind='nitnem')], got)['nitnem']
        self.assertEqual(paath['within'], 0.0)  # 150 ms

    def test_a_word_marked_wrong_is_a_miss_only_when_the_method_puts_it_there_too(self):
        it = item([word('a', 5.0, verdict='wrong')])
        self.assertEqual(benchmark.score([it], {'t1': [('a', 5.1)]})['kirtan']['within'], 0.0)
        self.assertEqual(benchmark.score([it], {'t1': [('a', 9.0)]})['kirtan']['within'], 1.0)

    def test_each_placed_word_answers_one_heard_word(self):
        it = item([word('a', 1.0), word('a', 1.4)])
        r = benchmark.score([it], {'t1': [('a', 1.2)]})['kirtan']
        self.assertEqual(r['missing'], 1)

    def test_without_another_timing_the_times_shown_on_the_page_are_scored(self):
        export = dict(format='timing-corrections', items=[item([word('a', 1.0), word('b', 2.0, 3.0, 'moved')])])
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / 'export.json'
            path.write_text(json.dumps(export), encoding='utf-8')
            out = io.StringIO()
            with contextlib.redirect_stdout(out):
                benchmark.main([str(path)])
        self.assertIn('2 words judged by ear: 50.0% within 250 ms', out.getvalue())
        self.assertIn('0 not placed', out.getvalue())


class Pages(unittest.TestCase):
    ITEMS = [dict(item='t1@10.0', track='t1', kind='kirtan', title='One </script>', offset=10.0, duration=3.0,
                  audio='data:audio/wav;base64,AAAA', lines=[[['ਸਤਿ', 10.5, 11.0, 1], ['ਨਾਮੁ', None, None, 1]]])]

    def test_page_has_the_correction_controls_and_cannot_be_broken_by_a_title(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / 'x.html'
            pages.write(p, 'Sheet', 'intro', self.ITEMS, key='k')
            html = p.read_text(encoding='utf-8')
        for need in ('Export corrections', 'Wrong', 'timing-corrections', 'checked'):
            self.assertIn(need, html)
        self.assertEqual(html.count('</script>'), 1)
        self.assertNotRegex(html, re.compile(r'https?://'))  # works with no network, sends nothing anywhere
        data = json.loads(html.split('const ITEMS=')[1].split(';\n')[0])
        self.assertEqual(data[0]['title'], 'One </script>')


class Decoder(unittest.TestCase):
    def test_a_held_vowel_the_model_is_unsure_of_does_not_break_the_word(self):
        lines = make_lines(3)
        em, truth = synth(lines, [0, 1, 2])
        line, wi, frame = truth[7]  # line 1, word 2: three seconds of "heard nothing in particular" after its 1st letter
        flat = np.full((150, em.shape[1]), -6.0, np.float32)
        em = np.concatenate([em[:frame + 1], flat, em[frame + 1:]])
        units = units_of(lines)
        occ, _ = align.align(decode2.stretch_floor(em, -3.0), units, 'kirtan')
        got = {(l, w): s for l, w, s in starts(occ)}
        self.assertAlmostEqual(got[(1, 3)], truth[8][2] + 150, delta=12)
        self.assertTrue(np.array_equal(em[:, 1:], decode2.stretch_floor(em, -3.0)[:, 1:]))  # letters untouched

    def test_two_stage_keeps_the_lines_and_places_words_inside_their_line(self):
        lines = make_lines(4)
        em, truth = synth(lines, [0, 1, ('rest', 3), 1, 2, 3])
        units = units_of(lines)
        occ, _ = align.align(em, units, 'kirtan')
        again = decode2.two_stage(em, units, occ)
        self.assertEqual([o['line'] for o in again], [0, 1, 1, 2, 3])
        want = [f for _, _, f in truth]
        got = [s for _, _, s in starts(again)]
        self.assertEqual(len(got), len(want))
        self.assertLessEqual(max(abs(a - b) for a, b in zip(got, want)), 5)

    def test_a_missed_repeat_does_not_cost_the_repeat_that_was_found(self):
        truth = [[0, 0, 1.0, 0], [0, 0, 50.0, 1]]
        occ = [dict(line=0, words=[dict(i=0, start=2505, end=2510, conf=-1)])]  # 50.1 s: the second singing only
        r = decode2.truth_score(occ, truth)
        self.assertEqual((r['words'], r['w250']), (2, 0.5))

    def test_truth_score_counts_each_sung_word_once(self):
        truth = [[0, 0, 1.0, 0], [0, 0, 5.0, 1]]
        occ = [dict(line=0, words=[dict(i=0, start=55, end=60, conf=-1)])]  # 1.1 s
        r = decode2.truth_score(occ, truth)
        self.assertEqual((r['words'], r['w250'], r['w1000']), (2, 0.5, 0.5))


class Confidence(unittest.TestCase):
    def test_the_fitted_chance_follows_how_often_words_were_right(self):
        import calib
        rng = np.random.default_rng(1)
        agree = rng.integers(0, 2, 4000).astype(float)
        right = (rng.random(4000) < np.where(agree > 0, 0.9, 0.2)).astype(float)
        x = np.stack([np.ones(4000), agree], axis=1)
        p = calib.predict(x, calib.fit(x, right))
        self.assertAlmostEqual(float(p[agree > 0].mean()), 0.9, delta=0.03)
        self.assertAlmostEqual(float(p[agree == 0].mean()), 0.2, delta=0.03)
        report = calib.reliability(p, right)
        self.assertEqual(report['thresholds'][1]['share_of_words'], round(float((p >= 0.9).mean()), 3))

    def test_the_listening_plan_takes_different_titles_first(self):
        import plan
        rows = [dict(id=str(i), title=t) for i, t in enumerate(['a', 'a', 'a', 'b', 'c'])]
        got = plan.spread(rows, 3, random.Random(1))
        self.assertEqual(sorted(r['title'] for r in got), ['a', 'b', 'c'])


if __name__ == '__main__':
    unittest.main(verbosity=1)
