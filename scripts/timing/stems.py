"""The temporary vocal stem of one recording: made by separate.py in the separator's own Python, decoded, deleted."""
import os
import shutil
import subprocess
from pathlib import Path

import engine
from common import HOME, SCRIPTS

SLACK = 0.1  # seconds: a stem this much longer or shorter than the recording would shift the word times


def vocal_pcm(track_id, source, threads, samples, decode=engine.decode):
    """-> the voice alone, as the models hear it (16 kHz mono). `samples`: length of the recording decoded the same way.
    The stem folder is removed whatever happens."""
    folder = Path(os.environ.get('TIMING_STEMS', r'L:\timing-work')) / track_id
    python = os.environ.get('TIMING_SEP_PYTHON', str(HOME / 'sep-venv' / 'Scripts' / 'python.exe'))
    script = os.environ.get('TIMING_SEPARATE_SCRIPT', str(SCRIPTS / 'separate.py'))
    # The separator's model stays on the work drive, and is not looked up online once it is there.
    models = HOME / 'models' / 'demucs-hf'
    env = dict(os.environ, HF_HOME=str(models), TORCH_HOME=str(HOME / 'models' / 'demucs-torch'),
               HF_HUB_OFFLINE='1' if (models / 'hub').exists() else '0')
    folder.mkdir(parents=True, exist_ok=True)
    try:
        stem = folder / 'vocals.wav'
        r = subprocess.run([python, script, str(source), str(stem), '--threads', str(threads)], env=env, capture_output=True)
        if r.returncode or not stem.exists():
            raise RuntimeError('vocal separation failed: ' + r.stderr.decode('utf-8', 'replace')[-500:].strip())
        pcm = decode(stem)
        if abs(len(pcm) - samples) > SLACK * engine.SR:
            raise RuntimeError(f'the vocal stem has another length than the recording ({len(pcm)} and {samples} samples)')
        return pcm
    finally:
        shutil.rmtree(folder, ignore_errors=True)
