r"""What the ragi actually sings, phrase by phrase: which words of which line, in order, with every repeat, and when each
word starts. For the Sing screen, so the words on screen are the words being sung and each goes bold as it is sung.

usage:  python sing_phrases.py --vocals <vocals.wav> --timing <wordsync\<id>.json> --out <singwords\<id>.json>
                               [--extra <extra-lines.json>]
        python sing_phrases.py --selftest
Only reads the voice, the line timing file and the extra lines; the output is written whole or not at all.

Why phrases: a ragi rarely sings a line once, whole. He sings half a line, repeats it, sings the whole line, goes back to
the rahao, and often opens with a line from another shabad. The line timing file says roughly where each line is sung;
this finds exactly what is sung.

How: the ragi's voice is split where it stops for a second or more. In each stretch the MMS model (torchaudio MMS_FA)
gives, every 20 ms, how likely each letter is. A search (Viterbi) then finds the most likely path through the shabad's
words: after a word the singer goes on to the next word, goes back to the start of the line or to an earlier word of it
(a repeat), or moves to the start of another line; each move costs a little, going on costs nothing. Alaap and other
singing without words is taken by a "no words" state. The path gives each word's start and end.

--extra: lines sung that are not in the shabad (an opening line, a line from another shabad), as
[{ "id": <BaniDB line id>, "gur": "<the Gurmukhi line>" }], found with scripts/sing/ci_gaps.py and BaniDB.

Output (kind "sing-words", version 2): phrases in order, each { line_id, from (index of its first word in the line),
start, end, words: [{ w, start, end, score }] }, and "lines": the text of every line used (BaniDB id and Gurmukhi).
"""
import argparse
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sing_text import roman, split_words, write_whole, selftest as text_selftest  # noqa: E402

SR = 16000
FPS = 50                 # MMS frames per second (20 ms)
SILENCE_S = 1.0          # the voice stopping this long splits the recording into stretches
GOES_ON_S = 8.0          # a line sung on after a pause shorter than this is one phrase (a held note, a breath)
QUIET = 0.2              # below this share of the singing's usual loudness counts as no voice
CHUNK_S, OVERLAP_S = 20.0, 1.0
# Move costs (natural log): going on in the line costs nothing.
NEXT_LINE = -2.0         # the next line, from the last word of a line
REPEAT_LINE = -1.5       # the same line again from its start (kirtan's most common move)
LINE_START = -4.0        # the start of the same line (a repeat) or of any line (the rahao, a new verse)
BACK_IN_LINE = -5.0      # back to an earlier word of the same line (a repeat of a part)
FAR = -5.0               # any other word (a phrase begun in the middle of a line: "ਮੈ ਜੇਹੀ ਘਣ ਚੇਰੀ ਰਾਮ")
FILLER_IN = -2.0         # into "no words" (alaap, a held vowel, a breath): its frames score as the likelier of a blank or a
FILLER_FRAME = -0.05     # plain vowel, less this much, so a word is chosen only where its consonants are heard
GAP_FRAME = -0.08        # each 20 ms of silence inside a word: a long pause goes to "no words", not into the word before
HOLD_FRAME = -0.12       # each 20 ms a letter is held: a long held vowel goes to "no words" and the next word is found
                         # after it, instead of the word before stretching over the next line
MIN_MEDIAN = 0.1         # a phrase whose words were found this weakly or less, on the middle word, was squeezed in
MIN_HEARD = 0.2          # a phrase none of whose words was heard better than this is noise, and left out
OTHER_LINE = -6.0        # the start of a line of the shabad that the line timings never found sung (not its first line or rahao)
SKIP_ONE = -2.5          # one word of the line not heard (a short word like ਹਉ swallowed): its time is taken from its neighbours
NEG = -1e9


# ---------------------------------------------------------------- the search (pure numpy, tested without the model)
def build_graph(word_tokens, line_of, first_of_line):
    """States for every word (CTC: blank, token, blank, token, ... blank), plus one filler state at the end.
    Returns (labels, word_of, entry, exits, n): labels[s] is the token index (0 = blank) or -1 for the filler."""
    labels, word_of, entry, exits = [], [], [], []
    for w, toks in enumerate(word_tokens):
        base = len(labels)
        for t in toks:
            labels += [0, t]
            word_of += [w, w]
        labels.append(0)
        word_of.append(w)
        entry.append((base, base + 1))                       # its first blank, its first letter
        exits.append((base + 2 * len(toks) - 1, base + 2 * len(toks)))  # its last letter, its last blank
    labels.append(-1)
    word_of.append(-1)
    return np.array(labels), np.array(word_of), entry, exits, len(labels)


def move_cost(a, b, line_of, first_of_line, n_words):
    """Cost of going from the end of word a to the start of word b."""
    if b == a + 1 and line_of[b] == line_of[a]:
        return 0.0
    if b == a + 2 and line_of[b] == line_of[a]:
        return SKIP_ONE
    if b > 0 and first_of_line[b - 1] and line_of[b - 1] == line_of[b]:
        return LINE_START + SKIP_ONE  # a line entered at its second word
    if b == a + 1 or (first_of_line[b] and line_of[b] == line_of[a] + 1):
        return NEXT_LINE
    if first_of_line[b] and line_of[b] == line_of[a]:
        return REPEAT_LINE
    if first_of_line[b]:
        return LINE_START
    if line_of[b] == line_of[a] and b <= a:
        return BACK_IN_LINE
    return FAR


