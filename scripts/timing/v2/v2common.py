"""Shared by the second-generation timing experiments (docs/TIMING-V2.md). Everything heavy lives on L:\timing-work\v2."""
import ctypes
import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))  # the first-generation modules: common, align, engine, qa

V2 = Path(os.environ.get('TIMING_V2', r'L:\timing-work\v2'))
STEMS = V2 / 'stems'
EXP = V2 / 'exp'
os.environ.setdefault('NUMBA_CACHE_DIR', str(V2 / 'cache' / 'numba'))
sys.dont_write_bytecode = True


def below_normal():
    """Heavy work never competes with the owner or with a run in progress: below-normal priority, and one step lower
    (idle) while a first-generation run holds its lock, so that run always gets the processor first."""
    if os.name == 'nt':
        k = ctypes.windll.kernel32
        k.GetCurrentProcess.restype = ctypes.c_void_p
        k.SetPriorityClass.argtypes = [ctypes.c_void_p, ctypes.c_uint32]
        # The live work folder, even when this process works in a scratch TIMING_HOME (pilot.py).
        home = Path(os.environ.get('TIMING_LIVE_HOME', r'I:\Gurbani App Data\timing'))
        k.SetPriorityClass(k.GetCurrentProcess(), 0x40 if (home / 'state' / 'run.lock').exists() else 0x4000)


def tracks():
    return json.loads((HERE / 'experiment-tracks.json').read_text(encoding='utf-8'))
