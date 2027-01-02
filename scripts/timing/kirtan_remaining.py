"""Line timing for the kirtan tracks that are left after the owner's deletions (job 228). No Claude, no tokens.

usage: python kirtan_remaining.py plan | run [--max N] [--voice-only] | status
Line level only (which line of the shabad is sung when), graded by the existing rule (kirtan-lines.cjs GRADE).
Nothing is verified by ear. Results only under KR_HOME\\<id>\\lines.json + report.txt and KR_HOME\\summary.csv:
nothing is written to the app's wordsync/live data and nothing is published.

One track at a time. The Removed list is read again before every track. Checkpoints: _state\\done\\<id>.json.
Stop: the file _state\\STOP. Lock: _state\\run.lock. Pauses (plain sleep) while free memory is low or another
timing run holds its lock. The audio is only read; the vocal stem (--voice-only) is deleted after each track.
The only network use is BaniDB text for the shabad, cached in _work\\http-cache.
"""
import argparse
import csv
import ctypes
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(os.environ.get('TIMING_APPROOT', r'L:\Gurbani App Data'))
KR_HOME = Path(os.environ.get('KR_HOME', str(ROOT / 'timing-kirtan-remaining')))
TIMING_HOME = Path(os.environ.get('TIMING_HOME', str(ROOT / 'timing')))
AUDIO = Path(os.environ.get('TIMING_AUDIO', str(ROOT / 'audio-library' / 'files')))
LIBRARY = Path(os.environ.get('KR_LIBRARY', str(ROOT / 'preview-1207' / 'data' / 'library.json')))
# Data folders that hold the owner's deletions (kirtan-removed.json) and the timing already in the app (wordsync).
DATA_DIRS = [Path(p) for p in os.environ.get('KR_DATA_DIRS', os.pathsep.join(
    str(ROOT / d) for d in ('preview-1207\\data', 'preview\\data', 'sangat-saathi-work\\data\\backend'))).split(os.pathsep) if p]
OTHER_LOCKS = [Path(p) for p in os.environ.get('KR_OTHER_LOCKS', os.pathsep.join(
    str(TIMING_HOME / 'state' / n) for n in ('run.lock', 'kirtan.lock'))).split(os.pathsep) if p]
MIN_FREE_BYTES = int(float(os.environ.get('KR_MIN_FREE_GB', '1.5')) * 2 ** 30)
POLL_SECONDS = float(os.environ.get('KR_POLL_SECONDS', '30'))
MAX_TRIES = 3
MAX_FAILED_IN_A_ROW = 5
KIRTAN = 'Kirtan and Shabads'
TALK = re.compile(r'\b(katha|viakhya|vyakhya|vichar|veechar|interview|speech|lecture)\b', re.I)
SUMMARY_COLS = ['id', 'title', 'ragi', 'grade', 'lit_share', 'minutes', 'audio_minutes', 'voice_only', 'finished']

STATE = KR_HOME / '_state'
DONE = STATE / 'done'
LOCK = STATE / 'run.lock'
STOP = STATE / 'STOP'
CURRENT = STATE / 'current.json'
LOG = STATE / 'run.log'
SUMMARY = KR_HOME / 'summary.csv'
PRIORITY = KR_HOME / 'priority.csv'
WORK = KR_HOME / '_work'


def read_json(path, default=None):
    try:
        with open(path, encoding='utf-8-sig') as f:
            return json.load(f)
    except (FileNotFoundError, ValueError):
        return default


def write_json(path, obj):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + '.tmp')
    tmp.write_text(json.dumps(obj, ensure_ascii=False), encoding='utf-8')
    os.replace(tmp, path)


def log(text):
    STATE.mkdir(parents=True, exist_ok=True)
    line = f"{time.strftime('%Y-%m-%d %H:%M:%S')} {text}"
    with open(LOG, 'a', encoding='utf-8') as f:
        f.write(line + '\n')
    print(line, flush=True)