def viterbi(logp, word_tokens, line_of, first_of_line, filler_tokens=(), line_cost=None):
    """logp: frames x tokens (log probabilities, blank at 0). Returns the best path as one state per frame."""
    labels, word_of, entry, exits, S = build_graph(word_tokens, line_of, first_of_line)
    W = len(word_tokens)
    filler = S - 1
    T = logp.shape[0]
    emit_idx = np.where(labels >= 0, labels, 0)
    entry_extra = np.array([(line_cost[line_of[b]] if line_cost is not None and (first_of_line[b] or (b > 0 and first_of_line[b - 1] and line_of[b - 1] == line_of[b])) else 0.0) for b in range(W)])
    moves = np.array([[move_cost(a, b, line_of, first_of_line, W) for b in range(W)] for a in range(W)]) + entry_extra[None, :]
    second = np.array([b > 0 and first_of_line[b - 1] and line_of[b - 1] == line_of[b] for b in range(W)])
    start_cost = np.where(first_of_line, 0.0, np.where(second, SKIP_ONE, FAR)) + entry_extra
    fill_idx = np.array([0] + [int(x) for x in filler_tokens])
    fill_frame = logp[:, fill_idx].max(axis=1) + FILLER_FRAME
    # Within a word: stay, step, and skip a blank between two different letters.
    prev_step = np.arange(S) - 1
    skip_ok = np.zeros(S, bool)
    for s in range(2, S - 1):
        if labels[s] > 0 and labels[s - 2] > 0 and labels[s] != labels[s - 2] and word_of[s] == word_of[s - 2]:
            skip_ok[s] = True
    same_word_prev = np.array([s > 0 and word_of[s - 1] == word_of[s] for s in range(S)])
    entry_blank = np.array([e[0] for e in entry])
    entry_tok = np.array([e[1] for e in entry])
    exit_a = np.array([e[0] for e in exits])
    exit_b = np.array([e[1] for e in exits])

    score = np.full(S, NEG)
    for b in range(W):
        score[entry_blank[b]] = start_cost[b]
        score[entry_tok[b]] = start_cost[b]
    score[filler] = FILLER_IN
    letter = labels > 0
    score = score + np.where(labels >= 0, logp[0, emit_idx], fill_frame[0])
    back = np.zeros((T, S), dtype=np.int32)
    back[0] = np.arange(S)
    for t in range(1, T):
        stay = score + np.where(letter, HOLD_FRAME, np.where(labels == 0, GAP_FRAME, 0.0))
        step = np.where(same_word_prev, np.concatenate([[NEG], score[:-1]]), NEG)
        skip = np.where(skip_ok, np.concatenate([[NEG, NEG], score[:-2]]), NEG)
        best = stay.copy(); arg = np.arange(S)
        m = step > best; best = np.where(m, step, best); arg = np.where(m, prev_step, arg)
        m = skip > best; best = np.where(m, skip, best); arg = np.where(m, np.arange(S) - 2, arg)
        # Word to word: from either exit state of word a into either entry state of word b.
        ex_score = np.maximum(score[exit_a], score[exit_b])
        ex_state = np.where(score[exit_a] >= score[exit_b], exit_a, exit_b)
        cand = ex_score[:, None] + moves                       # a x b
        a_best = cand.argmax(0)
        jump = cand[a_best, np.arange(W)]
        jump_from = ex_state[a_best]
        # From the filler into a word start (no history: as a line start), and from any word end into the filler.
        fill_in = score[filler] + start_cost
        use_fill = fill_in > jump
        jump = np.where(use_fill, fill_in, jump)
        jump_from = np.where(use_fill, filler, jump_from)
        for idx in (entry_blank, entry_tok):
            m = jump > best[idx]
            best[idx] = np.where(m, jump, best[idx])
            arg[idx] = np.where(m, jump_from, arg[idx])
        into_fill = ex_score.max() + FILLER_IN
        if into_fill > best[filler]:
            best[filler] = into_fill
            arg[filler] = ex_state[ex_score.argmax()]
        score = best + np.where(labels >= 0, logp[t, emit_idx], fill_frame[t])
        back[t] = arg
    # The path may end at any word's end, or in the filler.
    ends = np.concatenate([exit_a, exit_b, [filler]])
    s = ends[np.argmax(score[ends])]
    path = np.zeros(T, dtype=np.int32)
    for t in range(T - 1, -1, -1):
        path[t] = s
        s = back[t, s]
    return path, labels, word_of


def words_from_path(path, labels, word_of, logp, t0):
    """The words sung along the path: [(word index, start s, end s, score)], a new entry each time a word is entered."""
    out, cur = [], None
    emit_idx = np.where(labels >= 0, labels, 0)
    for t, s in enumerate(path):
        w = word_of[s]
        entered = w >= 0 and (cur is None or cur[0] != w or (t > 0 and path[t - 1] > s))
        if w < 0:
            if cur:
                out.append(cur); cur = None
            continue
        if entered:
            if cur:
                out.append(cur)
            cur = [w, t, t, [], None, None]
        cur[2] = t
        if labels[s] > 0:
            cur[3].append(math.exp(logp[t, emit_idx[s]]))
            if cur[4] is None:
                cur[4] = t
            cur[5] = t
    if cur:
        out.append(cur)
    res = []
    for w, a, b, probs, first, last in out:
        if first is None:
            continue  # only blanks: no letter of it was heard
        # A word runs from its first letter to its last, not over the blanks around it.
        res.append((w, t0 + first / FPS, t0 + (last + 1) / FPS, round(float(np.mean(probs)) if probs else 0.0, 2)))
    return res


# ---------------------------------------------------------------- the recording
def stretches(y, ref):
    hop = SR // FPS
    n = len(y) // hop
    rms = np.sqrt(np.add.reduceat(y[:n * hop] ** 2, np.arange(0, n * hop, hop)) / hop + 1e-12)
    voiced = rms > QUIET * ref
    out, i = [], 0
    gap = int(SILENCE_S * FPS)
    while i < n:
        if not voiced[i]:
            i += 1; continue
        j, quiet = i, 0
        while j < n and quiet < gap:
            quiet = 0 if voiced[j] else quiet + 1
            j += 1
        end = j - quiet
        if end - i >= FPS // 2:
            out.append((i / FPS, end / FPS))
        i = j
    return out


def emissions(model, torch, clip):
    """Log probabilities every 20 ms for a clip of any length, in overlapping 20 s windows."""
    win, ov = int(CHUNK_S * SR), int(OVERLAP_S * SR)
    parts, pos = [], 0
    while pos < len(clip):
        a = max(0, pos - ov)
        piece = torch.from_numpy(clip[a:pos + win]).float().unsqueeze(0)
        with torch.inference_mode():
            em, _ = model(piece)
        lp = torch.log_softmax(em[0], dim=-1).numpy()
        skip = int(round((pos - a) / SR * FPS))
        keep = int(round(min(win, len(clip) - pos) / SR * FPS))
        parts.append(lp[skip:skip + keep])
        pos += win
    return np.concatenate(parts) if parts else np.zeros((0, 1))


