# Sangat Saathi: kirtan line timing that goes on by itself, in two rounds. Runs on the owner's PC only, no Claude, no tokens.
# scripts/timing/round2.ps1 puts this file in L:\Gurbani App Data\timing-kirtan-remaining. It uses app\scripts\timing\
# kirtan_remaining.py there as it is and writes only in that folder. Nothing goes into the app (deploy-a.cjs does that,
# by the owner's own step). Notes: docs/KIRTAN-TIMING-ROUNDS.md. Tests: test_keep_going.py.
#   round 1  every kirtan that has no timing yet
#   round 2  every B and C of round 1 again, heard from the voice alone (the instruments taken out); the better grade is
#            kept, the same grade keeps the first result. First results are in _first, all second ones in _voice.
# Two Windows tasks start it every 30 minutes; a start while it is already at work leaves at once (only_one).
import json, os, re, shutil, sys, subprocess, time, traceback, urllib.request, urllib.error
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
LIVE = ROOT / 'overnight' / 'live-data'
SET = json.loads((HERE / 'keep_going.json').read_text(encoding='utf-8-sig'))
# The process of 1 January takes only the first task away when round 1 ends. The second one then starts round 2.
TASKS = ['Sangat Saathi kirtan timing', 'Sangat Saathi kirtan timing 2']
OWN_MAX = 25_000_000  # own recordings over about 25 minutes hold many shabads: this method cannot time them
TALK_ROW, TALK_LIT = 8, 0.5  # so many recordings of one ragi in a row with grade C and less than this lit: mostly talk
NEED_MEMORY = 2 << 30  # free memory before the voice is taken out (the live app runs beside it)
NEED_DISK = 3 << 30  # free space on this drive: the voice of one recording is about 5 MB a minute, deleted after use
LONGEST = 12 * 3600  # seconds one step may take before it is stopped and tried again
STEMS = HERE / '_stems'
os.environ.update(TIMING_APPROOT=str(ROOT), TIMING_HOME=str(ROOT / 'timing'), KR_HOME=str(HERE), DATA_DIR=str(LIVE),
                  KR_LIBRARY=str(LIVE / 'library.json'), KR_DATA_DIRS=str(LIVE), TIMING_STEMS=str(STEMS),
                  HF_HOME=str(ROOT / 'timing' / 'models' / 'demucs-hf'))
for k in ('TIMING_SEP_PYTHON', 'TIMING_SEPARATE_SCRIPT', 'TIMING_AUDIO'): os.environ.pop(k, None)
os.environ['PATH'] = os.pathsep.join(SET['path'] + [os.environ.get('PATH', '')])
status = sys.argv[1:] == ['status']
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE / 'app' / 'scripts' / 'timing'))
import kirtan_remaining as kr
STATE, FIRST_DONE = kr.STATE, kr.DONE
VOICE, VOICE_DONE, FIRST = HERE / '_voice', STATE / 'done-voice', HERE / '_first'
TROUBLE, AGAIN, FIRST_AGAIN = STATE / 'voice-trouble.json', STATE / 'voice-again.json', STATE / 'first-again.json'
SEP_PYTHON = ROOT / 'timing' / 'sep-venv' / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')

# ---------- files ----------
def steady(do):  # a file another program holds for a moment (Excel, a virus check, the app's server, "status" of this program)
    for n in range(5):
        try: return do()
        except PermissionError:
            if n == 4: raise
            time.sleep(2)
plain_read, plain_write = kr.read_json, kr.write_json
kr.read_json = lambda path, default=None: steady(lambda: plain_read(path, default))
kr.write_json = lambda path, obj: steady(lambda: plain_write(path, obj))

class NotRead(Exception): pass
def lists_there():
    """The app's two lists can be read whole. An unreadable list must never look like "nothing left to do"."""
    for f, key, needed in ((kr.LIBRARY, 'tracks', True), (LIVE / 'kirtan-local.json', 'items', False)):
        if not needed and not f.exists(): continue
        d = kr.read_json(f)
        if not isinstance(d, dict) or not isinstance(d.get(key), list): raise NotRead(f'{f.name} could not be read')