# ---------- the target set ----------
def removed_ids(dirs=None):
    """Ids ("library:<id>", "list:<row>") the owner removed or deleted forever, from every data folder. Read fresh each call."""
    out = set()
    for d in (DATA_DIRS if dirs is None else dirs):
        data = read_json(Path(d) / 'kirtan-removed.json', {}) or {}
        for r in data.get('removed') or []:
            if isinstance(r, dict) and r.get('id'):
                out.add(str(r['id']))
        out.update(str(g) for g in data.get('gone') or [])
    return out


def is_removed(track_id, removed):
    return f'library:{track_id}' in removed


def ragi_of(t):
    """The ragi as the library shows it: the artist; when that is only the title again, the SikhLive folder name."""
    artist = str(t.get('artist') or '').strip()
    if artist and artist.lower() != str(t.get('title') or '').strip().lower():
        return artist
    m = re.search(r'/Kirtan/([^/]+)/', str(t.get('url') or ''), re.I)
    if m:
        from urllib.parse import unquote
        return unquote(m.group(1)).strip()
    return artist


def timed_ids(dirs=None, results=None):
    """Tracks that already have a line timing: a wordsync file in any data folder, or a result of this run."""
    out = set()
    for d in (DATA_DIRS if dirs is None else dirs):
        w = Path(d) / 'wordsync'
        if w.is_dir():
            out.update(p.stem for p in w.glob('*.json'))
    r = KR_HOME if results is None else Path(results)
    if r.is_dir():
        out.update(p.parent.name for p in r.glob('*/lines.json'))
        out.update(p.stem for p in (r / '_state' / 'done').glob('*.json'))  # done here, also a C grade or a failed one
    return out


def classify_tracks(tracks, removed, timed, audio_dir=None):
    """-> (counts, target rows). Rows: dict(id, title, ragi, album)."""
    audio_dir = AUDIO if audio_dir is None else Path(audio_dir)
    c = dict(total=0, removed=0, hidden=0, talk=0, no_audio=0, already_timed=0, target=0)
    target = []
    for t in tracks:
        if t.get('heading') != KIRTAN:
            continue
        c['total'] += 1
        tid = str(t.get('id'))
        if is_removed(tid, removed):
            c['removed'] += 1
        elif t.get('approved') is False or t.get('hidden') or t.get('status') == 'hidden':
            c['hidden'] += 1
        elif TALK.search(f"{t.get('title', '')} {t.get('album', '')}"):
            c['talk'] += 1
        elif not (audio_dir / f'{tid}.mp3').is_file():
            c['no_audio'] += 1
        elif tid in timed:
            c['already_timed'] += 1
        else:
            target.append(dict(id=tid, title=str(t.get('title') or ''), ragi=ragi_of(t), album=str(t.get('album') or '')))
    c['target'] = len(target)
    return c, target


def load_target():
    lib = read_json(LIBRARY, {}) or {}
    return classify_tracks(lib.get('tracks') or [], removed_ids(), timed_ids())


def order_target(target, priority_file=None):
    """priority.csv (id column, owner editable) first, in its order; the rest: ragi with most tracks first, then id."""
    pf = PRIORITY if priority_file is None else Path(priority_file)
    size = {}
    for r in target:
        size[r['ragi']] = size.get(r['ragi'], 0) + 1
    default = sorted(target, key=lambda r: (-size[r['ragi']], r['ragi'].lower(), r['id']))
    ids = []
    if pf.is_file():
        with open(pf, encoding='utf-8-sig', newline='') as f:
            ids = [row.get('id', '').strip() for row in csv.DictReader(f)]
    by = {r['id']: r for r in target}
    first = [by[i] for i in dict.fromkeys(ids) if i in by]
    seen = {r['id'] for r in first}
    return first + [r for r in default if r['id'] not in seen]


def write_priority(rows, priority_file=None):
    """The default order, written once for the owner to edit. An existing file is never overwritten."""
    pf = PRIORITY if priority_file is None else Path(priority_file)
    if pf.exists():
        return False
    pf.parent.mkdir(parents=True, exist_ok=True)
    with open(pf, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['id', 'title', 'ragi'])
        for r in rows:
            w.writerow([r['id'], r['title'], r['ragi']])
    return True