def build(y, timing, extra, model, tokenizer, torch, vowels=(), aligner=None, whisper=None):
    heading = lambda g: any(x in g for x in ('ੴ', 'ਮਹਲਾ', 'ਰਾਗੁ', 'ਘਰੁ'))
    lines = [dict(l, _cost=0.0) for l in timing.get('lines', []) if isinstance(l, dict) and l.get('gur')]
    # Lines found by a search (an opening line) cost nothing more; other lines of the shabad a little more to start.
    lines += [dict(l, _cost=0.0 if str(l.get('why', '')).startswith(('search', 'first', 'rahao')) else OTHER_LINE) for l in extra if isinstance(l, dict) and l.get('gur')]
    lines = in_bani_order([l for l in lines if not heading(l['gur'])])
    if whisper is not None:
        lines, words, line_of, index_in_line, found, hidden = build_listen(y, timing, extra, model, tokenizer, aligner, torch, whisper)
        return finish(lines, words, line_of, index_in_line, found, timing, y, hidden=hidden, method='Whisper large-v3 hears the words of each stretch; they are matched to the Gurbani words (repeats and line moves); MMS_FA times each word on the Demucs voice')
    words, line_of, first_of_line, index_in_line = [], [], [], []
    for li, l in enumerate(lines):
        ws = split_words(l['gur'])
        for k, w in enumerate(ws):
            words.append(w); line_of.append(li); first_of_line.append(k == 0); index_in_line.append(k)
    toks = tokenizer([roman(w) for w in words])
    timed = [(float(o['start']), float(o['end'])) for o in timing.get('sequence', [])]
    hop = SR // FPS
    n = len(y) // hop
    rms = np.sqrt(np.add.reduceat(y[:n * hop] ** 2, np.arange(0, n * hop, hop)) / hop + 1e-12)
    inside = np.zeros(n, bool)
    for s, e in timed:
        inside[int(s * FPS):int(e * FPS)] = True
    ref = float(np.median(rms[inside])) if inside.any() else float(np.median(rms))
    found = []
    for a, b in stretches(y, ref):
        clip = y[int(a * SR):int(b * SR)]
        lp = emissions(model, torch, clip)
        if len(lp) < 5:
            continue
        path, labels, word_of = viterbi(lp, toks, line_of, first_of_line, vowels, [l['_cost'] for l in lines])
        found += words_from_path(path, labels, word_of, lp, a)
    return finish(lines, words, line_of, index_in_line, found, timing, y, 'Viterbi over the shabad words with repeats and line moves, on MMS_FA letter probabilities of the Demucs voice')


def voice_starts(found, y):
    """No word starts while the voice is silent: each word's start moves on to the first moment of voice inside its time
    (the aligner can put the start of a word, most often a line's first, on the pause before it). A word with no voice
    in its time at all starts at its end, so it lights with the word after it."""
    hop = SR // FPS
    n = len(y) // hop
    if not n or not found:
        return found
    rms = np.sqrt(np.add.reduceat(y[:n * hop] ** 2, np.arange(0, n * hop, hop)) / hop + 1e-12)
    inside = np.zeros(n, bool)
    for _, s, e, _ in found:
        inside[int(s * FPS):int(e * FPS)] = True
    # The singing's usual loudness: the upper quarter of the words' frames, so pauses inside them do not lower it.
    ref = float(np.percentile(rms[inside] if inside.any() else rms, 75))
    voiced = rms > QUIET * ref
    out = []
    for w, s, e, sc in found:
        a, b = int(round(s * FPS)), max(int(round(s * FPS)), int(round(e * FPS)))
        hit = np.flatnonzero(voiced[a:b])
        s2 = (a + int(hit[0])) / FPS if len(hit) else e
        out.append((w, max(s, s2), e, sc))
    return out


SNAP_S = 1.5             # how far a phrase's first word may be moved to where the voice comes back after a pause
PAUSE_S = 0.5            # a pause this long or longer before the voice comes back


def snap_to_voice(phrases, found, y):
    """A phrase sung after a pause starts where the voice comes back. When the aligner put its first word up to SNAP_S
    away from that moment (a held first syllable it gave to the pause, or a start in the pause), the first word moves
    there; but not when another sung word that is not shown lies between (the voice coming back is that word's)."""
    hop = SR // FPS
    n = len(y) // hop
    if not n or not phrases:
        return
    rms = np.sqrt(np.add.reduceat(y[:n * hop] ** 2, np.arange(0, n * hop, hop)) / hop + 1e-12)
    inside = np.zeros(n, bool)
    for p in phrases:
        inside[int(p['words'][0]['start'] * FPS):int(p['words'][-1]['end'] * FPS)] = True
    ref = float(np.percentile(rms[inside] if inside.any() else rms, 75))
    voiced = rms > QUIET * ref
    q = int(PAUSE_S * FPS)
    shown = {(x['start'], x['end']) for p in phrases for x in p['words']}
    prev_end = 0.0
    for p in phrases:
        ws = p['words']
        s0 = ws[0]['start']
        lo, hi = max(q, int((s0 - SNAP_S) * FPS)), min(n, int((s0 + SNAP_S) * FPS) + 1)
        backs = [i / FPS for i in range(lo, hi) if voiced[i] and not voiced[i - q:i].any()]
        first_end = max(x['end'] for x in ws[:2]) if len(ws) > 1 else ws[0]['end']
        backs = [b for b in backs if b > prev_end + 0.1 and b < first_end]
        if backs:
            b = round(min(backs, key=lambda t: abs(t - s0)), 2)
            lo_t, hi_t = min(b, s0), max(b, s0)
            between = any(a < hi_t and e > lo_t and (round(a, 2), round(e, 2)) not in shown for _, a, e, _ in found)
            if b != s0 and not between:
                for x in ws:
                    if x['start'] == s0:
                        x['start'] = b
                        x['end'] = max(x['end'], b)
                p['start'] = b
        prev_end = ws[-1]['end']