# ---------- one at a time ----------
def only_one():
    """A lock the system itself holds for this process: two starts in the same second can never both get it, and a power
    cut leaves none behind. The process of 1 January does not know it; its own lock file (run.lock) is looked at too."""
    STATE.mkdir(exist_ok=True)
    f = open(STATE / 'one-at-a-time.lock', 'a+b')
    try:
        if os.name == 'nt':
            import msvcrt
            f.seek(0); msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        f.close(); return None
    return f

# ---------- the recordings ----------
own, own_item, ragi = {}, {}, {}
class Audio:  # where a recording's file is: the library's folder, or the owner's own file
    def __init__(self, base): self.base = Path(base)
    def __truediv__(self, name): return own.get(name[:-4]) or self.base / name
kr.AUDIO = Audio(kr.AUDIO)

lib_removed = kr.is_removed
def is_removed(tid, gone):
    if len(tid) != 16: return lib_removed(tid, gone)
    x = own_item.get(tid, {})
    return f'local:{tid}' in gone or x.get('swap') in gone or any(r in gone for r in x.get('replaces') or [])
kr.is_removed = is_removed

def own_rows(counts=None, timed=()):
    gone, rows = kr.removed_ids(), []
    data = kr.read_json(LIVE / 'kirtan-local.json', {}) or {}
    for x in data.get('items') or []:
        tid, f = str(x.get('id')), Path(str(data.get('root') or 'L:/')) / str(x.get('file'))
        if not re.fullmatch('[0-9a-f]{16}', tid): continue
        own_item[tid] = x
        if is_removed(tid, gone) or kr.TALK.search(str(x.get('title'))): continue
        if (x.get('bytes') or 0) > OWN_MAX:
            if counts is not None: counts['own_too_long'] += 1
            continue
        if tid in timed or not f.is_file(): continue
        own[tid] = f
        rows.append(dict(id=tid, title=str(x.get('title') or ''), ragi=str(x.get('ragi') or ''), album=''))
    return rows

lib_target = kr.load_target
def load_target():
    lists_there()
    counts, rows = lib_target()
    counts.update(own=0, own_too_long=0)
    mine = own_rows(counts, kr.timed_ids())
    counts['own'] = len(mine); counts['target'] = len(rows) + len(mine)
    return counts, rows + mine
kr.load_target = load_target

def everything():  # every kirtan this method can time, timed or not
    lists_there()
    lib = kr.read_json(kr.LIBRARY, {}) or {}
    rows = kr.classify_tracks(lib.get('tracks') or [], kr.removed_ids(), set())[1] + own_rows()
    ragi.update({r['id']: r['ragi'] for r in rows})
    return rows

# ---------- the order ----------
def results(folder):
    return {p.stem: d for p in folder.glob('*.json') if isinstance(d := kr.read_json(p), dict)} if folder.is_dir() else {}

seen = {}
def mostly_talk():
    """Ragis with TALK_ROW recordings in a row that came out C with little lit. Their other recordings go last."""
    out = set()
    for folder in (FIRST_DONE, VOICE_DONE):
        have = seen.setdefault(folder, {})
        for p in folder.glob('*.json') if folder.is_dir() else ():
            if p.stem not in have:
                d = kr.read_json(p)
                if isinstance(d, dict): have[p.stem] = d.get('first') or d
        row = {}
        for tid, d in sorted(have.items(), key=lambda x: str(x[1].get('finished', ''))):
            who = ragi.get(tid)
            if not who or d.get('status') != 'done': continue
            row[who] = row.get(who, 0) + 1 if d.get('grade') == 'C' and (d.get('lit_share') or 0) < TALK_LIT else 0
            if row[who] >= TALK_ROW: out.add(who)
    return out

class Queue(list):
    """The list as it is, but the recordings of a ragi who turns out to be mostly talk step back to its end as soon as that shows."""
    def __iter__(self):
        left, said = list(list.__iter__(self)), set()
        while left:
            last = mostly_talk()
            for who in sorted(last - said & {r['ragi'] for r in left}): kr.log(f'{who}: {TALK_ROW} in a row with little Gurbani found, the other recordings by this ragi go last')
            said |= last
            yield left.pop(next((i for i, r in enumerate(left) if r['ragi'] not in last), 0))

lib_order = kr.order_target
def order_target(rows, priority_file=None):  # the library first, then the owner's own recordings, short ones first
    everything()
    return Queue(lib_order([r for r in rows if len(r['id']) != 16], priority_file) + sorted((r for r in rows if len(r['id']) == 16), key=lambda r: (own[r['id']].stat().st_size, r['id'])))
