// The Gurbani text of the playing Library track, lit word by word: gold while a word is sung, maroon once sung,
// white before. Shown in the player card (Library screens and the Listen tab) when the track has word timings;
// without them, or for words marked not sung, nothing is lit and nothing is said. Keeps the sung line in view.
import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, View, type ScrollViewInstance } from 'react-native';
import { fonts, GURMUKHI_LINE, type, typo, useMotionOff, useTheme } from '@/ui';
import { trKaraokeCredit } from '@/listen/say';
import { scrollAnimated } from '@/a11y';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { useListen } from '@/listen/PlayerProvider';
import { useAngAids, useWordsState } from './hooks';
import { LineRows } from './ThreeLanguageRows';
import { LanguageChooser } from '@/reading/LanguageChooser';
import { useLetters } from '@/reading/letters';
import { buildRows, rowsCredit, rowsWanted, type MeaningPrefs, type RowPrefs } from './rowsLogic';
import { useMeaningChoice, useRowPrefs } from './kirtanPrefs';
import type { LineAids } from './kirtanText';
import { NOT_VERIFIED_NOTE } from './karaokeLabel';
import { TIER_NOTE, currentWord, estimateTime, focusLine, lineState, wordState, type SyncLine, type WordState } from './wordsync';
import { joinClosingMarks, spaceBefore } from '@/reader/closing';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

// Maroon lightened so it reads on the navy card (about 5:1); a dark maroon would vanish there.
const MAROON = '#D98A96';
const PANEL_HEIGHT = 240;
const TICK_MS = 100;
const USER_SCROLL_PAUSE_MS = 5000;

// The player reports the time every 500 ms; in between it is estimated from the clock so the highlight moves smoothly.
// Also used by the kirtan line view (KirtanLines.tsx).
export function usePlaybackTime(reported: number, playing: boolean, rate = 1) {
  const anchor = useRef({ pos: reported, at: Date.now() });
  const [, tick] = useState(0);
  if (anchor.current.pos !== reported) anchor.current = { pos: reported, at: Date.now() };
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => tick((n) => n + 1), TICK_MS);
    return () => clearInterval(id);
  }, [playing]);
  return estimateTime(anchor.current.pos, anchor.current.at, Date.now(), playing, rate);
}

// Lines wholly before or after the current time get a fixed colour and don't re-render as the time moves.
const Line = memo(function Line({ line, state, t, cur, colors, whole }: { line: SyncLine; state: 'past' | 'next' | 'active'; t: number; cur: number; colors: Record<WordState, string>; whole: boolean }) {
  const shown = line.words.map((w) => w.w);
  return (
    <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 20, lineHeight: GURMUKHI_LINE(20), color: state === 'past' ? colors.past : colors.next }}>
      {state === 'active'
        ? line.words.map((w, i) => (
          <Text key={i} style={{ color: whole ? colors.current : colors[wordState(w, t, i === cur)] }}>{i ? spaceBefore(shown, i) : ''}{w.w}</Text>
        ))
        : joinClosingMarks(shown.join(' '))}
    </Text>
  );
});

export const NOT_VERIFIED = 'Word timing for this recording is not verified, so no words are lit.';

// The extra rows under a Gurmukhi line; nothing until BaniDB's answer for its ang is in (a is undefined), so a line
// never says "not available" before it has been asked. How they light: litFor in src/library/rowsLogic.ts.
function ExtraRows({ line, a, rp, mp, first, active, word }: { line: SyncLine; a: LineAids | null | undefined; rp: RowPrefs; mp: MeaningPrefs; first: boolean; active: boolean; word: number | null }) {
  if (a === undefined) return null;
  const gur = line.words.map((w) => w.w).join(' ');
  const rows = buildRows(gur, a ?? undefined, rp, mp, first);
  if (rows.length < 2) return null;
  return <LineRows rows={rows} gur={gur} active={active} word={word} size={20} gurRow={false} />;
}