def no_overlap(phrases):
    """One phrase at a time: where two stretches heard apart overlap a little at their edges, the earlier phrase's last
    word ends where the next phrase starts."""
    for a, b in zip(phrases, phrases[1:]):
        last = a['words'][-1]
        for x in b['words']:  # a start before the earlier phrase's last word: moved to it (a few hundredths at most)
            if x['start'] < last['start']:
                x['start'] = last['start']; x['end'] = max(x['end'], x['start'])
        b['start'] = b['words'][0]['start']
        if b['start'] < last['end']:
            last['end'] = b['start']
            a['end'] = last['end']


def finish(lines, words, line_of, index_in_line, found, timing, y, method, hidden=()):
    timed = [(float(o['start']), float(o['end'])) for o in timing.get('sequence', [])]
    # Phrases: words going on in order inside one line; anything else starts a new phrase.
    first_word = {}
    for i, li in enumerate(line_of):
        first_word.setdefault(li, i)
    found = voice_starts(found, y)
    phrases = []
    for w, s, e, sc in found:
        li, k = line_of[w], index_in_line[w]
        p = phrases[-1] if phrases else None
        word = {'w': words[w], 'start': round(s, 2), 'end': round(e, 2), 'score': sc}
        if p and p['_line'] == li and p['_last'] < k <= p['_last'] + 2 and s - p['end'] < GOES_ON_S:
            if k == p['_last'] + 2:  # the word between was not heard: lit with the next one
                p['words'].append({'w': words[first_word[li] + k - 1], 'start': round(s, 2), 'end': round(s, 2), 'score': 0.0})
            p['words'].append(word); p['end'] = round(e, 2); p['_last'] = k
        else:
            ws = [word]
            if k == 1:  # the line's first word was not heard: lit with its second
                ws.insert(0, {'w': words[first_word[li]], 'start': round(s, 2), 'end': round(s, 2), 'score': 0.0})
            phrases.append({'_line': li, '_last': k, 'line_id': lines[li]['id'], 'from': k - (len(ws) - 1), 'start': round(s, 2), 'end': round(e, 2), 'words': ws})
    # A phrase the subtitle timings also have sung there (the same line, at the same time) stays whatever its scores.
    timed_at = [(str(o.get('line_id')), float(o['start']), float(o['end'])) for o in timing.get('sequence', []) if 'start' in o and 'end' in o]
    confirmed = lambda p: any(lid == str(p['line_id']) and s < p['end'] and e > p['start'] for lid, s, e in timed_at)
    phrases = [p for p in phrases if confirmed(p) or max(x['score'] for x in p['words']) >= MIN_HEARD]
    # A single word on its own, or words squeezed onto a moment the aligner could not find them in (most scores near
    # nothing), would flash a line for a moment: left out.
    phrases = [p for p in phrases if confirmed(p) or (len(p['words']) >= 2 and float(np.median([x['score'] for x in p['words']])) >= MIN_MEDIAN)]
    snap_to_voice(phrases, list(found) + list(hidden), y)
    no_overlap(phrases)
    for p in phrases:
        del p['_line'], p['_last']
    scores = [x['score'] for p in phrases for x in p['words']]
    covered = sum(1 for s, e in timed if any(p['start'] < e and p['end'] > s for p in phrases))
    ok_timing = timing.get('kind') == 'kirtan' and timing.get('grade') in ('A', 'B') and timing.get('deployable') == 'yes'
    return {
        'id': timing.get('id'), 'kind': 'sing-words', 'version': 2,
        'method': method,
        'duration': round(len(y) / SR, 2), 'phrases_count': len(phrases),
        'timed_lines_met': round(covered / len(timed), 2) if timed else 0.0,
        'mean_score': round(float(np.mean(scores)), 2) if scores else 0.0,
        'deployable': 'yes' if ok_timing and phrases and (not timed or covered / len(timed) >= 0.8) else 'no',
        'lines': [{'id': l['id'], 'gur': l['gur']} for l in lines],
        'phrases': phrases,
    }


# ---------------------------------------------------------------- listening first (the default)
# Whisper hears what is sung in each stretch (it is good at which words, loose about when); the words it hears are
# matched to the exact Gurbani words with the same moves as above (go on, repeat, next line, another line); then the MMS
# aligner times each of those words on the voice (it is exact about when, once it knows which words).
MATCH_AT = 0.55          # a heard word this alike (0 to 1, by sound) or more counts for the word; less counts against it
NOT_HEARD = -1.2         # a Gurbani word Whisper did not hear (swallowed, or merged into the next)
MAX_PIECE_S = 25.0       # Whisper hears at most this much at a time
EXTRA_HEARD = -1.5       # a word Whisper heard that is no Gurbani word here (a vocable, a mishearing)


# What Whisper hears says which words; these move costs only break ties, so they are gentler than the sound-only ones.
T_NEXT_LINE, T_SKIP_ONE, T_REPEAT_LINE, T_BACK_IN_LINE, T_LINE_START, T_MID_LINE, T_OTHER_LINE = -0.5, -1.5, -1.0, -1.5, -2.0, -2.5, -1.5
T_SPLIT = -0.6           # Whisper splitting one word in two, or running two together: it happens, but less often than not
T_SAME_WORD = -2.5       # the same word again at once: singers hold a word, they rarely say it twice
T_PREV_LINE = -1.0       # back to the start of the line before (a couplet sung line A, line B, line A again)
MIN_ALIKE = 0.5          # a stretch whose heard words match the Gurbani words less than this on average is left out
LOW_ALIKE = 0.35         # a heard word less alike than this is never taken for a Gurbani word (it is a vocable or noise)
SURE_LENGTH = 0.6        # a sure match is at least this long against the other (Latin letters)
GOOD_ALIKE = 0.55        # a heard word at least this alike is a sure match; a stretch needs two of them (or one strong one)
MAX_WORDS_PER_S = 5.0    # Whisper "hearing" more words a second than anyone sings is making them up


def sung_words(gur):
    """The words of a line that are sung: all of them but a closing ਰਹਾਉ, which marks the refrain and is not sung.
    It is the last word, so the place of every other word in the line is unchanged."""
    ws = split_words(gur)
    if ws and ws[-1].split()[0].strip('॥੦੧੨੩੪੫੬੭੮੯') == 'ਰਹਾਉ':
        ws = ws[:-1]
    return ws