# ---------- machine state ----------
class _MemStatus(ctypes.Structure):
    _fields_ = [('length', ctypes.c_ulong), ('load', ctypes.c_ulong), ('total', ctypes.c_ulonglong), ('avail', ctypes.c_ulonglong),
                ('tpage', ctypes.c_ulonglong), ('apage', ctypes.c_ulonglong), ('tvirt', ctypes.c_ulonglong), ('avirt', ctypes.c_ulonglong),
                ('ext', ctypes.c_ulonglong)]


def free_memory():
    m = _MemStatus()
    m.length = ctypes.sizeof(m)
    ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
    return int(m.avail)


def _start_ticks(pid):
    """Start time of a process as .NET UTC ticks, or None when it is not running (reads only, never signals)."""
    k = ctypes.windll.kernel32
    k.OpenProcess.restype = ctypes.c_void_p
    h = k.OpenProcess(0x1000, False, int(pid))  # PROCESS_QUERY_LIMITED_INFORMATION
    if not h:
        return None
    try:
        code = ctypes.c_ulong()
        k.GetExitCodeProcess(ctypes.c_void_p(h), ctypes.byref(code))
        if code.value != 259:
            return None
        t = [ctypes.c_ulonglong() for _ in range(4)]
        k.GetProcessTimes(ctypes.c_void_p(h), *[ctypes.byref(x) for x in t])
        return t[0].value + 504911232000000000
    finally:
        k.CloseHandle(ctypes.c_void_p(h))


def lock_owner(path):
    """The pid holding a lock file of this run or of a .NET run (pid + processStart), only if alive and the same process."""
    d = read_json(path)
    if not isinstance(d, dict) or 'pid' not in d:
        return None
    ticks = _start_ticks(d['pid'])
    if ticks is None:
        return None
    start = d.get('processStart')
    if start is not None and abs(int(start) - ticks) > 20_000_000:  # 2 s: another process with a reused number
        return None
    return int(d['pid'])


def take_lock():
    STATE.mkdir(parents=True, exist_ok=True)
    for _ in range(2):
        try:
            with open(LOCK, 'x', encoding='utf-8') as f:
                json.dump(dict(pid=os.getpid(), processStart=_start_ticks(os.getpid()), started=time.strftime('%Y-%m-%dT%H:%M:%S')), f)
            return True
        except FileExistsError:
            if lock_owner(LOCK):
                return False
            LOCK.unlink(missing_ok=True)  # left by a run that was killed
    return False


def pause_reason():
    """Why no track may start now, or ''."""
    for p in OTHER_LOCKS:
        pid = lock_owner(p)
        if pid:
            return f'another timing run holds {p.name} (process {pid})'
    free = free_memory()
    if free < MIN_FREE_BYTES:
        return f'free memory {free / 2 ** 30:.1f} GB is under {MIN_FREE_BYTES / 2 ** 30:.1f} GB'
    return ''


# ---------- the loop ----------
def checkpoint(tid):
    return read_json(DONE / f'{tid}.json')


def append_summary(row):
    new = not SUMMARY.exists()
    with open(SUMMARY, 'a', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, SUMMARY_COLS)
        if new:
            w.writeheader()
        w.writerow({k: row.get(k, '') for k in SUMMARY_COLS})