kr.order_target = order_target

# ---------- what may stop a track ----------
# On 20 December the run ended here: the list was open in another program and could not be written.
add_row = kr.append_summary
def append_summary(row):
    for _ in range(3):
        try: return add_row(row)
        except PermissionError: time.sleep(5)
    with open(HERE / 'summary-waiting.jsonl', 'a', encoding='utf-8') as f: f.write(json.dumps(row, ensure_ascii=False) + '\n')
    kr.log('the list (summary) is open in another program: the row is in summary-waiting.jsonl, going on')
kr.append_summary = append_summary

asked = [0.0]
lib_pause = kr.pause_reason
def pause_reason():
    why = lib_pause()
    if why: return why
    if shutil.disk_usage(HERE).free < NEED_DISK: return 'less than 3 GB free on this drive'
    if time.time() - asked[0] < 600: return ''
    try: urllib.request.urlopen(urllib.request.Request('https://api.banidb.com/v2/', headers={'User-Agent': 'kirtan-sync/1.0'}), timeout=20).close()
    except urllib.error.HTTPError as e:
        if e.code >= 500: return 'BaniDB does not answer'
    except Exception: return 'no internet (the Gurbani text comes from BaniDB)'
    asked[0] = time.time()
    return ''
kr.pause_reason = pause_reason

def mend():
    """After a power cut a file can be there but empty. A result that cannot be read is made again; a finished result
    whose note is missing gets its note back, so it is counted and round 2 sees it."""
    for p in VOICE_DONE.glob('*.json') if VOICE_DONE.is_dir() else ():
        if not isinstance(kr.read_json(p), dict): p.unlink()
    for p in FIRST_DONE.glob('*.json') if FIRST_DONE.is_dir() else ():
        if not isinstance(kr.read_json(p), dict): p.unlink()
    for p in HERE.glob('*/lines.json'):
        tid = p.parent.name
        if not re.fullmatch('[0-9a-f]{12}|[0-9a-f]{16}', tid): continue
        k = kr.read_json(p)
        if not isinstance(k, dict) or k.get('id') != tid:
            # It had been changed for the second result: that one is still whole in _voice.
            whole = VOICE / tid / 'lines.json'
            if (FIRST / tid).exists() and isinstance(kr.read_json(whole), dict): shutil.copy2(whole, p)
            else: p.unlink(); (FIRST_DONE / f'{tid}.json').unlink(missing_ok=True)
            kr.log(f'{tid}: its result could not be read (a power cut?), mended')
        elif not (FIRST_DONE / f'{tid}.json').exists():
            m = re.search(r'singing explained (\d+)%', (p.parent / 'report.txt').read_text(encoding='utf-8') if (p.parent / 'report.txt').exists() else '')
            kr.write_json(FIRST_DONE / f'{tid}.json', dict(id=tid, status='done', grade=k.get('grade', 'C'), lit_share=int(m.group(1)) / 100 if m else 0, minutes=0, audio_minutes=0,
                          voice_only=False, finished=time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(p.stat().st_mtime))))
    shutil.rmtree(STEMS, ignore_errors=True)  # a voice left by a power cut; this process is the only one at work

# ---------- round 2: the voice alone ----------
def voice_target():
    """B and C of round 1 that have no second result yet: B first, then C by how much was found, mostly talk last (Queue)."""
    first, second, rows = results(FIRST_DONE), results(VOICE_DONE), []
    for r in everything():
        d = first.get(r['id'])
        if d and d.get('status') == 'done' and d.get('grade') in ('B', 'C') and r['id'] not in second:
            rows.append(dict(r, grade=d['grade'], lit=d.get('lit_share') or 0))
    rows.sort(key=lambda r: (r['grade'], -r['lit'], r['id']))
    return dict(second_round=len(rows)), rows

def rank(folder):  # only what the app could show counts; C and nothing are the same
    k = kr.read_json(folder / 'lines.json')
    return {'A': 2, 'B': 1}.get(k.get('grade'), 0) if isinstance(k, dict) and k.get('deployable') == 'yes' else 0