def in_bani_order(lines):
    """The lines in the order they stand in Gurbani (BaniDB verse ids count up through it), so "the next line" means the
    next line of the shabad and not the next one found. Lines without a number keep their place, after the others."""
    def key(il):
        i, l = il
        v = str(l.get('id', ''))
        return (0, int(v), i) if v.isdigit() else (1, 0, i)
    return [l for _, l in sorted(enumerate(lines), key=key)]


def text_move(a, b, line_of, first_of_line, index_in_line):
    if line_of[b] == line_of[a]:
        if b == a + 1:
            return 0.0
        if b == a + 2:
            return T_SKIP_ONE
        if first_of_line[b]:
            return T_REPEAT_LINE
        if b == a:
            return T_SAME_WORD
        if b < a:
            return T_BACK_IN_LINE
    elif first_of_line[b]:
        ends_line = a + 1 >= len(line_of) or line_of[a + 1] != line_of[a]
        if not ends_line:
            return T_LINE_START  # singers finish a line before the next; leaving one halfway is rare
        if line_of[b] == line_of[a] + 1:
            return T_NEXT_LINE
        if line_of[b] == line_of[a] - 1:
            return T_PREV_LINE
        return T_LINE_START
    return T_MID_LINE


def alike(a, b):
    """How alike two Latin spellings sound, 0 to 1. A short word inside a long one ("haan" in "saphaldarasanu") shares
    its letters but not its sound, so the ratio is scaled down when one is less than half as long as the other."""
    import difflib
    if not a or not b:
        return 0.0
    r = difflib.SequenceMatcher(None, a, b).ratio()
    return r * min(1.0, math.sqrt(min(len(a), len(b)) / max(len(a), len(b)) / 0.5))


def text_decode(heard, ours, line_of, first_of_line, line_cost=None, after=None):
    """heard: Latin spellings of the words Whisper heard, in order; ours: Latin spellings of the Gurbani words.
    after: the Gurbani word the stretch before ended on (a stretch usually goes on from there), or None.
    Returns the Gurbani words sung, in order, [(word index, heard: bool)], how many were heard as sure matches, and the
    average score per heard word."""
    J, W = len(heard), len(ours)
    index_in_line = [0] * W
    for b in range(1, W):
        index_in_line[b] = index_in_line[b - 1] + 1 if line_of[b] == line_of[b - 1] else 0
    # A line the timings never found sung costs a little more to enter (line_cost < 0 for those).
    extra = [(T_OTHER_LINE if line_cost is not None and line_cost[line_of[b]] < 0 else 0.0) for b in range(W)]
    move = [[text_move(a, b, line_of, first_of_line, index_in_line) + (extra[b] if line_of[a] != line_of[b] else 0.0) for b in range(W)] for a in range(W)]
    start = [(0.0 if first_of_line[b] else T_MID_LINE) + extra[b] for b in range(W)]
    if after is not None and 0 <= after < W:
        # Going on from where the singing was is at least as likely as starting afresh.
        start = [max(start[b], move[after][b]) for b in range(W)]

    def score(x):
        return 3.0 * (x - MATCH_AT) if x >= LOW_ALIKE else None
    al = [[alike(ours[b], heard[j]) for b in range(W)] for j in range(J)]
    al2 = [[alike(ours[b], heard[j] + heard[j + 1]) for b in range(W)] for j in range(J - 1)]
    alj = [[alike(ours[b] + ours[b + 1], heard[j]) if b + 1 < W else 0.0 for b in range(W)] for j in range(J)]
    NEGV = -1e9
    best = [[NEGV] * (W + 1) for _ in range(J + 1)]   # best[j][w]: j heard words used, Gurbani word w last (W: none yet)
    back = [[None] * (W + 1) for _ in range(J + 1)]
    best[0][W] = 0.0
    for j in range(J + 1):
        # A Gurbani word not heard, only going on in a line: settled in word order, before using heard word j.
        for a in range(W):
            if best[j][a] > NEGV and a + 1 < W and line_of[a + 1] == line_of[a]:
                v = best[j][a] + NOT_HEARD
                if v > best[j][a + 1]:
                    best[j][a + 1] = v; back[j][a + 1] = (j, a, False, 0.0)
        if j == J:
            break
        for a in range(W + 1):
            if best[j][a] <= NEGV:
                continue
            v = best[j][a] + EXTRA_HEARD  # a heard word that is no Gurbani word here
            if v > best[j + 1][a]:
                best[j + 1][a] = v; back[j + 1][a] = (j, a, None, 0.0)
            for b in range(W):
                m = start[b] if a == W else move[a][b]
                sc = score(al[j][b])
                if sc is not None:
                    v = best[j][a] + m + sc
                    if v > best[j + 1][b]:
                        best[j + 1][b] = v; back[j + 1][b] = (j, a, True, al[j][b])
                if j + 1 < J:  # one Gurbani word heard as two (ਠਾਕ ਰੋ for ਠਾਕੁਰੋ)
                    sc = score(al2[j][b])
                    if sc is not None:
                        v = best[j][a] + m + sc + T_SPLIT
                        if v > best[j + 2][b]:
                            best[j + 2][b] = v; back[j + 2][b] = (j, a, True, al2[j][b])
                if b + 1 < W and line_of[b + 1] == line_of[b]:  # two Gurbani words heard as one (ਪਰਬਦਾਤ for ਪ੍ਰਭ ਦਾਤਿ)
                    sc = score(alj[j][b])
                    if sc is not None:
                        v = best[j][a] + m + sc + T_SPLIT
                        if v > best[j + 1][b + 1]:
                            best[j + 1][b + 1] = v; back[j + 1][b + 1] = (j, a, 'pair', alj[j][b])
    w = max(range(W + 1), key=lambda x: best[J][x])
    total = best[J][w]
    got, j = [], J

    def sure_q(q, h, o):
        # A sure match also sounds about as long: a short heard word inside a long one ("laa" in "alaahi") is not sure.
        return q if min(len(h), len(o)) >= SURE_LENGTH * max(len(h), len(o)) else min(q, GOOD_ALIKE - 0.01)
    while back[j][w] is not None:
        pj, pa, kind, q = back[j][w]
        if kind == 'pair':
            q = sure_q(q, heard[pj], ours[w - 1] + ours[w])
            got += [(w, True, q, pj), (w - 1, True, q, pj)]
        elif kind:
            q = sure_q(q, heard[pj] + (heard[pj + 1] if j - pj == 2 else ''), ours[w])
            got.append((w, kind, q, pj))
        elif kind is not None:
            got.append((w, kind, q, None))
        j, w = pj, pa
    natural = lambda x, y: text_move(x, y, line_of, first_of_line, index_in_line) >= T_PREV_LINE
    in_lines = {}
    for b in range(W):
        in_lines.setdefault(ours[b], set()).add(line_of[b])
    telling = [len(in_lines[ours[b]]) < 3 for b in range(W)]  # ਕੋਈ, ਤੂ, ਹਮ stand in many lines: they say which line little
    every = [e + (i,) for i, e in enumerate(reversed(got))]
    got = sure_runs(every, line_of, natural, after, telling)
    shown = {e[4] for e in got}
    sure = sum(1 for e in got if e[1] and e[2] >= GOOD_ALIKE)
    out = [(e[0], e[1]) for e in got]
    # For each word, the heard word it was surely matched to (to compare the two timings), or None.
    heard_at = [e[3] if e[1] and e[2] >= GOOD_ALIKE else None for e in got]
    # Every word decoded, shown or not, in order: all are timed together, so a word left out still takes its own time
    # and the next shown word does not stretch back over it.
    full = [(e[0], e[1], e[4] in shown) for e in every]
    return out, sure, ((total / max(1, J)) if out else -9.0), heard_at, full


