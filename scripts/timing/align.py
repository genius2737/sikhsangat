"""Word timing by line-graph CTC Viterbi.

Every line of the text is a chain of CTC letter states. One pass over the whole recording may go on to the next line,
sing a line again, go back to an earlier line (refrain, repeat), or rest in a filler state (silence, intro, music,
alaap, spoken words) between lines. So the real order a performer sings is kept, and nothing is ever spaced evenly or
estimated from text length: each time is a frame where the model heard that letter.

Long banis (Sukhmani) are decoded inside a moving band of lines around the best one, so memory stays small.
"""
import numpy as np
from numba import njit

NEG = -1e30

# Costs in log-prob units. filler: per frame score of the filler state (and floor for the blank there).
MODES = {
    # paath: recited once, in order, in whole lines. Repeats cost something; skipping or starting mid-line costs a lot.
    'paath': dict(filler=-3.5, nxt=0.0, same=-20.0, back=-30.0, refrain=-30.0, far=-60.0, part=-40.0, band=24),
    # kirtan: as scripts/kirtan-sync/kirtan-lines.cjs (refrains, part lines, long music).
    'kirtan': dict(filler=-3.0, nxt=0.0, same=-1.0, back=-6.0, refrain=-2.0, far=-6.0, part=-3.0, band=100000),
}


def build_units(lines, tokenize, silent=lambda w: False):
    """lines: [{words:[str], shabad, refrain}] -> units with tokens and the word each token belongs to.
    A line with no spoken letters is left out (it keeps its index in 'line')."""
    units = []
    for li, ln in enumerate(lines):
        toks, own = [], []
        for wi, w in enumerate(ln['words']):
            if silent(w):
                continue
            for part in ln['say'][wi] if 'say' in ln else (w,):  # 'say': what is read where it differs from what is written
                for t in tokenize(part):
                    toks.append(t)
                    own.append(wi)
        if toks:
            units.append(dict(line=li, toks=toks, own=own, shabad=ln.get('shabad') or 0, refrain=bool(ln.get('refrain'))))
    return units


def _layout(units):
    off = np.zeros(len(units) + 1, np.int64)
    for k, u in enumerate(units):
        off[k + 1] = off[k] + 2 * len(u['toks']) + 1
    S = int(off[-1])
    lab = np.zeros(S, np.int64)
    skip = np.zeros(S, np.int8)
    enter = np.zeros(S, np.int8)  # 1: entry at the line start, 2: at a word inside the line
    leave = np.zeros(S, np.int8)  # same for exits
    unit_of = np.zeros(S, np.int64)
    for k, u in enumerate(units):
        o = int(off[k])
        toks, own = u['toks'], u['own']
        n = len(toks)
        unit_of[o:o + 2 * n + 1] = k
        for i in range(n):
            s = o + 2 * i + 1
            lab[s] = toks[i]
            if i > 0 and toks[i] != toks[i - 1]:
                skip[s] = 1
            if i == 0:
                enter[s] = 1
                enter[s - 1] = 1
            elif own[i - 1] != own[i]:
                enter[s] = 2
            if i == n - 1:
                leave[s] = 1
                leave[s + 1] = 1
            elif own[i + 1] != own[i]:
                leave[s] = 2
    shabad = np.array([u['shabad'] for u in units], np.int64)
    refrain = np.array([u['refrain'] for u in units], np.int8)
    return off, lab, skip, enter, leave, unit_of, shabad, refrain


@njit(cache=True)
def _cost(a, b, start, shabad, refrain, nxt, same, back, ref, far):
    if a < 0:
        return 0.0 if (b == start or (refrain[b] and ref == -2.0)) else far
    if b == a + 1 and shabad[a] == shabad[b]:
        return nxt
    if b == a:
        return same
    if refrain[b]:
        return ref
    return back if b < a else far


