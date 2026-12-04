"""python test_run_v2.py : the real run-v2.ps1 against a temporary TIMING_HOME, with a stub in place of track.py.
Windows only. It never touches the real work folder, audio, or any running process."""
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

STUB = '''import json, os, sys
from pathlib import Path
home = Path(os.environ["TIMING_HOME"])
tid = sys.argv[1]
with open(home / "calls.txt", "a") as f:
    f.write(" ".join(sys.argv[1:]) + "\\n")
plan = json.loads((home / "plan.json").read_text()).get(tid, "ok")
if plan == "fail":
    sys.exit("boom")
if plan == "stop":
    (home / "state" / "STOP-v2").write_text("now")
(home / "state" / "status" / (tid + ".json")).write_text(json.dumps(dict(id=tid, status="aligned", tier="verified-word", published=True, context_s=5)))
'''


@unittest.skipUnless(os.name == 'nt', 'PowerShell runner')
class Runner(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        self.scripts, self.home = root / 'scripts', root / 'timing'
        self.status = self.home / 'state' / 'status'
        for d in (self.scripts, self.status):
            d.mkdir(parents=True)
        shutil.copy(HERE / 'run-v2.ps1', self.scripts)
        (self.scripts / 'track.py').write_text(STUB)
        (self.scripts / 'report.py').write_text('print("report")\n')
        self.env = dict(os.environ, TIMING_APPROOT=str(root), TIMING_HOME=str(self.home), TIMING_PYTHON=sys.executable,
                        TIMING_DATA=str(root / 'data'), TIMING_BACKUP=str(root / 'backup'), TIMING_WAIT_SECONDS='1')
        self.rows([('n1', 'Nitnem bani', 'BaniDB bani 2'), ('n2', 'Dasam Granth bani', 'BaniDB bani 9'), ('mehnga-001', 'Guru Granth Sahib paath (by Ang)', 'SGGS Ang 1-5'),
                   ('s1', 'Nitnem bani (sung)', 'BaniDB bani 2'), ('k1', 'kirtan', 'BaniDB SGGS shabad (identified from the audio)'), ('d1', 'katha', '')])
        for i in ('n1', 'n2', 'mehnga-001'):
            self.finished(i, status='needs-review', tier='unverified')
        self.plan({})

    def rows(self, items):
        with open(self.home / 'manifest.csv', 'w', encoding='utf-8-sig', newline='') as f:
            w = csv.writer(f)
            w.writerow(['order', 'id', 'category', 'title', 'text', 'status'])
            for n, (i, cat, text) in enumerate(items, 1):
                w.writerow([n, i, cat, i, text, 'not-started' if text else 'blocked'])

    def finished(self, tid, **fields):
        (self.status / f'{tid}.json').write_text(json.dumps(dict(dict(id=tid, status='aligned'), **fields)))

    def plan(self, plan):
        (self.home / 'plan.json').write_text(json.dumps(plan))

    def command(self, *args):
        return ['powershell.exe', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', str(self.scripts / 'run-v2.ps1'), *args]

    def ps(self, *args):
        return subprocess.run(self.command(*args), env=self.env, capture_output=True, text=True, timeout=120)

    def calls(self):
        f = self.home / 'calls.txt'
        return [line.split()[0] for line in f.read_text().splitlines()] if f.exists() else []

    def log(self):
        try:
            return (self.home / 'logs' / 'v2-progress.log').read_text(encoding='utf-8-sig')
        except (FileNotFoundError, PermissionError):
            return ''

    def test_only_recited_text_that_did_not_pass_and_the_old_result_is_kept(self):
        self.finished('n2', status='aligned', published=True)  # passed before: left alone
        r = self.ps('-Action', 'run')
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertEqual(self.calls(), ['n1', 'mehnga-001'])  # not the sung bani, kirtan or katha
        kept = json.loads((self.home / 'state' / 'status-before-v2' / 'n1.json').read_text(encoding='utf-8-sig'))
        self.assertEqual(kept['status'], 'needs-review')
        self.assertFalse((self.home / 'state' / 'v2.lock').exists())

    def test_resumes_stop_file_and_three_tries(self):
        self.plan({'n1': 'stop'})
        self.ps('-Action', 'run')
        self.assertEqual(self.calls(), ['n1'])
        self.plan({'n2': 'fail'})
        self.ps('-Action', 'run')
        self.assertEqual(self.calls(), ['n1', 'n2', 'n2', 'n2', 'mehnga-001'])
        s = json.loads((self.status / 'n2.json').read_text(encoding='utf-8-sig'))
        self.assertEqual((s['status'], s['context_s']), ('failed', 5))
        self.ps('-Action', 'run')
        self.assertEqual(len(self.calls()), 5)

    def test_waits_for_a_live_paath_run_refuses_a_second_copy_and_can_be_stopped(self):
        alive = self.home / 'paath-alive'
        alive.write_text('x')
        wait = 'import os, sys, time\nend = time.time() + 90\nwhile os.path.exists(sys.argv[1]) and time.time() < end: time.sleep(0.2)'
        paath = subprocess.Popen([sys.executable, '-c', wait, str(alive)])  # ends by itself when the flag file goes
        self.addCleanup(paath.wait)
        self.addCleanup(alive.unlink, missing_ok=True)
        ticks = subprocess.run(['powershell.exe', '-NoProfile', '-Command', f'(Get-Process -Id {paath.pid}).StartTime.ToUniversalTime().Ticks'],
                               capture_output=True, text=True).stdout.strip()
        lock = self.home / 'state' / 'run.lock'
        lock.write_text(json.dumps(dict(pid=paath.pid, processStart=int(ticks), started='x')))
        run = subprocess.Popen(self.command('-Action', 'run'), env=self.env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.addCleanup(run.kill)
        end = time.time() + 60
        while 'waiting' not in self.log() and time.time() < end:
            time.sleep(0.3)
        self.assertIn('waiting for the paath run', self.log())
        self.assertEqual(self.calls(), [])
        self.assertIn('waiting for the paath run', self.ps('-Action', 'status').stdout)
        self.assertEqual(self.ps('-Action', 'run').returncode, 3)
        self.ps('-Action', 'stop')
        self.assertEqual(run.wait(timeout=60), 0, self.log())
        self.assertEqual(self.calls(), [])
        self.assertTrue(lock.exists())
        self.assertFalse((self.home / 'state' / 'STOP').exists(), 'only the v2 STOP file is written')

    def test_waits_while_the_paath_set_has_recordings_never_done(self):
        (self.status / 'mehnga-001.json').unlink()
        run = subprocess.Popen(self.command('-Action', 'run'), env=self.env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.addCleanup(run.kill)
        end = time.time() + 60
        while 'not done' not in self.log() and time.time() < end:
            time.sleep(0.3)
        self.assertIn('not done', self.log())
        self.ps('-Action', 'stop')
        self.assertEqual(run.wait(timeout=60), 0)
        self.assertEqual(self.calls(), [])


if __name__ == '__main__':
    unittest.main(verbosity=2)