def sure_runs(got, line_of, natural, after=None, telling=None):
    """Keeps only what is surely sung, so a garbled moment shows nothing rather than a wrong line. The decoded words fall
    into runs (words in a row of one line). A run is kept when two of its words are sure matches and one of them says
    which line it is (telling: not a word like ਕੋਈ found in many lines); or when one word is a sure match and the run
    goes on naturally (natural(a, b): the next word, the next line, the line again, the line before) from a kept run or
    from where the singing was (after); or when it is a whole line sung between kept runs it naturally follows or leads
    to (a refrain Whisper hears badly, between lines it hears well)."""
    runs, cur = [], []
    for e in got:
        if cur and not (e[0] == cur[-1][0] + 1 and line_of[e[0]] == line_of[cur[-1][0]]):
            runs.append(cur); cur = []
        cur.append(e)
    if cur:
        runs.append(cur)
    n_sure = [sum(1 for e in r if e[1] and e[2] >= GOOD_ALIKE) for r in runs]
    n_telling = [sum(1 for e in r if e[1] and e[2] >= GOOD_ALIKE and (telling is None or telling[e[0]])) for r in runs]
    whole = [(r[0][0] == 0 or line_of[r[0][0] - 1] != line_of[r[0][0]]) and
             (r[-1][0] + 1 >= len(line_of) or line_of[r[-1][0] + 1] != line_of[r[-1][0]]) for r in runs]
    kept = [t >= 2 or (t >= 1 and n >= 2) for t, n in zip(n_telling, n_sure)]
    changed = True
    while changed:
        changed = False
        for i, r in enumerate(runs):
            if kept[i]:
                continue
            prev_end = runs[i - 1][-1][0] if i > 0 and kept[i - 1] else (after if i == 0 else None)
            from_prev = prev_end is not None and natural(prev_end, r[0][0])
            to_next = i + 1 < len(runs) and kept[i + 1] and natural(r[-1][0], runs[i + 1][0][0])
            if (n_sure[i] >= 1 and from_prev) or (whole[i] and (from_prev or to_next)):
                kept[i] = changed = True
    return [e for i, r in enumerate(runs) if kept[i] for e in r]


def keep_piece(decoded, heard, p0, p1):
    """Whether a stretch was Gurbani sung, not noise: enough of what Whisper heard matched for sure, at a pace people sing."""
    seq, sure, per_word = decoded[:3]
    if not seq or not heard:
        return False
    if len(heard) / max(0.1, p1 - p0) > MAX_WORDS_PER_S:
        return False
    if per_word < 3.0 * (MIN_ALIKE - MATCH_AT) - 0.6:
        return False
    if sure >= 2 and sure >= 0.4 * len(heard):
        return True
    # One word sung on its own (a last word held and repeated): only if it is a strong match.
    return len(heard) == 1 and sure == 1 and per_word >= 0.0


def align_words(model, aligner, torch, clip, tokens):
    """Forced alignment of a known word sequence on a clip: [(start s, end s, score)] per word, or None."""
    lp = emissions(model, torch, clip)
    if len(lp) < sum(len(t) for t in tokens) * 2 + 2:
        return None
    spans = aligner(torch.from_numpy(lp), tokens)
    out = []
    for sp in spans:
        if not sp:
            return None
        sc = sum(math.exp(t.score) if t.score <= 0 else t.score for t in sp) / len(sp)
        out.append((sp[0].start / FPS, sp[-1].end / FPS, round(float(min(1.0, sc)), 2)))
    return out


