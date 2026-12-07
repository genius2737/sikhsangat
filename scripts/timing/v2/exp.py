"""The experiments of docs/TIMING-V2.md. Everything is cached on L:, so a step is only ever done once.

  python exp.py emit <set> [--audio voc,hs,mix] [--models mms,pa] [--threads 2]
  python exp.py eval <set> --audio voc --pair mms,pa --variants base,floor-4,two
sets: dev, held (real kirtan, experiment-tracks.json), synth-dev, synth-held (known word times, synth.py)
"""
import argparse
import json
import subprocess
import sys
import time

import numpy as np

import v2common as v
import align
import decode2
import engine
import qa
import texts
import track as t1
from common import AUDIO, BACKUP, OUT, SCRIPTS, is_marker, mms_tokens, pa_tokens, read_json

# Variants of the decoder. 'costs' go to align.align over its kirtan mode; floor and two: decode2.
VARIANTS = {
    'base': dict(),
    'floor-4': dict(floor=-4.0),
    'floor-3': dict(floor=-3.0),
    'two': dict(two=True),
    'floor-4+two': dict(floor=-4.0, two=True),
    'gap-2.5': dict(costs=dict(filler=-2.5)),
    'gap-4': dict(costs=dict(filler=-4.0)),
    'cheaprepeat': dict(costs=dict(same=-0.3, part=-1.5, refrain=-1.0)),
    'stricter': dict(costs=dict(back=-10.0, far=-14.0)),
    'strict+floor': dict(costs=dict(back=-10.0, far=-14.0), floor=-4.0),
    'cheap+floor': dict(costs=dict(same=-0.3, part=-1.5, refrain=-1.0), floor=-4.0),
}
# mms5, pa5: the same models with 5 s of context around each piece of audio instead of 1 s.
TOKENS = dict(mms=mms_tokens, pa=pa_tokens, pa2=pa_tokens, paq=pa_tokens, mms5=mms_tokens, pa5=pa_tokens)


def items(name):
    if name.startswith('synth-'):
        kind = name.split('-')[1]
        return sorted(p.stem for p in (v.EXP / 'synth').glob(f'{kind}-*.json'))
    return v.tracks()[name]


def audio(item, kind):
    """16 kHz mono of an item: 'mix' as recorded, 'voc' the separated voice, 'hs' with the harmonium turned down."""
    import hs
    synth = v.EXP / 'synth' / f'{item}.wav'
    if synth.exists():
        pcm = engine.decode(synth)
        return hs.suppress(pcm) if kind == 'hs' else pcm
    if kind == 'mix':
        return engine.decode(AUDIO / f'{item}.mp3')
    voice = engine.decode(v.STEMS / f'{item}.vocals.wav')
    return hs.suppress(voice, engine.decode(v.STEMS / f'{item}.rest.wav')) if kind == 'hs' else voice


def emission_file(item, kind, model):
    return v.EXP / 'emis' / f'{item}-{kind}-{model}.npy'


def emit(args):
    for model in args.models.split(','):
        net = None
        for item in items(args.set):
            for kind in args.audio.split(','):
                out = emission_file(item, kind, model)
                if out.exists() or (kind != 'mix' and not item.startswith(('dev-', 'held-')) and not (v.STEMS / f'{item}.rest.wav').exists()):
                    continue
                if net is None:
                    if model.rstrip('5') in ('mms', 'pa'):
                        net = engine.Model(model.rstrip('5'), args.threads)
                    else:
                        import adapt
                        net = adapt.AdaptedModel(model, args.threads)
                started = time.time()
                engine.CTX = (5 if model.endswith('5') else 1) * engine.SR
                pcm = audio(item, kind)
                em = net.emissions(pcm)
                out.parent.mkdir(parents=True, exist_ok=True)
                np.save(out, em.astype(np.float16))
                print(f'{item} {kind} {model}: {len(pcm) / 16000:.0f} s in {time.time() - started:.0f} s', flush=True)
        del net


def emissions(item, kind, model):
    return np.load(emission_file(item, kind, model)).astype(np.float32)


def shabad_lines(track):
    """The singable lines (as scripts/kirtan-sync structures them) of the shabads already identified for a track."""
    cache = v.EXP / 'lines' / f'{track}.json'
    if not cache.exists():
        known = read_json(OUT / f'{track}.json') if track in v.tracks()['dev'] else read_json(BACKUP / 'wordsync-original' / f'{track}.json')
        shabads = list(dict.fromkeys(l['shabad'] for l in known['lines']))
        flat = [l for s in shabads for l in texts.sggs_by_shabad()[s]]
        js = ("const K=require(process.argv[1]);let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{process.stdout.write(JSON.stringify("
              "K.structure(JSON.parse(d)).map(u=>({id:u.id,shabad:u.shabad,refrain:!!u.refrain,words:u.words.map(w=>w.text)}))))})")
        r = subprocess.run(['node', '-e', js, str(SCRIPTS.parent / 'kirtan-sync' / 'kirtan-lines.cjs')], input=json.dumps(flat, ensure_ascii=False).encode(),
                           capture_output=True, check=True)
        cache.parent.mkdir(parents=True, exist_ok=True)
        cache.write_bytes(r.stdout)
    return json.loads(cache.read_text(encoding='utf-8'))


