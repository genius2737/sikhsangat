"""python test_run_kirtan.py : the real run-kirtan.ps1 against a temporary TIMING_HOME, with a stub in place of
track.py. Windows only. It never touches the real work folder, audio, or any running process."""
import csv
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent

# Stands in for track.py: records the call, then passes, fails, or asks for a stop, as plan.json says.
STUB = '''import json, os, sys
from pathlib import Path
home = Path(os.environ["TIMING_HOME"])
tid = sys.argv[1]
with open(home / "calls.txt", "a") as f:
    f.write(" ".join(sys.argv[1:]) + "\\n")
plan = json.loads((home / "plan.json").read_text()).get(tid, "ok")
left = Path(os.environ["TIMING_STEMS"]) / tid
left.mkdir(parents=True, exist_ok=True)
(left / "vocals.wav").write_bytes(b"x")
if plan == "fail":
    sys.exit("boom")
if plan == "stop":
    (home / "state" / "STOP-kirtan").write_text("now")
(home / "state" / "status" / (tid + ".json")).write_text(json.dumps(dict(id=tid, status="unverified", tier="unverified", separated=True)))
'''


@unittest.skipUnless(os.name == 'nt', 'PowerShell runner')
class Runner(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        self.scripts, self.home, self.stems = root / 'scripts', root / 'timing', root / 'stems'
        self.status = self.home / 'state' / 'status'
        for d in (self.scripts, self.status, self.stems):
            d.mkdir(parents=True)
        shutil.copy(HERE / 'run-kirtan.ps1', self.scripts)
        (self.scripts / 'track.py').write_text(STUB)
        (self.scripts / 'report.py').write_text('print("report")\n')
        self.env = dict(os.environ, TIMING_APPROOT=str(root), TIMING_HOME=str(self.home), TIMING_STEMS=str(self.stems),
                        TIMING_PYTHON=sys.executable, TIMING_SEP_PYTHON=sys.executable, TIMING_DATA=str(root / 'data'),
                        TIMING_BACKUP=str(root / 'backup'), TIMING_WAIT_SECONDS='1')
        self.rows([('k1', 'kirtan'), ('k2', 'kirtan'), ('k3', 'kirtan'), ('n1', 'Nitnem bani')])
        self.finished('n1')  # the paath-only set is complete unless a test says otherwise
        self.plan({})

    def rows(self, items, blocked=()):
        with open(self.home / 'manifest.csv', 'w', encoding='utf-8-sig', newline='') as f:
            w = csv.writer(f)
            w.writerow(['order', 'id', 'category', 'title', 'text', 'status'])
            for n, (i, cat) in enumerate(items, 1):
                text = 'BaniDB SGGS shabad (identified from the audio)' if cat == 'kirtan' else 'BaniDB bani 2'
                w.writerow([n, i, cat, i, text, 'blocked' if i in blocked else 'not-started'])

    def finished(self, tid, **fields):
        (self.status / f'{tid}.json').write_text(json.dumps(dict(dict(id=tid, status='aligned', published=True), **fields)))

    def plan(self, plan):
        (self.home / 'plan.json').write_text(json.dumps(plan))

    def command(self, *args):
        return ['powershell.exe', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', str(self.scripts / 'run-kirtan.ps1'), *args]

    def ps(self, *args):
        return subprocess.run(self.command(*args), env=self.env, capture_output=True, text=True, timeout=120)

    def calls(self):
        f = self.home / 'calls.txt'
        return [line.split()[0] for line in f.read_text().splitlines()] if f.exists() else []

    def log(self, name='kirtan-progress.log'):
        f = self.home / 'logs' / name
        try:
            return f.read_text(encoding='utf-8-sig')
        except (FileNotFoundError, PermissionError):  # not there yet, or PowerShell is writing it
            return ''

    def wait_for(self, what, seconds=60):
        end = time.time() + seconds
        while time.time() < end:
            if what():
                return
            time.sleep(0.3)
        self.fail('timed out; log:\n' + self.log())

    def test_runs_only_kirtan_with_separation_and_cleans_the_stems(self):
        r = self.ps('-Action', 'run')
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertEqual(self.calls(), ['k1', 'k2', 'k3'])
        self.assertIn('--separate', (self.home / 'calls.txt').read_text())
        self.assertEqual(list(self.stems.iterdir()), [])
        self.assertFalse((self.home / 'state' / 'kirtan.lock').exists())

    def test_resumes_from_the_checkpoints_and_redoes_results_made_without_separation(self):
        self.finished('k1', status='unverified', separated=True)
        self.finished('k2', status='unverified')  # the earlier pilot, no separation
        self.ps('-Action', 'run')
        self.assertEqual(self.calls(), ['k2', 'k3'])

    def test_a_blocked_recording_is_never_run(self):
        self.rows([('k1', 'kirtan'), ('k2', 'kirtan')], blocked=('k1',))
        self.ps('-Action', 'run')
        self.assertEqual(self.calls(), ['k2'])

    def test_a_publishing_run_redoes_what_passed_without_being_published(self):
        self.finished('k1', separated=True, published=False)
        self.finished('k2', separated=True, published=True)
        self.ps('-Action', 'run', '-Deploy')
        self.assertEqual(self.calls(), ['k1', 'k3'])

    def test_stop_file_stops_after_the_current_track_and_the_next_run_goes_on(self):
        self.plan({'k1': 'stop'})
        self.ps('-Action', 'run')
        self.assertEqual(self.calls(), ['k1'])
        self.plan({})
        self.ps('-Action', 'run')
        self.assertEqual(self.calls(), ['k1', 'k2', 'k3'])

    def test_a_track_is_tried_three_times_then_marked_failed(self):
        self.plan({'k2': 'fail'})
        self.ps('-Action', 'run')
        self.assertEqual(self.calls(), ['k1', 'k2', 'k2', 'k2', 'k3'])
        s = json.loads((self.status / 'k2.json').read_text(encoding='utf-8-sig'))
        self.assertEqual((s['status'], s['separated']), ('failed', True))
        self.assertEqual(list(self.stems.iterdir()), [])

    def test_several_failures_in_a_row_stop_the_run_and_say_why(self):
        self.rows([(f'k{i}', 'kirtan') for i in range(1, 9)])
        self.plan({f'k{i}': 'fail' for i in range(1, 9)})
        r = self.ps('-Action', 'run')
        self.assertNotEqual(r.returncode, 0)
        self.assertEqual(sorted(set(self.calls())), ['k1', 'k2', 'k3', 'k4', 'k5'])
        self.assertIn('5 recordings in a row failed', (Path(self.env['TIMING_APPROOT']) / 'STATUS.md').read_text(encoding='utf-8-sig'))

    def test_no_stems_drive_stops_before_any_track(self):
        self.env['TIMING_STEMS'] = 'Q:\\no-such-drive\\stems'
        r = self.ps('-Action', 'run')
        self.assertNotEqual(r.returncode, 0)
        self.assertEqual(self.calls(), [])
        self.assertIn('stems', self.log('kirtan-errors.log'))

    def test_waits_while_the_paath_run_is_alive_and_a_second_copy_is_refused(self):
        # Stands in for the paath run. It ends by itself when its flag file goes (or after 90 s): no python is killed.
        alive = self.home / 'paath-alive'
        alive.write_text('x')
        wait = 'import os, sys, time\nend = time.time() + 90\nwhile os.path.exists(sys.argv[1]) and time.time() < end: time.sleep(0.2)'
        paath = subprocess.Popen([sys.executable, '-c', wait, str(alive)])
        self.addCleanup(paath.wait)
        self.addCleanup(alive.unlink, missing_ok=True)
        ticks = subprocess.run(['powershell.exe', '-NoProfile', '-Command', f'(Get-Process -Id {paath.pid}).StartTime.ToUniversalTime().Ticks'],
                               capture_output=True, text=True).stdout.strip()
        lock = self.home / 'state' / 'run.lock'
        lock.write_text(json.dumps(dict(pid=paath.pid, processStart=int(ticks), started='x')))
        run = subprocess.Popen(self.command('-Action', 'run'), env=self.env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.addCleanup(run.kill)
        self.wait_for(lambda: 'waiting' in self.log())
        time.sleep(3)
        self.assertEqual(self.calls(), [])
        self.assertIn('waiting for the paath-only run', self.ps('-Action', 'status').stdout)
        self.assertEqual(self.ps('-Action', 'run').returncode, 3)
        alive.unlink()
        paath.wait(timeout=30)
        self.assertEqual(run.wait(timeout=90), 0, self.log())
        self.assertEqual(self.calls(), ['k1', 'k2', 'k3'])
        self.assertTrue(lock.exists(), 'the paath lock is not ours to remove')

    def test_waits_when_the_paath_run_ended_without_finishing_and_stop_ends_the_wait(self):
        (self.status / 'n1.json').unlink()
        run = subprocess.Popen(self.command('-Action', 'run'), env=self.env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.addCleanup(run.kill)
        self.wait_for(lambda: 'not done' in self.log())
        self.ps('-Action', 'stop')
        self.assertEqual(run.wait(timeout=60), 0, self.log())
        self.assertEqual(self.calls(), [])
        self.assertFalse((self.home / 'state' / 'STOP').exists(), 'only the kirtan STOP file is written')

    def test_status_when_nothing_runs(self):
        r = self.ps('-Action', 'status')
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn('NOT running', r.stdout)


if __name__ == '__main__':
    unittest.main(verbosity=2)