def build_listen(y, timing, extra, model, tokenizer, aligner, torch, whisper):
    heading = lambda g: any(x in g for x in ('ੴ', 'ਮਹਲਾ', 'ਰਾਗੁ', 'ਘਰੁ'))
    lines = [dict(l, _cost=0.0) for l in timing.get('lines', []) if isinstance(l, dict) and l.get('gur')]
    lines += [dict(l, _cost=0.0 if str(l.get('why', '')).startswith(('search', 'first', 'rahao')) else OTHER_LINE) for l in extra if isinstance(l, dict) and l.get('gur')]
    lines = in_bani_order([l for l in lines if not heading(l['gur'])])
    words, line_of, first_of_line, index_in_line = [], [], [], []
    for li, l in enumerate(lines):
        for k, w in enumerate(sung_words(l['gur'])):
            words.append(w); line_of.append(li); first_of_line.append(k == 0); index_in_line.append(k)
    ours = [roman(w) for w in words]
    toks = tokenizer(ours)
    # Whisper listens to one stretch of voice at a time (the voice stopping for a second splits them; a long one is cut
    # at its quietest moment before 25 s), which keeps it to what is sung there.
    hop = SR // FPS
    n = len(y) // hop
    rms = np.sqrt(np.add.reduceat(y[:n * hop] ** 2, np.arange(0, n * hop, hop)) / hop + 1e-12)
    timed = [(float(o['start']), float(o['end'])) for o in timing.get('sequence', [])]
    inside = np.zeros(n, bool)
    for s0, e0 in timed:
        inside[int(s0 * FPS):int(e0 * FPS)] = True
    ref = float(np.median(rms[inside])) if inside.any() else float(np.median(rms))
    pieces = []
    for a0, b0 in stretches(y, ref):
        while b0 - a0 > MAX_PIECE_S:
            lo, hi = int((a0 + MAX_PIECE_S - 6) * FPS), int((a0 + MAX_PIECE_S) * FPS)
            cut = (lo + int(np.argmin(rms[lo:hi]))) / FPS
            pieces.append((a0, cut)); a0 = cut
        pieces.append((a0, b0))
    found, hidden, after, second = [], [], None, []
    for p0, p1 in pieces:
        a, b = max(0.0, p0 - 0.3), min(len(y) / SR, p1 + 0.3)
        clip = y[int(a * SR):int(b * SR)]
        segs, _ = whisper.transcribe(clip, language='pa', beam_size=5, vad_filter=False, condition_on_previous_text=False,
                                     word_timestamps=True)
        segs = list(segs)
        text = ' '.join(x.text.strip() for x in segs)
        # Each heard word with when Whisper heard it start: a second timing, made another way, to check the aligner by.
        hw = [(x.word.strip(), x.start) for sg in segs for x in (sg.words or [])]
        hw = [(w, t) for w, t in hw if any('\u0a00' <= c <= '\u0a7f' for c in w)]
        heard = [roman(w) for w, _ in hw]
        if not heard:
            continue
        decoded = text_decode(heard, ours, line_of, first_of_line, [l['_cost'] for l in lines], after)
        seq, sure, per_word, heard_at, full = decoded
        # Noise ("ਮੀਰੀ ਮੀਰੀ", a made-up rush of words) is left out: too little of it matched a Gurbani word for sure.
        if not keep_piece(decoded, heard, p0, p1):
            print(f'  heard {p0:7.2f}-{p1:7.2f}: {text}  ->  left out (sure {sure} of {len(heard)}, {per_word:.2f})', flush=True)
            continue
        got = align_words(model, aligner, torch, clip, [toks[w] for w, _, _ in full])
        print(f'  heard {p0:7.2f}-{p1:7.2f}: {text}  ->  ' + ' '.join(words[w] for w, _ in seq) + ('' if got else '  (not timed)'), flush=True)
        if not got:
            continue
        after = seq[-1][0]
        heard_of = iter(heard_at)
        for (w, was_heard, show), (s0, e0, sc) in zip(full, got):
            if not show:
                hidden.append((w, a + s0, a + e0, sc))
                continue
            j = next(heard_of)
            if j is not None:
                second.append((a + s0) - (a + hw[j][1]))
            found.append((w, a + s0, a + e0, sc if was_heard else min(sc, 0.3)))
    # A line the subtitle timings have sung at a moment where nothing at all is shown (Whisper heard it too garbled, as
    # "ਕੋਈ ਪਲਾਮਰਾਂ ਕੋਈ ਪੁਖਾਲੇ" for ਕੋਈ ਬੋਲੈ ਰਾਮ ਰਾਮ ਕੋਈ ਖੁਦਾਇ): that line's words are timed on that moment, so every
    # line sung shows.
    li_of = {str(l.get('id')): i for i, l in enumerate(lines)}
    for o in timing.get('sequence', []):
        li = li_of.get(str(o.get('line_id')))
        if li is None or 'start' not in o or 'end' not in o:
            continue
        s0, e0 = float(o['start']), float(o['end'])
        if any(a0 < e0 and b0 > s0 for _, a0, b0, _ in found):
            continue  # something shown was found there: the subtitle timings (rougher) do not overrule it
        ws = [w for w in range(len(words)) if line_of[w] == li]
        a, b = max(0.0, s0 - 0.3), min(len(y) / SR, e0 + 0.3)
        got = align_words(model, aligner, torch, y[int(a * SR):int(b * SR)], [toks[w] for w in ws])
        print(f'  timed {s0:7.2f}-{e0:7.2f}: nothing shown was found there, so the timed line is: ' + ' '.join(words[w] for w in ws)
              + ('' if got else '  (not timed)'), flush=True)
        if not got:
            continue
        hidden = [h for h in hidden if not (h[1] < b and h[2] > a)]
        found += [(w, a + x0, a + x1, sc) for w, (x0, x1, sc) in zip(ws, got)]
    found.sort(key=lambda f: f[1])
    if second:
        d = np.abs(np.array(second))
        print(f'SECOND words {len(d)} median {np.median(d):.2f} s, 90% within {np.percentile(d, 90):.2f} s, '
              f'95% within {np.percentile(d, 95):.2f} s (aligner start against where Whisper heard the same word start)', flush=True)
    return lines, words, line_of, index_in_line, found, hidden


