# Sangat Saathi: kirtan line timing that goes on by itself. Runs on this PC only, no Claude, no tokens.
# Uses app\scripts\timing\kirtan_remaining.py as it is. Writes only in this folder; nothing goes into the app.
import json, os, sys, subprocess, time, traceback, urllib.request, urllib.error
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
LIVE = ROOT / 'overnight' / 'live-data'
SET = json.loads((HERE / 'keep_going.json').read_text(encoding='utf-8-sig'))
TASK = 'Sangat Saathi kirtan timing'
OWN_MAX = 25_000_000  # own recordings over about 25 minutes hold many shabads: this method cannot time them
os.environ.update(TIMING_APPROOT=str(ROOT), TIMING_HOME=str(ROOT / 'timing'), KR_HOME=str(HERE), DATA_DIR=str(LIVE),
                  KR_LIBRARY=str(LIVE / 'library.json'), KR_DATA_DIRS=str(LIVE))
os.environ['PATH'] = os.pathsep.join(SET['path'] + [os.environ.get('PATH', '')])
status = sys.argv[1:] == ['status']
if not status:
    (HERE / '_state').mkdir(exist_ok=True)
    sys.stdout = sys.stderr = open(HERE / '_state' / 'console.log', 'w', encoding='utf-8', errors='replace')
    if os.name == 'nt':  # no black windows for ffmpeg and node
        first = subprocess.Popen.__init__
        def quiet(self, *a, **k):
            k['creationflags'] = k.get('creationflags', 0) | 0x08000000
            first(self, *a, **k)
        subprocess.Popen.__init__ = quiet
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE / 'app' / 'scripts' / 'timing'))
import kirtan_remaining as kr

own = {}
class Audio:  # where a recording's file is: the library's folder, or the owner's own file
    def __init__(self, base): self.base = Path(base)
    def __truediv__(self, name): return own.get(name[:-4]) or self.base / name
kr.AUDIO = Audio(kr.AUDIO)

lib_removed = kr.is_removed
kr.is_removed = lambda tid, gone: f'local:{tid}' in gone if len(tid) == 16 else lib_removed(tid, gone)

lib_target = kr.load_target
def load_target():
    counts, rows = lib_target()
    gone, timed = kr.removed_ids(), kr.timed_ids()
    data = kr.read_json(LIVE / 'kirtan-local.json', {}) or {}
    counts.update(own=0, own_too_long=0)
    for x in data.get('items') or []:
        tid, f = str(x.get('id')), Path(str(data.get('root') or 'L:/')) / str(x.get('file'))
        if len(tid) != 16 or f'local:{tid}' in gone or x.get('swap') in gone or any(r in gone for r in x.get('replaces') or []): continue
        if kr.TALK.search(str(x.get('title'))): continue
        if (x.get('bytes') or 0) > OWN_MAX: counts['own_too_long'] += 1; continue
        if tid in timed or not f.is_file(): continue
        own[tid] = f
        rows.append(dict(id=tid, title=str(x.get('title') or ''), ragi=str(x.get('ragi') or ''), album=''))
        counts['own'] += 1
    counts['target'] = len(rows)
    return counts, rows
kr.load_target = load_target

lib_order = kr.order_target
def order_target(rows, priority_file=None):  # the library first, then the owner's own recordings, short ones first
    return lib_order([r for r in rows if len(r['id']) != 16], priority_file) + sorted((r for r in rows if len(r['id']) == 16), key=lambda r: (own[r['id']].stat().st_size, r['id']))
kr.order_target = order_target

# On 20 December the run ended here: the list was open in another program and could not be written.
add_row = kr.append_summary
def append_summary(row):
    for _ in range(3):
        try: return add_row(row)
        except PermissionError: time.sleep(5)
    with open(HERE / 'summary-waiting.jsonl', 'a', encoding='utf-8') as f: f.write(json.dumps(row, ensure_ascii=False) + '\n')
    kr.log('summary.csv is open in another program: the row is in summary-waiting.jsonl, going on')
kr.append_summary = append_summary

seen = [0.0]
lib_pause = kr.pause_reason
def pause_reason():
    why = lib_pause()
    if why or time.time() - seen[0] < 600: return why
    try: urllib.request.urlopen(urllib.request.Request('https://api.banidb.com/v2/', headers={'User-Agent': 'kirtan-sync/1.0'}), timeout=20).close()
    except urllib.error.HTTPError as e:
        if e.code >= 500: return 'BaniDB does not answer'
    except Exception: return 'no internet (the Gurbani text comes from BaniDB)'
    seen[0] = time.time()
    return ''
kr.pause_reason = pause_reason

if status:
    kr.main(['status'])
    sys.exit()
try:
    kr.main(['run'])
    if not kr.STOP.exists() and not kr.lock_owner(kr.LOCK) and not kr.load_target()[1]:
        kr.log('ALL KIRTANS DONE: the background task takes itself away')
        subprocess.run(['schtasks', '/Delete', '/TN', TASK, '/F'], capture_output=True)
except Exception:
    kr.log('stopped by a fault, starts again within 30 minutes:\n' + traceback.format_exc())
    sys.exit(1)
