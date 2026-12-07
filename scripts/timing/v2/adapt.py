"""A small fine-tuning of the Punjabi acoustic model that this PC (CPU only) can do.

The network itself is frozen. A little head (about 0.3 million weights) reads its last hidden layer and ADDS a
correction to its letter scores; it starts at zero, so before training the model is exactly the int8 Punjabi model.
It learns from lines of verified paath (synth.TRAIN, never the dev or held-out tracks) changed to be more like singing:
slower, higher or lower, with real accompaniment residue underneath. Corrections made by ear (--corrections) are added
as training lines too.

  python adapt.py prep                      a copy of the model that also outputs its hidden layer (on L:)
  python adapt.py features [--minutes 40] [--corrections FOLDER]
  python adapt.py train [--epochs 12]
"""
import argparse
import json
import random
import time

import numpy as np

import v2common as v
import engine
import synth
from common import MODELS, pa_tokens

FOLDER = v.V2 / 'adapt'
HIDDEN = '/wav2vec2/encoder/layers.11/final_layer_norm/LayerNormalization_output_0'
BASE = MODELS / 'pa-xlsr' / 'onnx' / 'model_int8.onnx'
GRAPH = FOLDER / 'pa-int8-hidden.onnx'
HEAD = FOLDER / 'head.pt'
BLANK, SPACE, V = 1, 4, 65
WIDTH = 768  # of the model's last hidden layer


def prep():
    import onnx
    m = onnx.load(str(BASE))
    m.graph.output.append(onnx.helper.make_tensor_value_info(HIDDEN, onnx.TensorProto.FLOAT, None))
    FOLDER.mkdir(parents=True, exist_ok=True)
    onnx.save(m, str(GRAPH))


def session(threads, graph):
    import onnxruntime as ort
    o = ort.SessionOptions()
    o.intra_op_num_threads = threads
    o.log_severity_level = 3
    return ort.InferenceSession(str(graph), o, providers=['CPUExecutionProvider'])


def head():
    import torch
    from torch import nn

    class Head(nn.Module):
        def __init__(self):
            super().__init__()
            self.inp = nn.Linear(WIDTH, 192)
            self.a = nn.Conv1d(192, 192, 5, padding=2)
            self.b = nn.Conv1d(192, 192, 5, padding=4, dilation=2)
            self.drop = nn.Dropout(0.2)
            self.out = nn.Linear(192, V)
            nn.init.zeros_(self.out.weight)
            nn.init.zeros_(self.out.bias)

        def forward(self, hidden, logits):  # (batch, frames, ...)
            x = torch.nn.functional.gelu(self.inp(self.drop(hidden))).transpose(1, 2)
            x = x + torch.nn.functional.gelu(self.a(x))
            x = x + torch.nn.functional.gelu(self.b(self.drop(x)))
            return logits + self.out(x.transpose(1, 2))

    return Head()


class _Session:
    """Stands where engine.Model has its ONNX session: the same input, the corrected letter scores out."""

    def __init__(self, threads, corrected):
        import torch
        torch.set_num_threads(threads)
        self.net = session(threads, GRAPH)
        self.head = None
        if corrected:
            self.head = head()
            self.head.load_state_dict(torch.load(HEAD, weights_only=True))
            self.head.eval()

    def run(self, _, feed):
        import torch
        logits, hidden = self.net.run(['logits', HIDDEN], feed)
        if self.head is not None:
            with torch.inference_mode():
                logits = self.head(torch.from_numpy(hidden), torch.from_numpy(logits)).numpy()
        return [logits]


class AdaptedModel(engine.Model):
    """'pa2': int8 Punjabi model plus the trained head. 'paq': the same int8 model without it (to tell the effect of the
    head from the effect of int8)."""

    def __init__(self, name, threads=2):
        self.kind = 'pa'
        self.input = 'input_values'
        self.sess = _Session(threads, name == 'pa2')


def targets(words):
    out = []
    for w in words:
        toks = pa_tokens(w)
        if toks:
            out += ([SPACE] if out else []) + toks
    return out


def utterances(minutes, rng):
    """[(words, samples)]: one to three lines of a training track."""
    out = []
    per_track = minutes * 60 / len(synth.TRAIN)
    for track in synth.TRAIN:
        pcm = engine.decode(synth.source_audio(track))
        lines = synth.paath_lines(track, pcm)
        rng.shuffle(lines)
        used, k = 0.0, 0
        while k < len(lines) and used < per_track:
            group = lines[k:k + rng.choice([1, 1, 2, 3])]
            k += len(group)
            words = [w for l in group for w in l[1]]
            cut = np.concatenate([l[3] for l in group])
            out.append((words, cut))
            used += len(cut) / engine.SR
    return out


def corrected_utterances(folder):
    """Clips a person checked by ear, as training lines: the words heard (not those marked wrong), the clip's audio."""
    import benchmark
    from common import AUDIO
    out, cache = [], {}
    for item in benchmark.load(folder):
        if not item['checked']:
            continue
        words = [w['w'] for w in sorted(item['words'], key=lambda w: w['start']) if w['verdict'] != 'wrong']
        track = item['track']
        stem = v.STEMS / f'{track}.vocals.wav'
        path = stem if stem.exists() else synth.source_audio(track) if track.startswith('mehnga-') else AUDIO / f'{track}.mp3'
        if track not in cache:
            cache[track] = engine.decode(path)
        a = int(item['offset'] * engine.SR)
        out.append((words, cache[track][a:a + int(item['duration'] * engine.SR)]))
    return out