def selftest():
    text_selftest()
    # Heard: "tu saagaro tu saagro ratanaa garo" (a repeat, a word heard as two), then the next line.
    ours = ['tuu', 'saagaro', 'ratanaagaro', 'saar', 'na']
    lo, fl = [0, 0, 0, 1, 1], [True, False, False, True, False]
    got, *_ = text_decode(['tu', 'saagaro', 'tu', 'saagro', 'ratanaa', 'garo', 'saar', 'na'], ours, lo, fl)
    assert [w for w, _ in got] == [0, 1, 0, 1, 2, 3, 4], got
    # Two Gurbani words heard as one ("prabhdaati"), and a half line sung on its own (from its third word).
    ours2 = ['kari', 'kirapaa', 'karahu', 'prabh', 'daati', 'ham', 'maile', 'tum', 'uujal']
    lo2, fl2 = [0, 0, 0, 0, 0, 1, 1, 1, 1], [True, False, False, False, False, True, False, False, False]
    got, *_ = text_decode(['kar', 'kiirapaa', 'karo', 'parabadaat'], ours2, lo2, fl2)
    assert [w for w, _ in got] == [0, 1, 2, 3, 4], got
    got, *_ = text_decode(['tum', 'ujal'], ours2, lo2, fl2)
    assert [w for w, _ in got] == [7, 8], got
    # Three words: "ab" "cd" (line 0) and "ef" (line 1); tokens 1..6. The fake singer sings ab cd, then ab again, then ef.
    toks = [[1, 2], [3, 4], [5, 6]]
    line_of, first = [0, 0, 1], [True, False, True]
    seq = [1, 1, 2, 2, 0, 3, 3, 4, 0, 0, 1, 2, 2, 0, 5, 5, 6, 6]
    lp = np.full((len(seq), 7), math.log(0.01))
    for t, k in enumerate(seq):
        lp[t, k] = math.log(0.94)
    path, labels, word_of = viterbi(lp, toks, line_of, first)
    got = [w for w, *_ in words_from_path(path, labels, word_of, lp, 0.0)]
    assert got == [0, 1, 0, 2], got
    # A held vowel between two words (token 7, not a letter of either word) goes to "no words", and each word ends at
    # its last letter.
    seq2 = [1, 1, 2, 2] + [7] * 40 + [3, 3, 4, 4]
    lp2 = np.full((len(seq2), 8), math.log(0.01))
    for t, k in enumerate(seq2):
        lp2[t, k] = math.log(0.9)
    path, labels, word_of = viterbi(lp2, toks, line_of, first, filler_tokens=[7])
    ws = words_from_path(path, labels, word_of, lp2, 0.0)
    assert [w for w, *_ in ws] == [0, 1] and ws[0][2] <= 4 / FPS + 1e-9 and ws[1][1] >= 44 / FPS - 1e-9, ws
    # A word whose time starts in a pause starts when the voice comes in; a word with no voice lights with the next.
    yv = np.zeros(SR * 10); yv[SR * 3:SR * 5] = 0.3 * np.sin(np.arange(2 * SR) / 3)
    vs = voice_starts([(0, 2.0, 4.0, 0.5), (1, 4.2, 4.8, 0.6), (2, 6.0, 7.0, 0.0)], yv)
    assert [x[1] for x in vs] == [3.0, 4.2, 7.0], vs
    # A phrase after a pause whose first word the aligner put 0.8 s late starts where the voice comes back.
    yp = np.zeros(SR * 10); yp[SR * 3:SR * 6] = 0.3 * np.sin(np.arange(3 * SR) / 3)
    ph = [{'words': [{'w': 'a', 'start': 3.8, 'end': 4.5, 'score': 0.5}, {'w': 'b', 'start': 4.6, 'end': 5.9, 'score': 0.5}], 'start': 3.8}]
    snap_to_voice(ph, [(0, 3.8, 4.5, 0.5), (1, 4.6, 5.9, 0.5)], yp)
    assert ph[0]['words'][0]['start'] == 3.0, ph
    ph2 = [{'words': [{'w': 'a', 'start': 3.8, 'end': 4.5, 'score': 0.5}, {'w': 'b', 'start': 4.6, 'end': 5.9, 'score': 0.5}], 'start': 3.8}]
    snap_to_voice(ph2, [(9, 3.0, 3.6, 0.5), (0, 3.8, 4.5, 0.5), (1, 4.6, 5.9, 0.5)], yp)  # a word not shown sung at 3.0
    assert ph2[0]['words'][0]['start'] == 3.8, ph2
    po = [{'words': [{'start': 1.0, 'end': 2.5}], 'end': 2.5}, {'words': [{'start': 2.2, 'end': 3.0}], 'end': 3.0}]
    no_overlap(po)
    assert po[0]['words'][0]['end'] == 2.2, po
    po = [{'words': [{'start': 1.0, 'end': 2.5}], 'end': 2.5}, {'words': [{'start': 0.9, 'end': 3.0}], 'end': 3.0}]
    no_overlap(po)
    assert po[1]['words'][0]['start'] == 1.0 and po[0]['words'][0]['end'] == 1.0, po
    print('selftest ok: sung ab cd ab ef ->', [int(x) for x in got], '; a held vowel is no word:', [(int(w), a, b) for w, a, b, _ in ws])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--vocals'); ap.add_argument('--timing'); ap.add_argument('--out'); ap.add_argument('--extra')
    ap.add_argument('--method', choices=['listen', 'sound'], default='listen')
    ap.add_argument('--selftest', action='store_true')
    a = ap.parse_args()
    if a.selftest:
        selftest(); return
    if not (a.vocals and a.timing and a.out):
        ap.error('--vocals, --timing and --out are needed')
    import librosa
    import torch
    import torchaudio
    with open(a.timing, encoding='utf-8-sig') as f:
        timing = json.load(f)
    extra = []
    if a.extra and os.path.exists(a.extra):
        with open(a.extra, encoding='utf-8-sig') as f:
            extra = json.load(f)
    bundle = torchaudio.pipelines.MMS_FA
    model = bundle.get_model(with_star=False); model.eval()
    y, _ = librosa.load(a.vocals, sr=SR, mono=True)
    d = bundle.get_dict()
    whisper = None
    if a.method == 'listen':
        from faster_whisper import WhisperModel
        whisper = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=os.cpu_count() or 4)
    r = build(y, timing, extra, model, bundle.get_tokenizer(), torch, [d[c] for c in 'aeiou' if c in d], bundle.get_aligner(), whisper)
    write_whole(a.out, r)
    print(f"phrases: {r['phrases_count']}, timed lines met {r['timed_lines_met']}, score {r['mean_score']}, deployable {r['deployable']}", flush=True)
    for p in r['phrases']:
        print(f"  {p['start']:7.2f}-{p['end']:7.2f}  line {p['line_id']} from {p['from']}: " + ' '.join(f"{x['w']}@{x['start']:.2f}({x['score']})" for x in p['words']), flush=True)


if __name__ == '__main__':
    main()
