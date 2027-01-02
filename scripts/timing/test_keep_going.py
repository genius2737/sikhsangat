"""python3 test_keep_going.py : keep_going.py against a temporary folder that looks like the PC's, with the real loop of
kirtan_remaining.py (handed over from the PC) and stand-ins for Windows, the internet and the sound model. Linux only.
KIRTAN_REMAINING=<path of kirtan_remaining.py> and, for the process that runs on the PC now, KEEP_GOING_1JAN=<its keep_going.py>."""
import json
import os
import signal
import subprocess
import sys
import tempfile
import textwrap
import time
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
LOOP = Path(os.environ.get('KIRTAN_REMAINING', str(HERE / 'kirtan_remaining.py')))
OLD = Path(os.environ.get('KEEP_GOING_1JAN', ''))

# Starts a keep_going.py as Windows would, with the stand-ins put in first. plan.json says what each recording gives:
# {"first": {id: [grade, lit]}, "voice": {...}, "secs": s per recording}. Every recording worked on is a line of calls.txt.
DRIVER = '''
import ctypes, json, os, subprocess, sys, time, types
from pathlib import Path
script = Path(sys.argv[1]); H = script.parent; R = H.parent; plan = json.loads((H / "plan.json").read_text())
class W:
    def __getattr__(s, n): return lambda *a: 0
ctypes.windll = types.SimpleNamespace(kernel32=W())
os.environ.update(TIMING_APPROOT=str(R), TIMING_HOME=str(R / "timing"), KR_HOME=str(H), KR_LIBRARY=str(R / "overnight/live-data/library.json"), KR_DATA_DIRS=str(R / "overnight/live-data"))
sys.path.insert(0, str(H / "app/scripts/timing")); sys.dont_write_bytecode = True
import kirtan_remaining as kr
def ticks(pid):
    try: return int(open(f"/proc/{pid}/stat").read().rsplit(")", 1)[1].split()[19]) * 100000
    except OSError: return None
kr._start_ticks = ticks; kr.POLL_SECONDS = .05; kr.free_memory = lambda: plan.get("free", 9) << 30
def real_worker(voice_only=False, threads=2):
    def work(row):
        tid, kind = row["id"], "voice" if voice_only else "first"
        busy = H / "busy"
        assert not busy.exists(), "two timings at once"
        busy.write_text(str(os.getpid()))
        try:
            with open(H / "calls.txt", "a") as f: f.write(f"{kind} {tid}\\n")
            assert (kr.AUDIO / f"{tid}.mp3").is_file(), tid
            time.sleep(plan.get("secs", 0))
            g = plan[kind].get(tid, ["C", .3])
            if g == "fail": raise RuntimeError("vocal separation failed: stand-in")
            out = kr.KR_HOME / tid; out.mkdir(parents=True, exist_ok=True)
            (out / "report.txt").write_text(f"grade {g[0]}\\nsinging explained {int(g[1]*100)}%, by {kind}\\n")
            if g[0] != "C": (out / "lines.json").write_text(json.dumps(dict(id=tid, grade=g[0], deployable="yes", by=kind)))
            return dict(grade=g[0], lit_share=g[1], audio_minutes=5)
        finally: busy.unlink()
    return work
if not plan.get("real"): kr.real_worker = real_worker
import urllib.request
class Ok:
    def close(s): 0
urllib.request.urlopen = lambda *a, **k: Ok()
run0 = subprocess.run
def run(a, **k):
    if a[0] == "schtasks":
        with open(H / "tasks-removed.txt", "a") as f: f.write(a[3] + "\\n")
        return None
    return run0(a, **k)
subprocess.run = run
sys.argv = [str(script)] + sys.argv[2:]
exec(compile(script.read_text(), str(script), "exec"), {"__file__": str(script), "__name__": "__main__"})
'''
T1, T2 = 'Sangat Saathi kirtan timing', 'Sangat Saathi kirtan timing 2'