def lines_of(item):
    synth = v.EXP / 'synth' / f'{item}.json'
    if synth.exists():
        d = json.loads(synth.read_text(encoding='utf-8'))
        return [dict(words=w, shabad=1, refrain=r) for w, r in zip(d['lines'], d['refrain'])], d['truth']
    return shabad_lines(item), None


def decode_item(item, kind, model, variant):
    lines, truth = lines_of(item)
    units = align.build_units(lines, TOKENS[model], t1.silent_kirtan)
    em = emissions(item, kind, model)
    return decode2.decode(em, units, **VARIANTS[variant]), em, lines, truth


def evaluate(item, kind, pair, variant):
    first, second = pair
    a, em, lines, truth = decode_item(item, kind, first, variant)
    b = decode_item(item, kind, second, variant)[0]
    spoken = [[i for i, w in enumerate(l['words']) if not t1.silent_kirtan(w)] for l in lines]
    source = AUDIO / f'{item}.mp3'
    metrics, tier, status, reasons, diffs = qa.evaluate(a, b, em, engine.levels(audio(item, 'mix')), spoken, 'kirtan', False,
                                                        truth is not None or engine.mp3_facts(source)['seek_ok'])
    out = dict(item=item, words=metrics.get('words', 0), agree=metrics.get('agree', 0), agree_wide=metrics.get('agree_wide', 0),
               line_agree=metrics.get('line_agree', 0), tier=tier, status=status, reasons=reasons)
    if truth is not None:
        for name, occ in ((first, a), (second, b)):
            out[name] = decode2.truth_score(occ, truth)
        # Where the two agree within 250 ms, how often is the first model's time actually right?
        flat = qa.flatten(a)
        agreed = [w for w, d in zip(flat, diffs) if abs(d) <= 0.25]
        right = 0
        for line, wi, start, *_ in agreed:
            right += any(l == line and w == wi and abs(s - start) <= 0.25 for l, w, s, _ in truth)
        out['agreed_words'] = len(agreed)
        out['agreed_right'] = right
    return out


def summary(rows, pair, truth):
    n = max(1, sum(r['words'] for r in rows))
    s = dict(tracks=len(rows), agree=sum(r['agree'] * r['words'] for r in rows) / n, agree_wide=sum(r['agree_wide'] * r['words'] for r in rows) / n,
             line_agree=float(np.mean([r['line_agree'] for r in rows])), verified=sum(r['tier'] == 'verified-word' for r in rows),
             line_level=sum(r['tier'] == 'line-level' for r in rows))
    if truth:
        for m in pair:
            total = sum(r[m]['words'] for r in rows)
            s[f'{m}_true250'] = sum(r[m]['w250'] * r[m]['words'] for r in rows) / total
            s[f'{m}_true1000'] = sum(r[m]['w1000'] * r[m]['words'] for r in rows) / total
        s['agreed_precision'] = sum(r['agreed_right'] for r in rows) / max(1, sum(r['agreed_words'] for r in rows))
    return s


def run_eval(args):
    pair = args.pair.split(',')
    names = list(VARIANTS) if args.variants == 'all' else args.variants.split(',')
    for variant in names:
        rows = [evaluate(i, args.audio, pair, variant) for i in items(args.set)
                if all(emission_file(i, args.audio, m).exists() for m in pair)]
        if not rows:
            raise SystemExit('no emissions for that set yet')
        s = summary(rows, pair, args.set.startswith('synth-'))
        key = f'{args.set}|{args.audio}|{"+".join(pair)}|{variant}'
        path = v.EXP / 'results.json'
        results = read_json(path, {}) or {}
        results[key] = dict(summary=s, rows=rows)
        path.write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding='utf-8')
        print(key, ' '.join(f'{k}={x:.3f}' if isinstance(x, float) else f'{k}={x}' for k, x in s.items()), flush=True)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    v.below_normal()
    ap = argparse.ArgumentParser()
    ap.add_argument('step', choices=['emit', 'eval'])
    ap.add_argument('set')
    ap.add_argument('--audio', default='voc')
    ap.add_argument('--models', default='mms,pa')
    ap.add_argument('--pair', default='mms,pa')
    ap.add_argument('--variants', default='base')
    ap.add_argument('--threads', type=int, default=2)
    args = ap.parse_args()
    (emit if args.step == 'emit' else run_eval)(args)