export default function SyncedText() {
  const ct = useChrome();
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const still = useMotionOff();
  const { on } = useContent();
  const { item, phase, currentTime, speed } = useListen();
  // Sehaj Paath recordings have their own switch (feat_sehaj).
  const id = (on('library') && item?.kind === 'library') || (on('sehaj') && item?.kind === 'sehaj') ? item.id : null;
  const { tm, none } = useWordsState(id);
  // Karaoke in three languages (feat_karaoke_scripts): rows under each Gurmukhi line, from BaniDB for the same line.
  const three = on('karaoke_scripts');
  const rp = useRowPrefs();
  const mp = useMeaningChoice().prefs;
  const first = on('meanings_punjabi'); // the meanings right under the Gurmukhi, Punjabi first
  const letters = useLetters();
  const now = usePlaybackTime(currentTime, phase === 'playing', speed);
  const scroll = useRef<ScrollViewInstance>(null);
  const ys = useRef<number[]>([]);
  const userAt = useRef(0);
  const focus = tm ? focusLine(tm, now) : 0;
  const angAids = useAngAids(tm, focus, three && rowsWanted(rp, mp));
  const colors = useMemo<Record<WordState, string>>(() => ({ current: t.accent, past: MAROON, next: t.onNavy }), [t.accent, t.onNavy]);

  useEffect(() => {
    const y = ys.current[focus];
    if (!tm || y == null || Date.now() - userAt.current < USER_SCROLL_PAUSE_MS) return;
    scroll.current?.scrollTo({ y: Math.max(0, y - 40), animated: scrollAnimated(still) });
  }, [tm, focus, still]);

  // A Sehaj Paath recording whose word timing did not pass the automatic checks: say so, light nothing.
  if (!tm) return (DEBUG && !hideDev) && none && item?.kind === 'sehaj' ? (
    <Text style={[typo('small', NOT_VERIFIED), { color: t.onNavySub, marginTop: 16 }]}>{NOT_VERIFIED}</Text>
  ) : null;
  const cur = currentWord(tm, now);

  return (
    <View style={{ marginTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)', paddingTop: 12 }}>
      <Text style={[typo('small', ct('Gurbani, lit as it is sung. Text: BaniDB.')), { color: t.onNavySub, marginBottom: 6 }]} numberOfLines={3}>
        {ct('Gurbani, lit as it is sung. Text: BaniDB.')} {(DEBUG && !hideDev) ? TIER_NOTE[tm.tier] : ''}
      </Text>
      {(DEBUG && !hideDev) && on('karaoke_library') && !tm.verified ? <Text style={[typo('small', NOT_VERIFIED_NOTE), { color: t.onNavySub, marginBottom: 6 }]}>{NOT_VERIFIED_NOTE}</Text> : null}
      {three ? <LanguageChooser navy style={{ marginBottom: 12 }} /> : null}
      {three && angAids.used.size ? (() => { const credit = trKaraokeCredit(ct, rowsCredit(angAids.used, rp, mp)); return <Text style={[typo('small', credit), { color: t.onNavySub, marginBottom: 6 }]}>{credit}</Text>; })() : null}
      <ScrollView
        ref={scroll}
        style={{ maxHeight: PANEL_HEIGHT }}
        nestedScrollEnabled
        onScrollBeginDrag={() => { userAt.current = Date.now(); }}
        accessibilityLabel={ct('Gurbani text: {text}', { text: tm.text })}
      >
        {tm.lines.map((l, i) => {
          const state = lineState(l, now, i === focus);
          const a = three ? angAids.get(l.ang, l.line) : null;
          // The Gurmukhi may be hidden while the same line stands in Roman or Hindi letters.
          const hide = three && !letters.gurmukhi && ((letters.roman && !!a?.roman) || (letters.devanagari && !!a?.devanagari));
          return (
            <View key={i} onLayout={(e) => { ys.current[i] = e.nativeEvent.layout.y; }} style={{ paddingVertical: 3 }}>
              {hide ? null : <Line line={l} state={state} t={state === 'active' ? now : 0} cur={cur && cur[0] === i ? cur[1] : -1} colors={colors} whole={tm.tier === 'line-level' && !!cur && cur[0] === i} />}
              {three ? <ExtraRows line={l} a={a} rp={rp} mp={mp} first={first} active={state === 'active'} word={cur && cur[0] === i ? cur[1] : null} /> : null}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