@njit(cache=True)
def _viterbi(em, off, lab, skip, enter, leave, unit_of, shabad, refrain, band, band_states, start,
             filler, nxt, same, back, ref, far, part):
    T = em.shape[0]
    NU = off.shape[0] - 1
    S = off[NU]
    W = min(band, NU)
    prev = np.full(S, NEG)
    cur = np.full(S, NEG)
    G = np.full(NU, NEG)
    Gn = np.full(NU, NEG)
    bp = np.zeros((T, band_states), np.uint8)
    lo_at = np.zeros(T, np.int32)
    exit_at = np.zeros((T, W), np.int64)
    g_from = np.zeros((T, W), np.uint8)
    e_from = np.zeros((T, W), np.int32)
    e_via = np.zeros((T, W), np.uint8)
    X = np.zeros(W)
    src = np.zeros(W)
    E = np.zeros(W)
    G0 = max(em[0, 0], filler)
    lead = max(0, W // 3)
    lo = max(0, min(start - lead, NU - W))
    lo_at[0] = lo
    for v in range(lo, lo + W):
        c = _cost(-1, v, start, shabad, refrain, nxt, same, back, ref, far)
        for s in range(off[v], off[v] + 2):
            prev[s] = c + em[0, lab[s]]
    center = start
    for t in range(1, T):
        want = max(0, min(center - lead, NU - W))
        if want != lo:
            # lines that leave the band are forgotten
            if want > lo:
                for u in range(lo, min(want, lo + W)):
                    G[u] = NEG
                    for s in range(off[u], off[u + 1]):
                        prev[s] = NEG
                        cur[s] = NEG
            else:
                for u in range(max(want + W, lo), lo + W):
                    G[u] = NEG
                    for s in range(off[u], off[u + 1]):
                        prev[s] = NEG
                        cur[s] = NEG
            lo = want
        lo_at[t] = lo
        for i in range(W):
            u = lo + i
            bx = NEG
            bs = off[u + 1] - 1
            for s in range(off[u], off[u + 1]):
                if leave[s]:
                    x = prev[s] + (part if leave[s] == 2 else 0.0)
                    if x > bx:
                        bx = x
                        bs = s
            X[i] = bx
            exit_at[t, i] = bs
            src[i] = max(G[u], bx)
        for j in range(W):
            v = lo + j
            best = G0 + _cost(-1, v, start, shabad, refrain, nxt, same, back, ref, far)
            frm = -1
            via = 0
            for i in range(W):
                a = lo + i
                x = src[i] + _cost(a, v, start, shabad, refrain, nxt, same, back, ref, far)
                if x > best:
                    best = x
                    frm = a
                    via = 1 if G[a] >= X[i] else 0
            E[j] = best
            e_from[t, j] = frm
            e_via[t, j] = via
        ge = max(em[t, 0], filler)
        for i in range(W):
            u = lo + i
            if G[u] >= X[i]:
                Gn[u] = G[u] + ge
                g_from[t, i] = 0
            else:
                Gn[u] = X[i] + ge
                g_from[t, i] = 1
        G0 += ge
        base = off[lo]
        top = G0
        center = start if lo <= start < lo + W else lo + lead
        for j in range(W):
            u = lo + j
            if Gn[u] > top:
                top = Gn[u]
                center = u
            for s in range(off[u], off[u + 1]):
                best = prev[s]
                b = 0
                if s - off[u] > 0 and prev[s - 1] > best:
                    best = prev[s - 1]
                    b = 1
                if skip[s] and prev[s - 2] > best:
                    best = prev[s - 2]
                    b = 2
                if enter[s]:
                    e = E[j] + (part if enter[s] == 2 else 0.0)
                    if e > best:
                        best = e
                        b = 3
                val = best + em[t, lab[s]]
                cur[s] = val
                bp[t, s - base] = b
                if val > top:
                    top = val
                    center = u
        for j in range(W):
            u = lo + j
            G[u] = Gn[u]
        tmp = prev
        prev = cur
        cur = tmp

    # End: filler, or the end of a word. Stopping before the last line costs as much as skipping.
    kind = 0  # 0 start filler, 1 filler after unit, 2 in a chain
    where = 0
    score = G0 + (far if NU > 1 else 0.0)
    for u in range(lo, lo + W):
        pen = 0.0 if u == NU - 1 else far
        if G[u] + pen > score:
            score = G[u] + pen
            kind = 1
            where = u
        for s in range(off[u], off[u + 1]):
            if leave[s]:
                x = prev[s] + (part if leave[s] == 2 else 0.0) + pen
                if x > score:
                    score = x
                    kind = 2
                    where = s
    # Backtrack: one (occurrence, token, frame) per letter frame.
    out_occ = np.full(T, -1, np.int32)
    out_unit = np.full(T, -1, np.int32)
    out_tok = np.full(T, -1, np.int32)
    occ = 0
    t = T - 1
    while t >= 0:
        lo = lo_at[t]
        if kind == 2:
            s = where
            u = unit_of[s]
            j = s - off[u]
            if j % 2 == 1:
                out_occ[t] = occ
                out_unit[t] = u
                out_tok[t] = (j - 1) // 2
            b = bp[t, s - off[lo]] if t > 0 else 3
            if b == 3:
                occ += 1
                if t == 0:
                    break
                i = u - lo
                frm = e_from[t, i]
                if frm < 0:
                    kind = 0
                elif e_via[t, i]:
                    kind = 1
                    where = frm
                else:
                    kind = 2
                    where = exit_at[t, frm - lo]
            else:
                where = s - b
        elif kind == 1:
            i = where - lo
            if t > 0 and 0 <= i < W and g_from[t, i] == 1:
                kind = 2
                where = exit_at[t, i]
        t -= 1
    return score, out_occ, out_unit, out_tok


def align(em, units, mode, start=0, **override):
    """em: (T, V) float32 log-probs with the blank at 0. Returns (occurrences in time order, score).
    occurrence: {line, words: [{i, start, end, conf}]} for the words whose letters were placed."""
    P = dict(MODES[mode], **override)
    if not units or len(em) < 2:
        return [], 0.0
    off, lab, skip, enter, leave, unit_of, shabad, refrain = _layout(units)
    NU = len(units)
    W = min(P['band'], NU)
    band_states = int(max(off[i + W] - off[i] for i in range(NU - W + 1)))
    if len(em) * band_states > 2.5e9:
        raise MemoryError(f'too long for one pass ({len(em)} frames x {band_states} states)')
    score, occ, unit, tok = _viterbi(np.asarray(em, np.float32), off, lab, skip, enter, leave, unit_of, shabad, refrain,
                                     W, band_states, int(start), float(P['filler']), float(P['nxt']), float(P['same']),
                                     float(P['back']), float(P['refrain']), float(P['far']), float(P['part']))
    frames = np.nonzero(occ >= 0)[0]
    out = []
    if not len(frames):
        return out, float(score)
    cuts = np.nonzero(np.diff(occ[frames]))[0] + 1
    for group in np.split(frames, cuts):
        u = units[int(unit[group[0]])]
        per_tok = {}
        for t in group:
            i = int(tok[t])
            lp = float(em[t, u['toks'][i]])
            a = per_tok.get(i)
            if a is None:
                per_tok[i] = [int(t), int(t) + 1, lp, 1]
            else:
                a[1] = int(t) + 1
                a[2] += lp
                a[3] += 1
        words = {}
        for i, (a, b, lp, n) in sorted(per_tok.items()):
            w = words.setdefault(u['own'][i], [a, b, 0.0, 0])
            w[0] = min(w[0], a)
            w[1] = max(w[1], b)
            w[2] += lp / n  # a vowel held for seconds counts once
            w[3] += 1
        out.append(dict(line=u['line'], words=[dict(i=wi, start=a, end=b, conf=c / n) for wi, (a, b, c, n) in sorted(words.items())]))
    return out, float(score)