def keep_better(tid, res):
    """The second result takes the first one's place only when its grade is better. Safe to stop anywhere: the first
    result is copied away whole before anything is replaced, and a copy that is there is never written again."""
    new, old, keep = VOICE / tid, HERE / tid, FIRST / tid
    # Cut off right after the change last time: only the note is still to be written.
    there = keep.exists() and rank(new) and kr.read_json(new / 'lines.json') == kr.read_json(old / 'lines.json')
    if not there:
        if rank(new) <= rank(old): return False
        if not keep.exists():
            half = FIRST / (tid + '.half')
            shutil.rmtree(half, ignore_errors=True); half.mkdir(parents=True)
            for f in old.glob('*') if old.is_dir() else (): shutil.copy2(f, half / f.name)
            os.replace(half, keep)
        old.mkdir(exist_ok=True)
        for name in ('report.txt', 'lines.json'):
            shutil.copy2(new / name, old / (name + '.new'))
            steady(lambda: os.replace(old / (name + '.new'), old / name))
    d = kr.read_json(FIRST_DONE / f'{tid}.json') or dict(id=tid, status='done', grade='C', lit_share=0)
    first = d.get('first') or {k: d.get(k) for k in ('status', 'grade', 'lit_share', 'finished')}
    steady(lambda: kr.write_json(FIRST_DONE / f'{tid}.json', dict(d, grade=res['grade'], lit_share=res['lit_share'], voice=True, first=first)))
    return True

last_fault = ['']
real_worker = kr.real_worker
def lib_worker(voice_only=False, threads=2):
    inner = real_worker(voice_only, threads)
    def work(row):
        try: return inner(row)
        except Exception: asked[0] = 0; raise  # the internet is looked at again before the next one: an hour without it fails one recording, not many
    return work
kr.real_worker = lib_worker
def voice_worker(voice_only=True, threads=2):
    inner = lib_worker(True, threads)
    def work(row):
        tid = row['id']; note = VOICE / tid / 'result.json'
        res = kr.read_json(note)
        if not isinstance(res, dict):  # not made yet (or cut off before its note was written)
            shutil.rmtree(VOICE / tid, ignore_errors=True)
            try: res = inner(row)
            except Exception as e: last_fault[0] = str(e)[:400]; raise
            kr.write_json(note, res)
        better = keep_better(tid, res)
        kr.log(f"{tid} round 2: was {row['grade']}, with the voice alone {res['grade']}: {'the new one is kept' if better else 'the first one stays'}")
        return res
    return work

def voice_missing():  # what round 2 needs and is not there
    return next((str(p) for p in (SEP_PYTHON, HERE / 'app' / 'scripts' / 'timing' / 'stems.py', HERE / 'app' / 'scripts' / 'timing' / 'separate.py') if not p.exists()), '')

def not_tried_again(folder, note):
    had = set(kr.read_json(note, []) or [])
    return had, [tid for tid, d in results(folder).items() if d.get('status') != 'done' and tid not in had]

def one_more_chance(folder, note):
    """Recordings that failed are taken off the done list, each of them once. True when there are any."""
    had, once = not_tried_again(folder, note)
    if once: kr.write_json(note, sorted(had | set(once)))
    for tid in once: (folder / f'{tid}.json').unlink(missing_ok=True)
    return bool(once)

def second_round():
    """Returns True when nothing is left to do in round 2."""
    t = kr.read_json(TROUBLE)
    if isinstance(t, dict) and time.time() - t.get('at', 0) < 86400: return False  # said already; tried again after a day
    miss = voice_missing()
    if miss:
        kr.write_json(TROUBLE, dict(at=time.time(), why='not found: ' + miss)); kr.log('round 2 cannot start, not found: ' + miss)
        return False
    VOICE.mkdir(exist_ok=True); VOICE_DONE.mkdir(parents=True, exist_ok=True)
    kr.DONE, kr.SUMMARY, kr.KR_HOME = VOICE_DONE, HERE / 'summary-voice.csv', VOICE
    kr.load_target, kr.order_target, kr.real_worker = voice_target, lambda rows, priority_file=None: Queue(rows), voice_worker
    kr.MIN_FREE_BYTES = max(kr.MIN_FREE_BYTES, NEED_MEMORY)
    kr.main(['run', '--voice-only'])
    if kr.STOP.exists(): return False
    done = sorted(results(VOICE_DONE).items(), key=lambda x: str(x[1].get('finished', '')))
    bad = []
    for tid, d in reversed(done):
        if d.get('status') == 'done': break
        bad.append(tid)
    if len(bad) >= 15:  # not these recordings, the tool: none of them is lost, and it is tried again after a day
        for tid in bad: (VOICE_DONE / f'{tid}.json').unlink(missing_ok=True)
        kr.write_json(TROUBLE, dict(at=time.time(), why=last_fault[0])); kr.log('round 2 rests for a day, taking the voice out does not work: ' + last_fault[0])
        return False
    TROUBLE.unlink(missing_ok=True)
    if voice_target()[1]: return False
    if one_more_chance(VOICE_DONE, AGAIN): kr.main(['run', '--voice-only'])
    return not kr.STOP.exists() and not voice_target()[1]