@unittest.skipUnless(LOOP.is_file() and sys.platform == 'linux', 'needs kirtan_remaining.py (KIRTAN_REMAINING=...) and Linux')
class Rounds(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory(); self.addCleanup(t.cleanup)
        self.root = Path(t.name); self.h = self.root / 'timing-kirtan-remaining'; self.kids = []
        live = self.root / 'overnight/live-data'; app = self.h / 'app/scripts/timing'; files = self.root / 'audio-library/files'
        for d in (live, app, files, self.root / 'own', self.root / 'timing/state', self.root / 'timing/sep-venv/bin'): d.mkdir(parents=True)
        (app / 'kirtan_remaining.py').write_bytes(LOOP.read_bytes())
        for f in ('stems.py', 'separate.py'): (app / f).write_text('')
        (self.root / 'timing/sep-venv/bin/python').write_text('')
        (self.h / 'keep_going.json').write_text('\ufeff{"path": ["/nowhere"]}', encoding='utf-8')
        (self.root / 'driver.py').write_text(DRIVER)
        self.live, self.files = live, files
        self.new = self.h / 'keep_going.py'; self.new.write_bytes((HERE / 'keep_going.py').read_bytes())

    def tearDown(self):
        for p in self.kids:
            if p.poll() is None: p.kill()
            p.wait(); p.stdout.close()

    def library(self, rows, own=()):
        (self.live / 'library.json').write_text(json.dumps(dict(tracks=[dict(id=i, heading='Kirtan and Shabads', title='T ' + i, artist=r, url='', album='') for i, r in rows])))
        for i, _ in rows: (self.files / f'{i}.mp3').write_bytes(b'x')
        items = []
        for n, (i, r) in enumerate(own):
            (self.root / 'own' / f'{i}.mp3').write_bytes(b'x' * (n + 1)); items.append(dict(id=i, file=f'{i}.mp3', title='T ' + i, ragi=r, bytes=9))
        (self.live / 'kirtan-local.json').write_text(json.dumps(dict(format='x', root=str(self.root / 'own'), items=items)))

    def plan(self, **k): (self.h / 'plan.json').write_text(json.dumps(dict(dict(first={}, voice={}), **k)))
    def go(self, script=None, *args):
        p = subprocess.Popen([sys.executable, '-B', str(self.root / 'driver.py'), str(script or self.new), *args], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True); self.kids.append(p)
        return p
    def end(self, p, code=0): out = p.communicate(timeout=60)[0]; self.assertEqual(p.returncode, code, out + self.log() + ((self.h / '_state/console.log').read_text() if (self.h / '_state/console.log').exists() else '')); return out
    def text(self, name): f = self.h / name; return f.read_text() if f.exists() else ''
    def log(self): return self.text('_state/run.log')
    def calls(self): return [tuple(x.split()) for x in self.text('calls.txt').splitlines()]
    def grade(self, tid): return json.loads(self.text(f'{tid}/lines.json') or '{}').get('grade', 'C')
    def by(self, tid): return json.loads(self.text(f'{tid}/lines.json') or '{}').get('by')
    def wait(self, ok, secs=30):
        end = time.time() + secs
        while not ok():
            self.assertLess(time.time(), end, 'waited too long\n' + self.log()); time.sleep(.02)

    def test_both_rounds_keep_the_better_result_and_never_lose_the_first(self):
        a, b, c, d, e, f = (x * 12 for x in 'abcdef'); o = '1' * 16
        self.library([(a, 'R'), (b, 'R'), (c, 'R'), (d, 'R'), (e, 'R'), (f, 'R')], [(o, 'S')])
        self.plan(first={a: ['A', .9], b: ['B', .6], c: ['B', .7], d: ['C', .4], e: ['B', .65], f: ['C', .2], o: ['B', .6]},
                  voice={a: ['C', .1], b: ['A', .9], c: ['C', .3], d: ['B', .6], e: ['B', .9], f: 'fail', o: ['A', .8]})
        self.end(self.go())
        self.assertEqual([self.grade(x) for x in (a, b, c, d, e, f, o)], ['A', 'A', 'B', 'B', 'B', 'C', 'A'])
        self.assertEqual([self.by(x) for x in (a, b, c, d, e, o)], ['first', 'voice', 'first', 'voice', 'first', 'voice'], 'B again stays the first B')
        self.assertNotIn(('voice', a), self.calls(), 'an A is not made again')
        self.assertEqual([x for k, x in self.calls() if k == 'voice'][:5], [c, e, o, b, d], 'B before C, the most found first')
        self.assertEqual(json.loads(self.text(f'_first/{b}/lines.json'))['by'], 'first'); self.assertIn('by first', self.text(f'_first/{d}/report.txt'))
        self.assertFalse((self.h / '_first' / c).exists()); self.assertEqual(json.loads(self.text(f'_voice/{e}/lines.json'))['by'], 'voice', 'every second result stays in _voice')
        n = json.loads(self.text(f'_state/done/{b}.json')); self.assertEqual((n['grade'], n['voice'], n['first']['grade']), ('A', True, 'B'))
        self.assertEqual(self.calls().count(('voice', f)), 6, 'three tries, and three more at the end')
        self.assertEqual(self.text('tasks-removed.txt').splitlines(), [T1, T2])
        said = self.end(self.go(None, 'status')); self.assertIn('Grades: A 3, B 3, C 1', said); self.assertIn('3 became better', said)
        before = self.calls(); self.end(self.go()); self.assertEqual(self.calls(), before, 'started again: nothing is made twice')

    @unittest.skipUnless(OLD.is_file(), 'needs KEEP_GOING_1JAN')
    def test_the_process_of_1_january_goes_on_undisturbed_and_round_2_follows(self):
        ids = [f'{n:012x}' for n in range(1, 7)]; self.library([(i, f'R{i}') for i in ids]); self.plan(first={i: ['B', .6] for i in ids}, voice={ids[0]: ['A', .9]}, secs=.5)
        script = self.h / 'keep_going.py'; script.write_bytes(OLD.read_bytes())
        old = self.go(script); self.wait(lambda: len(self.calls()) >= 2)
        half = self.h / 'keep_going.py.new'; half.write_bytes((HERE / 'keep_going.py').read_bytes()); os.replace(half, script)  # as round2.ps1 does
        for _ in range(3): self.end(self.go(script))  # the second task and the first one, every half hour
        self.assertIsNone(old.poll(), 'the running process is still at work'); self.assertNotIn('already running', self.log()); self.assertNotIn('voice', str(self.calls()))
        self.assertIn('at work now', self.end(self.go(script, 'status')))
        self.wait(lambda: old.poll() is not None); self.assertEqual(old.returncode, 0)
        self.assertEqual([c for c in self.calls()], [('first', i) for i in ids]); self.assertEqual(self.text('tasks-removed.txt').splitlines(), [T1], 'it took only its own task away')
        self.end(self.go(script)); self.assertEqual([x for k, x in self.calls() if k == 'voice'], ids); self.assertEqual(self.grade(ids[0]), 'A')
        self.assertEqual(self.text('tasks-removed.txt').splitlines(), [T1, T1, T2])

    def test_many_starts_in_the_same_moment_give_one_timing(self):
        ids = [f'{n:012x}' for n in range(1, 5)]; self.library([(i, 'R') for i in ids]); self.plan(secs=.1)
        (self.h / '_state').mkdir(); (self.h / '_state/run.lock').write_text('')  # an empty lock file, as a power cut leaves it
        for p in [self.go() for _ in range(8)]: self.end(p)
        self.assertEqual(sorted(self.calls()), sorted([('first', i) for i in ids] + [('voice', i) for i in ids])); self.assertEqual(self.log().count('start: 4 tracks'), 2)

    def test_killed_in_the_middle_and_started_again(self):
        ids = [f'{n:012x}' for n in range(1, 6)]; self.library([(i, 'R') for i in ids]); self.plan(first={i: ['B', .6] for i in ids}, voice={i: ['A', .9] for i in ids}, secs=.25)
        for kill_at in (3, 7, 9):  # in round 1, then twice in round 2
            p = self.go(); self.wait(lambda: len(self.calls()) >= kill_at); p.send_signal(signal.SIGKILL); p.wait(); (self.h / 'busy').unlink(missing_ok=True)
        (self.h / '_stems' / 'x').mkdir(parents=True); (self.h / '_stems/x/vocals.wav').write_bytes(b'x')
        (self.h / '_state/done' / f'{ids[1]}.json').write_text('')  # cut off while it was written
        self.end(self.go())
        self.assertEqual([self.grade(i) for i in ids], ['A'] * 5); self.assertEqual([json.loads(self.text(f'_first/{i}/lines.json'))['by'] for i in ids], ['first'] * 5)
        self.assertFalse((self.h / '_stems').exists()); self.assertLessEqual(len(self.calls()), 13, 'at most the cut ones are made again')

    def test_cut_off_between_the_change_and_its_note(self):
        i = 'a' * 12; self.library([(i, 'R')]); self.plan(first={i: ['B', .6]}, voice={i: ['A', .9]}); self.end(self.go())
        d = self.h / '_state/done' / f'{i}.json'; n = json.loads(d.read_text()); d.write_text(json.dumps(dict(id=i, status='done', finished='1', **{k: n['first'][k] for k in ('grade', 'lit_share')}))); (self.h / '_state/done-voice' / f'{i}.json').unlink()
        self.end(self.go()); n = json.loads(d.read_text()); self.assertEqual((n['grade'], n['voice'], n['first']['grade'], self.calls().count(('voice', i))), ('A', True, 'B', 1))

    def test_a_result_lost_by_a_power_cut_is_made_again(self):
        i, k = 'a' * 12, 'b' * 12; self.library([(i, 'R'), (k, 'R')]); self.plan(first={i: ['A', .9], k: ['B', .6]}, voice={k: ['A', .9]}); self.end(self.go())
        (self.h / i / 'lines.json').write_bytes(b''); (self.h / k / 'lines.json').write_bytes(b'\0' * 50); self.end(self.go())
        self.assertEqual((self.grade(i), self.grade(k)), ('A', 'A')); self.assertEqual(self.calls().count(('first', i)), 2)

    def test_a_ragi_who_mostly_talks_goes_last_and_a_singing_one_does_not(self):
        talk, sing = [f'a{n:011x}' for n in range(12)], [f'b{n:011x}' for n in range(11)]
        self.library([(i, 'Talker') for i in talk] + [(i, 'Singer') for i in sing])
        low = {i: ['C', .1] for i in talk}; ok = {i: ['C', .1] for i in sing}; ok[sing[6]] = ['C', .55]; self.plan(first={**low, **ok}, voice={i: ['C', .6] for i in sing})
        self.end(self.go()); first = [x for k, x in self.calls() if k == 'first']
        self.assertEqual(first, talk[:8] + sing + talk[8:]); self.assertEqual(self.log().count('Talker: 8 in a row'), 2)
        second = [x for k, x in self.calls() if k == 'voice']; self.assertEqual(set(second[:11]), set(sing)); self.assertEqual(len(second), 23)

    def test_removed_recordings_are_left_out_of_round_2(self):
        a, b, o = 'a' * 12, 'b' * 12, '1' * 16; self.library([(a, 'R'), (b, 'R')], [(o, 'S')]); self.plan(first={x: ['B', .6] for x in (a, b, o)}, voice={}); (self.h / '_state').mkdir()
        p = self.go(); self.end(p); self.assertEqual(len([1 for k, _ in self.calls() if k == 'voice']), 3)
        for x in (b, o): (self.h / '_state/done-voice' / f'{x}.json').unlink()
        (self.live / 'kirtan-removed.json').write_text(json.dumps(dict(removed=[dict(id=f'library:{b}')], gone=[f'local:{o}']))); self.end(self.go())
        self.assertEqual(len([1 for k, _ in self.calls() if k == 'voice']), 3)

    def test_the_voice_tool_missing_or_broken_loses_nothing(self):
        ids = [f'{n:012x}' for n in range(1, 21)]; self.library([(i, f'R{i}') for i in ids]); self.plan(first={i: ['B', .6] for i in ids}, voice={i: 'fail' for i in ids})
        sep = self.root / 'timing/sep-venv/bin/python'; sep.unlink(); self.end(self.go()); self.assertIn('not found', self.end(self.go(None, 'status'))); self.assertFalse(self.text('tasks-removed.txt'))
        sep.write_text(''); (self.h / '_state/voice-trouble.json').unlink()
        for _ in range(4): self.end(self.go())
        self.assertIn('rests for a day', self.log()); self.assertEqual(list((self.h / '_state/done-voice').glob('*.json')), []); n = len(self.calls()); self.end(self.go()); self.assertEqual(len(self.calls()), n, 'not tried again the same day')
        self.assertIn('vocal separation failed', self.end(self.go(None, 'status'))); (self.h / '_state/voice-trouble.json').unlink(); self.plan(first={}, voice={i: ['A', .9] for i in ids}); self.end(self.go()); self.assertEqual([self.grade(i) for i in ids], ['A'] * 20)

    def test_the_real_worker_hears_the_voice_alone_and_writes_beside_the_first_result(self):
        # The PC's own real_worker and stems.py; only the sound model, the separator and the search for the shabad are stand-ins.
        i = 'a' * 12; self.library([(i, 'R')]); self.plan(real=True); app = self.h / 'app/scripts'; (app / 'kirtan-sync').mkdir()
        (app / 'timing/stems.py').write_bytes((HERE / 'stems.py').read_bytes()); (app / 'timing/common.py').write_bytes((HERE / 'common.py').read_bytes())
        (app / 'timing/numpy.py').write_text('float32 = "f"\n')
        (app / 'timing/engine.py').write_text('SR = 16000\ndef decode(p): return [1 if str(p).endswith("vocals.wav") else 0] * 32000\nclass Em:\n    shape = (100, 31)\n    def __init__(s, v): s.v = v\n    def astype(s, t): return s\n    def tobytes(s): return bytes([s.v])\nclass Model:\n    def __init__(s, kind, threads): pass\n    def emissions(s, pcm): return Em(pcm[0])\n')
        (app / 'kirtan-sync/kirtan-sync.cjs').write_text('const fs=require("fs"),p=require("path");const id=process.argv[3],d=p.join(process.env.KIRTAN_WORK,"kirtan",id);const v=fs.readFileSync(d+"/emis.f32")[0],g=v?"A":"B";fs.writeFileSync(d+"/report.txt",`x\\ngrade ${g}, deployable yes\\nsinging explained ${v?90:60}%`);fs.writeFileSync(d+"/lines.json",JSON.stringify({id,grade:g,deployable:"yes",by:v?"voice":"first"}))')
        sep = self.root / 'timing/sep-venv/Scripts/python.exe'; sep.parent.mkdir(); sep.write_text('#!/bin/sh\nmkdir -p "$(dirname "$3")"; echo x > "$3"; echo "$1 $2 $3 $HF_HOME $HF_HUB_OFFLINE" >> "' + str(self.h / 'sep.txt') + '"\n'); sep.chmod(0o755)
        (self.root / 'timing/models/demucs-hf/hub').mkdir(parents=True); (self.root / 'timing/kirtanwork/kirtan').mkdir(parents=True); (self.root / 'timing/kirtanwork/kirtan/sggs-lines.json').write_text('{}')
        node = subprocess.run(['which', 'node'], capture_output=True, text=True).stdout.strip(); (self.h / 'keep_going.json').write_text(json.dumps(dict(path=[os.path.dirname(node)])))
        self.end(self.go()); self.assertEqual((self.by(i), json.loads(self.text(f'_first/{i}/lines.json'))['by']), ('voice', 'first'), self.log())
        line = self.text('sep.txt').split(); self.assertEqual(len(self.text('sep.txt').splitlines()), 1); self.assertTrue(line[2].startswith(str(self.h / '_stems')), 'the voice is made in this folder'); self.assertTrue(line[3].startswith(str(self.root))); self.assertEqual(line[4], '1', 'the model is not looked up online')
        self.assertFalse((self.h / '_stems').exists() and any((self.h / '_stems').iterdir()), 'and deleted after use')

    def test_stop_file(self):
        self.library([('a' * 12, 'R')]); self.plan(); (self.h / '_state').mkdir(); (self.h / '_state/STOP').write_text('x'); self.end(self.go()); self.assertEqual(self.calls(), [])


if __name__ == '__main__':
    unittest.main()