def features(args):
    rng = random.Random(7)
    beds = [engine.decode(v.STEMS / f'{i}.rest.wav') for i in v.tracks()['dev'] if (v.STEMS / f'{i}.rest.wav').exists()]
    if not beds:
        raise SystemExit('no accompaniment stems yet (stems2.py)')
    net = session(args.threads, GRAPH)
    todo = utterances(args.minutes, rng)
    extra = corrected_utterances(args.corrections) if args.corrections else []
    todo += extra
    print(len(todo), 'lines,', len(extra), 'of them checked by ear', flush=True)
    hidden, logits, labels = [], [], []
    started, total = time.time(), 0.0
    for n, (words, cut) in enumerate(todo):
        want = targets(words)
        # Once as sung-like as the test set, and once more at another speed and pitch.
        for _ in range(2):
            x = synth.stretch(cut, rng.uniform(0.55, 1.1), rng.uniform(-3, 3))
            if rng.random() < 0.85:
                x = synth.add_bed(x, beds, rng, rng.uniform(4, 18))
            if not 8000 < len(x) <= 30 * engine.SR or not want:
                continue
            z = ((x - x.mean()) / np.sqrt(x.var() + 1e-7)).astype(np.float32)
            lg, h = net.run(['logits', HIDDEN], dict(input_values=z[None]))
            if len(want) * 2 > len(lg[0]):
                continue
            hidden.append(h[0].astype(np.float16))
            logits.append(lg[0].astype(np.float16))
            labels.append(np.array(want, np.int64))
            total += len(x) / engine.SR
        if n % 100 == 99:
            print(f'{n + 1} of {len(todo)} lines, {total / 60:.0f} min of audio in {(time.time() - started) / 60:.0f} min', flush=True)
    lengths = np.array([len(h) for h in hidden])
    np.save(FOLDER / 'hidden.npy', np.concatenate(hidden))
    np.save(FOLDER / 'logits.npy', np.concatenate(logits))
    np.savez(FOLDER / 'labels.npz', lengths=lengths, label_lengths=np.array([len(l) for l in labels]), labels=np.concatenate(labels))
    print(f'{len(hidden)} training pieces, {total / 60:.0f} min of audio', flush=True)


def train(args):
    import torch
    torch.set_num_threads(args.threads)
    torch.manual_seed(7)
    d = np.load(FOLDER / 'labels.npz')
    hidden = np.load(FOLDER / 'hidden.npy', mmap_mode='r')
    logits = np.load(FOLDER / 'logits.npy', mmap_mode='r')
    ends, lends = np.cumsum(d['lengths']), np.cumsum(d['label_lengths'])
    spans = [(e - n, e, le - ln, le) for e, n, le, ln in zip(ends, d['lengths'], lends, d['label_lengths'])]
    rng = random.Random(7)
    order = list(range(len(spans)))
    rng.shuffle(order)
    check, rest = order[:len(order) // 10], order[len(order) // 10:]
    model = head()
    opt = torch.optim.AdamW(model.parameters(), lr=6e-4, weight_decay=0.05)
    ctc = torch.nn.CTCLoss(blank=BLANK, zero_infinity=True)

    def batch(ids):
        T = max(spans[i][1] - spans[i][0] for i in ids)
        h = torch.zeros(len(ids), T, WIDTH)
        lg = torch.zeros(len(ids), T, V)
        lg[:, :, BLANK] = 10.0
        for k, i in enumerate(ids):
            a, b = spans[i][:2]
            h[k, :b - a] = torch.from_numpy(hidden[a:b].astype(np.float32))
            lg[k, :b - a] = torch.from_numpy(logits[a:b].astype(np.float32))
        lab = torch.from_numpy(np.concatenate([d['labels'][spans[i][2]:spans[i][3]] for i in ids]))
        return h, lg, lab, torch.tensor([spans[i][1] - spans[i][0] for i in ids]), torch.tensor([spans[i][3] - spans[i][2] for i in ids])

    def loss_of(ids):
        h, lg, lab, T, L = batch(ids)
        out = model(h, lg).log_softmax(-1).transpose(0, 1)
        return ctc(out, lab, T, L)

    def held():
        model.eval()
        with torch.inference_mode():
            return float(np.mean([float(loss_of(check[i:i + 8])) for i in range(0, len(check), 8)]))

    best = held()
    torch.save(model.state_dict(), HEAD)
    print(f'before training: check loss {best:.3f} (the int8 model as it is)', flush=True)
    for epoch in range(args.epochs):
        model.train()
        by_length = sorted(rest, key=lambda i: spans[i][1] - spans[i][0] + rng.random() * 100)
        batches = [by_length[i:i + 8] for i in range(0, len(by_length), 8)]
        rng.shuffle(batches)
        seen = []
        for ids in batches:
            opt.zero_grad()
            loss = loss_of(ids)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 5.0)
            opt.step()
            seen.append(float(loss))
        now = held()
        if now < best:
            best = now
            torch.save(model.state_dict(), HEAD)
        print(f'epoch {epoch + 1}: train loss {np.mean(seen):.3f}, check loss {now:.3f}{" (kept)" if now == best else ""}', flush=True)


if __name__ == '__main__':
    v.below_normal()
    ap = argparse.ArgumentParser()
    ap.add_argument('step', choices=['prep', 'features', 'train'])
    ap.add_argument('--minutes', type=float, default=40)
    ap.add_argument('--epochs', type=int, default=12)
    ap.add_argument('--corrections')
    ap.add_argument('--threads', type=int, default=2)
    args = ap.parse_args()
    dict(prep=lambda a: prep(), features=features, train=train)[args.step](args)