# ---------- what the owner reads ----------
ALL_DONE = 'ALL KIRTANS ARE DONE, both rounds.'  # round2.ps1 looks for it
def status_text():
    todo = load_target()[1]
    first, second = results(FIRST_DONE), results(VOICE_DONE)
    ok = [d for d in first.values() if d.get('status') == 'done']
    left2 = len(voice_target()[1])
    n = {g: sum(d.get('grade') == g for d in ok) for g in 'ABC'}
    busy = kr.lock_owner(kr.LOCK)
    out = ['The kirtan timing is at work now.' if busy else 'The kirtan timing rests now. It starts by itself within 30 minutes while the PC is on.']
    again = [x for a in ((FIRST_DONE, FIRST_AGAIN), (VOICE_DONE, AGAIN)) for x in not_tried_again(*a)[1]]
    if not busy and first and not todo and not left2 and not again: out = [ALL_DONE + ' Nothing is left to do on this PC.']
    now = kr.read_json(kr.CURRENT) or {}
    if busy and now.get('waiting'): out.append(f"It waits: {now['waiting']}")
    if kr.STOP.exists(): out.append('There is a STOP file in _state: it does not start again until that file is taken away.')
    out.append(f'Round 1: {len(first):,} of {len(first) + len(todo):,} done.')
    if second: out.append(f"Round 2, the voice alone: {len(second):,} of {len(second) + left2:,} done, {sum(bool(d.get('voice')) for d in ok):,} became better.")
    else: out.append(f'Round 2, the voice alone: starts by itself after round 1. So far {left2:,} recordings are for it.')
    if len(first) > len(ok): out.append(f'Could not be timed: {len(first) - len(ok):,}.' + (' They are tried once more when round 1 ends.' if again else ''))
    t = kr.read_json(TROUBLE)
    if isinstance(t, dict): out.append('Round 2 has a fault, send me this: ' + str(t.get('why')))
    out.append(f"Grades: A {n['A']:,}, B {n['B']:,}, C {n['C']:,}. Only A can go into the app, and only after you have listened.")
    return '\n'.join(out)

def rounds():
    if kr.STOP.exists(): return
    mend()
    if load_target()[1]: kr.main(['run'])
    if kr.STOP.exists() or load_target()[1]: return
    if one_more_chance(FIRST_DONE, FIRST_AGAIN):
        kr.main(['run'])
        if kr.STOP.exists() or load_target()[1]: return
    if not second_round(): return
    kr.log('ALL KIRTANS DONE, both rounds: the background tasks take themselves away')
    for name in TASKS: subprocess.run(['schtasks', '/Delete', '/TN', name, '/F'], capture_output=True)

def main():
    if status:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
        try: print(status_text())
        except NotRead as e: print(f'{e} just now. Nothing is wrong with the timing. Run this again in a minute.'); sys.exit(1)
        return
    lock = only_one()
    if not lock or kr.lock_owner(kr.LOCK): return  # at work already: this start leaves without touching anything
    sys.stdout = sys.stderr = open(STATE / 'console.log', 'w', encoding='utf-8', errors='replace')
    first, run = subprocess.Popen.__init__, subprocess.run
    def quiet(self, *a, **k):  # no black windows for ffmpeg, node and the separator
        if os.name == 'nt': k['creationflags'] = k.get('creationflags', 0) | 0x08000000
        first(self, *a, **k)
    subprocess.Popen.__init__ = quiet
    subprocess.run = lambda *a, **k: run(*a, **{'timeout': LONGEST, **k})
    try: rounds()
    except Exception:
        kr.log('stopped by a fault, starts again within 30 minutes:\n' + traceback.format_exc())
        sys.exit(1)

main()