def run_loop(worker, max_tracks=0, sleep=time.sleep, reason=None, voice_only=False):
    """worker(row) -> dict(grade, lit_share, audio_minutes) or raises. Returns the number of tracks finished now."""
    reason = reason or pause_reason
    if not take_lock():
        log('already running; not starting a second copy')
        return 0
    DONE.mkdir(parents=True, exist_ok=True)
    n = failed_row = 0
    try:
        counts, target = load_target()
        queue = order_target(target)
        write_priority(queue)
        log(f'start: {len(queue)} tracks to do ({counts})')
        for row in queue:
            if max_tracks and n >= max_tracks:
                break
            said = ''
            while True:
                if STOP.exists():
                    log('STOP file found: stopping before the next track')
                    return n
                why = reason()
                if not why:
                    if said:
                        log('resumed')
                    break
                if why != said:
                    log(f'paused: {why}')
                    write_json(CURRENT, dict(waiting=why, since=time.strftime('%Y-%m-%dT%H:%M:%S')))
                    said = why
                sleep(POLL_SECONDS)
            # The Removed list is read again here: a track deleted while the run was going is skipped.
            tid = row['id']
            if is_removed(tid, removed_ids()):
                log(f'{tid} was removed meanwhile: skipped')
                continue
            if checkpoint(tid) or not (AUDIO / f'{tid}.mp3').is_file():
                continue
            tries = 0
            while tries < MAX_TRIES:
                tries += 1
                started = time.time()
                write_json(CURRENT, dict(id=tid, title=row['title'], attempt=tries, since=time.strftime('%Y-%m-%dT%H:%M:%S')))
                try:
                    res = worker(row)
                except Exception as e:  # noqa: BLE001 - logged, retried, then marked failed
                    log(f'{tid} attempt {tries} of {MAX_TRIES} failed: {e}')
                    continue
                minutes = round((time.time() - started) / 60, 2)
                done = dict(id=tid, status='done', grade=res.get('grade', 'C'), lit_share=res.get('lit_share', 0), minutes=minutes,
                            audio_minutes=res.get('audio_minutes', 0), voice_only=voice_only, finished=time.strftime('%Y-%m-%d %H:%M:%S'))
                write_json(DONE / f'{tid}.json', done)
                append_summary(dict(done, title=row['title'], ragi=row['ragi']))
                log(f"{tid} grade {done['grade']} lit {done['lit_share']} ({minutes} min)")
                n += 1
                failed_row = 0
                break
            else:
                write_json(DONE / f'{tid}.json', dict(id=tid, status='failed', finished=time.strftime('%Y-%m-%d %H:%M:%S')))
                log(f'{tid} FAILED {MAX_TRIES} times')
                failed_row += 1
                if failed_row >= MAX_FAILED_IN_A_ROW:
                    log(f'{MAX_FAILED_IN_A_ROW} tracks in a row failed: run stopped (see the log)')
                    return n
        log(f'run finished: {n} tracks this time')
        return n
    finally:
        CURRENT.unlink(missing_ok=True)
        if lock_owner(LOCK) == os.getpid():
            LOCK.unlink(missing_ok=True)


# ---------- status ----------
def status_text():
    counts, target = load_target()
    done = [d for d in (read_json(p) for p in DONE.glob('*.json')) if d] if DONE.is_dir() else []
    ok = [d for d in done if d.get('status') == 'done']
    failed = len(done) - len(ok)
    g = {k: sum(1 for d in ok if d.get('grade') == k) for k in 'ABC'}
    m = len(done) + len(target)  # handled by this run + still to do
    lines = []
    owner = lock_owner(LOCK)
    lines.append(f'RUNNING (process {owner})' if owner else 'NOT running')
    if STOP.exists():
        lines.append('STOP file present: it stops after the current track')
    cur = read_json(CURRENT)
    if owner and cur:
        lines.append(f"Now: waiting, {cur['waiting']}" if cur.get('waiting') else f"Now: {cur.get('id')} {cur.get('title')} (attempt {cur.get('attempt')})")
    lines.append(f'done {len(ok)} of {m}' + (f', {failed} failed' if failed else ''))
    if ok:
        last = max(ok, key=lambda d: d.get('finished', ''))
        lines.append(f"last track: {last['id']} grade {last['grade']} ({last['minutes']} min)")
    lines.append(f"grades so far: A {g['A']}, B {g['B']}, C {g['C']} (C is never shown in the app; nothing was checked by ear)")
    mins = [d['minutes'] for d in ok if d.get('minutes')]
    if mins:
        left = len(target) * (sum(mins) / len(mins))
        lines.append(f'estimated time left: about {left / 60:.0f} hours of running ({len(target)} tracks at {sum(mins) / len(mins):.1f} min each)')
    else:
        lines.append('estimated time left: not known until the first track is done')
    lines.append(f'summary: {SUMMARY}')
    return '\n'.join(lines)


# ---------- one real track ----------
def real_worker(voice_only=False, threads=2):
    import numpy as np
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import engine
    import stems
    here = Path(__file__).resolve().parent
    sync = here.parent / 'kirtan-sync' / 'kirtan-sync.cjs'
    kdir = WORK / 'kirtan'
    kdir.mkdir(parents=True, exist_ok=True)
    index = kdir / 'sggs-lines.json'
    if not index.exists():  # the BaniDB text of the whole SGGS, already built once and kept on L:
        shutil.copy2(TIMING_HOME / 'kirtanwork' / 'kirtan' / 'sggs-lines.json', index)
    model = {}

    def work(row):
        tid = row['id']
        src = AUDIO / f'{tid}.mp3'
        d = kdir / tid
        shutil.rmtree(d, ignore_errors=True)
        d.mkdir(parents=True)
        try:
            pcm = engine.decode(src)
            if voice_only:
                pcm = stems.vocal_pcm(tid, src, threads, len(pcm))
            if 'm' not in model:
                model['m'] = engine.Model('mms', threads)
            em = model['m'].emissions(pcm).astype(np.float32)
            (d / 'emis.f32').write_bytes(em.tobytes())
            write_json(d / 'emis.json', dict(frames=int(em.shape[0]), V=int(em.shape[1]), duration=round(len(pcm) / engine.SR, 2)))
            write_json(d / 'meta.json', dict(title=row['title'], artist=row['ragi'], album=row['album']))
            env = dict(os.environ, KIRTAN_WORK=str(WORK), KIRTAN_HTTP_CACHE=str(WORK / 'http-cache'))
            r = subprocess.run(['node', str(sync), 'track', tid, '--meta', str(d / 'meta.json')], env=env, capture_output=True, cwd=str(here.parent / 'kirtan-sync'))
            if r.returncode:
                raise RuntimeError('analysis failed: ' + r.stderr.decode('utf-8', 'replace')[-300:])
            report = (d / 'report.txt').read_text(encoding='utf-8')
            grade = re.search(r'^grade (\w)', report, re.M).group(1)
            m = re.search(r'singing explained (\d+)%', report)
            out = KR_HOME / tid
            out.mkdir(parents=True, exist_ok=True)
            for name in ('report.txt', 'lines.json'):
                if (d / name).exists():
                    shutil.copy2(d / name, out / name)
            return dict(grade=grade, lit_share=round(int(m.group(1)) / 100, 2) if m else 0, audio_minutes=round(len(pcm) / engine.SR / 60, 2))
        finally:
            shutil.rmtree(d, ignore_errors=True)
    return work


def set_low_priority():
    k = ctypes.windll.kernel32
    k.SetPriorityClass(k.GetCurrentProcess(), 0x4000)  # BELOW_NORMAL, inherited by ffmpeg, node and the separator


def main(argv=None):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    ap = argparse.ArgumentParser()
    ap.add_argument('action', choices=['plan', 'run', 'status'])
    ap.add_argument('--max', type=int, default=0)
    ap.add_argument('--voice-only', action='store_true')
    ap.add_argument('--threads', type=int, default=2)
    a = ap.parse_args(argv)
    for d in (KR_HOME, STATE, WORK):
        d.mkdir(parents=True, exist_ok=True)
    # Started by Windows (not by the caller's window), so nothing is inherited: everything stays on L:, nothing on C:.
    os.environ.setdefault('TIMING_STEMS', str(KR_HOME / '_stems'))
    os.environ['TEMP'] = os.environ['TMP'] = str(WORK / 'tmp')
    os.environ['NUMBA_CACHE_DIR'] = str(WORK / 'numba')
    os.environ.setdefault('HF_HOME', str(TIMING_HOME / 'models' / 'demucs-hf'))
    os.environ['PYTHONDONTWRITEBYTECODE'] = '1'
    sys.dont_write_bytecode = True
    (WORK / 'tmp').mkdir(parents=True, exist_ok=True)
    import tempfile
    tempfile.tempdir = str(WORK / 'tmp')
    if a.action == 'status':
        print(status_text())
    elif a.action == 'plan':
        counts, target = load_target()
        write_priority(order_target(target))
        print(json.dumps(counts, indent=1))
    else:
        set_low_priority()
        run_loop(real_worker(a.voice_only, a.threads), a.max, voice_only=a.voice_only)


if __name__ == '__main__':
    main()
