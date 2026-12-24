// Kirtan and shabad tracks: the line being sung, in Gurmukhi from our own SGGS text (BaniDB), lit in time with the
// audio, and the next line smaller. Shown in the player card under the track only when the track has kirtan line
// timings (graded A or B by the kirtan batch); every other track plays as before. Show lines turns the text off, and
// the text size has its own control; both are remembered on this phone. The Gurbani is here for reading and singing
// along only: it follows the recording and is never animated or looped for show.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { GURMUKHI_LINE, GURMUKHI_LINE_RATIO, MIN_TOUCH, SwitchRow, fonts, type, typo, useTheme, radius } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { trKaraokeCredit } from '@/listen/words';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useKirtanLines } from './hooks';
import { NOT_VERIFIED_LABEL } from './karaokeLabel';
import { usePlaybackTime } from './SyncedText';
import { KIRTAN_SIZES, NEXT_SCALE, kirtanAt, kirtanWord, lineText, stepSize } from './kirtansync';
import { TIER_NOTE } from './wordsync';
import { setKirtanPrefs, setRowPrefs, setTextPrefs, useKirtanPrefs, useMeaningPrefs, useRowPrefs, useTextPrefs } from './kirtanPrefs';
import { LineRows, RowToggles } from './ThreeLanguageRows';
import { buildRows, rowsCredit, rowsWanted } from './rowsLogic';
import { useKirtanAids } from './hooks';
import KirtanPractice from './KirtanPractice';
import KirtanSing from './KirtanSing';
import KirtanTune from './KirtanTune';
import KirtanTurns from './KirtanTurns';
import KirtanSpeed from './KirtanSpeed';
import KirtanLog from './KirtanLog';
import KirtanBacking from './KirtanBacking';
import {
  MEANINGS, MEANING_TEXT, SCRIPTS, SCRIPT_TEXT, aidsCredit, rowsFor, toggleMeaning, toggleScript, type Meaning, type Script,
} from './kirtanText';
import { joinClosingMarks, spaceBefore } from '@/reader/closing';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { lazyPiece } from '@/page/LazyPage';
import { harmonium } from '@/page/areas';

// The keys to play along are Learn Harmonium's own, so on the website they come with that part's file.
const KirtanHarmonium = lazyPiece(() => harmonium((m) => m.KirtanHarmonium), true);

// Line heights by script (docs/DESIGN-RULES.md): Gurmukhi and Devanagari at least 1.9, so the vowel signs above and
// below the letters (aunkar, dulainkar, sihari, bihari, tippi) are never cut; Latin rows at least 1.6.
const LATIN_LINE = 1.6;
const lineFor = (fontFamily: string, fs: number) => (fontFamily === fonts.medium ? Math.round(fs * LATIN_LINE) : GURMUKHI_LINE(fs));
// Most kirtan timings are per line only, found by an automatic audio check. Words light only where the word checks passed.
export const TIMING_NOTE = 'Timing is line by line, not word by word, from an automatic audio check (not listened through).';

export default function KirtanLines() {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  const { item, phase, currentTime, speed } = useListen();
  // The Kirtan library's Karaoke badge plays Library tracks too, so the lines load while only it is on (the server
  // serves /api/library/track/:id/lines for either switch).
  const id = (on('library') || on('kirtan_library')) && item?.kind === 'library' ? item.id : null;
  const tm = useKirtanLines(id);
  const prefs = useKirtanPrefs();
  const tp = useTextPrefs();
  // Karaoke in three languages (feat_karaoke_scripts): one switch per extra row, Gurmukhi plus English meaning by default.
  const three = on('karaoke_scripts');
  const rp = useRowPrefs();
  const mp = useMeaningPrefs(on('meanings_punjabi')); // Punjabi, Hindi, English first (feat_meanings_punjabi)
  const needAids = three ? rowsWanted(rp, mp) : tp.meanings.length > 0 || tp.scripts.some((x) => x !== 'gurmukhi');
  const aids = useKirtanAids(tm, prefs.show && needAids);
  const now = usePlaybackTime(currentTime, phase === 'playing', speed);
  const focused = useIsFocused();
  const [recording, setRecording] = useState(false);
  // A take being recorded or heard back: the sing-along controls that move, pause or slow the track wait for it.
  const [hearing, setHearing] = useState(false);
  const busy = recording || hearing;
  if (!tm) return null;

  const view = kirtanAt(tm, now);
  const cur = lineText(tm, view.current), next = lineText(tm, view.next);
  const words = view.current >= 0 ? tm.sequence[view.current].words : undefined;
  const word = kirtanWord(tm, view.current, now);
  const curId = view.current >= 0 ? tm.sequence[view.current].lineId : -1;
  const nextId = view.next >= 0 ? tm.sequence[view.next].lineId : -1;
  const curRows = cur ? rowsFor(cur, aids.aids.get(curId), tp.scripts, tp.meanings) : null;
  const nextRows = next ? rowsFor(next, aids.aids.get(nextId), tp.scripts, []) : null;
  // The next line in the first chosen script that has text (Gurmukhi is always there).
  const nextLine = nextRows ? (nextRows.rows[0] ?? { kind: 'script', key: 'gurmukhi', text: next }) : null;
  const credit = trKaraokeCredit(ct, three ? rowsCredit(aids.used, rp, mp) : aidsCredit(aids.used, tp));
  // While BaniDB's answer is still coming, only the rows that exist are drawn, so nothing says "not available" too early.
  const rows3 = three && cur ? buildRows(cur, aids.aids.get(curId), rp, mp).filter((r) => !r.missing || aids.state === 'ready') : null;
  const fontOf = (key: string) => (key === 'gurmukhi' || key === 'pa' ? fonts.gurmukhi : key === 'devanagari' || key === 'hi' ? fonts.devanagari : fonts.medium);
  const size = prefs.size, nextSize = Math.round(size * NEXT_SCALE);
  const smallest = size === KIRTAN_SIZES[0], largest = size === KIRTAN_SIZES[KIRTAN_SIZES.length - 1];

  const sizeButton = (label: string, a11y: string, dir: 1 | -1, disabled: boolean) => (
    <Pressable
      onPress={() => setKirtanPrefs({ size: stepSize(size, dir) })}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, borderRadius: radius.round, borderWidth: 1, borderColor: t.onNavySub, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : 1 }, pressed && { opacity: 0.85 }]}
    >
      <Text style={[type.label, { color: t.onNavy }]}>{label}</Text>
    </Pressable>
  );

  const note = (text: string) => <Text style={[typo('small', text), { color: t.onNavySub, marginTop: 6 }]}>{text}</Text>;

  const chip = (label: string, a11y: string, active: boolean, onPress: () => void, fontFamily: string, locked = false) => (
    <Pressable key={label} onPress={onPress} accessibilityRole="checkbox" accessibilityLabel={a11y}
      accessibilityState={{ checked: active, disabled: locked }} aria-checked={active}
      accessibilityHint={locked ? ct('At least one reading script stays on') : undefined}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: active ? t.accent : t.onNavySub, backgroundColor: active ? t.accent : 'transparent' }, pressed && { opacity: 0.85 }]}>
      <Text style={{ fontFamily, fontSize: 15, lineHeight: lineFor(fontFamily, 15), color: active ? t.onAccent : t.onNavy }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ marginTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)', paddingTop: 8 }}>
      <SwitchRow
        label={ct('Show lines')}
        detail={`${ct('The Gurbani line being sung, and the next one. Text: BaniDB.')}${(DEBUG && !hideDev) ? ` ${tm.tier === 'verified-word' ? '' : `${TIMING_NOTE} `}${TIER_NOTE[tm.tier]}${on('karaoke_library') ? ` ${NOT_VERIFIED_LABEL}.` : ''}` : ''}`}
        value={prefs.show}
        onChange={(v) => setKirtanPrefs({ show: v })}
        labelStyle={{ color: t.onNavy }}
        detailColor={t.onNavySub}
      />
      {prefs.show ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Text style={[typo('label', ct('Text size')), { color: t.onNavySub, flex: 1 }]}>{ct('Text size')}</Text>
            {sizeButton('A-', ct('Smaller Gurbani text'), -1, smallest)}
            {sizeButton('A+', ct('Larger Gurbani text'), 1, largest)}
          </View>
          {three ? (
            <>
              <Text style={[typo('small', ct('Rows under each Gurmukhi line (each on or off)')), { color: t.onNavySub, marginBottom: 6 }]}>{ct('Rows under each Gurmukhi line (each on or off)')}</Text>
              <RowToggles prefs={rp} onChange={setRowPrefs} meanings={mp} />
            </>
          ) : (
            <>
          <Text style={[typo('small', ct('Read in (one or more)')), { color: t.onNavySub, marginBottom: 6 }]}>{ct('Read in (one or more)')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            {SCRIPTS.map((sc) => chip(SCRIPT_TEXT[sc].label, ct(SCRIPT_TEXT[sc].a11y), tp.scripts.includes(sc), () => setTextPrefs(toggleScript(tp, sc)), fontOf(sc), tp.scripts.length === 1 && tp.scripts[0] === sc))}
          </View>
          <Text style={[typo('small', ct('Meaning (none, one, two or all three)')), { color: t.onNavySub, marginBottom: 6 }]}>{ct('Meaning (none, one, two or all three)')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {chip(ct('None'), ct('No meanings'), tp.meanings.length === 0, () => setTextPrefs({ ...tp, meanings: [] }), fonts.medium)}
            {MEANINGS.map((m) => chip(MEANING_TEXT[m].label, ct(MEANING_TEXT[m].a11y),tp.meanings.includes(m), () => setTextPrefs(toggleMeaning(tp, m)), fontOf(m)))}
          </View>
            </>
          )}
          <View
            accessible
            accessibilityLabel={cur ? `${ct(view.lit ? 'Being sung: {rows}' : 'Last sung: {rows}', { rows: (rows3 ?? curRows?.rows ?? []).filter((r) => !('missing' in r && r.missing)).map((r) => r.text).join('. ') })}${next ? `. ${ct('Next: {line}', { line: next })}` : ''}` : next ? ct('Next line: {line}', { line: next }) : ct('Gurbani lines')}
            style={{ minHeight: Math.round(size * GURMUKHI_LINE_RATIO * 2 + nextSize * GURMUKHI_LINE_RATIO * 2) }}
          >
            {rows3 ? <LineRows rows={rows3} gur={cur} active={view.lit} word={null} size={size} /> : null}
            {!three && curRows ? curRows.rows.map((r, i) => {
              // The first script row is the large lit line; other scripts a little smaller; meanings smaller again.
              const fs = r.kind === 'meaning' ? Math.max(15, Math.round(size * 0.55)) : i === 0 ? size : Math.round(size * 0.72);
              const color = r.kind === 'meaning' ? t.onNavy : view.lit ? t.accent : t.onNavySub;
              return (
                <Text key={`${r.kind}:${r.key}`} style={{ fontFamily: fontOf(r.key), fontSize: fs, lineHeight: lineFor(fontOf(r.key), fs), color, marginTop: i === 0 ? 0 : 4 }}>
                  {r.kind === 'script' && r.key === 'gurmukhi' && words && view.lit
                    ? words.map((w, j) => <Text key={j} style={{ color: j === word ? t.accent : t.onNavy }}>{j ? spaceBefore(words.map((x) => x.w), j) : ''}{w.w}</Text>)
                    : joinClosingMarks(r.text)}
                </Text>
              );
            }) : null}
            {nextLine ? (
              <Text style={{ fontFamily: fontOf(nextLine.key), fontSize: nextSize, lineHeight: lineFor(fontOf(nextLine.key), nextSize), color: t.onNavySub, marginTop: 10 }}>
                {joinClosingMarks(nextLine.text)}
              </Text>
            ) : null}
          </View>
          {needAids && aids.state === 'loading' ? note(ct('Loading the transliteration and meanings…')) : null}
          {needAids && aids.state === 'offline' ? note(ct('The transliteration and meanings need the internet the first time. The Gurmukhi is shown.')) : null}
          {needAids && !three && aids.state === 'ready' && curRows && curRows.missing.length
            ? note(ct('Not available for this line: {list}.', { list: curRows.missing.map((k) => ct(k in SCRIPT_TEXT ? SCRIPT_TEXT[k as Script].a11y : MEANING_TEXT[k as Meaning].a11y)).join(', ') }))
            : null}
          {needAids && credit ? note(credit) : null}
          {/* Practice and record only on the screen in front: a player card left mounted under another screen (the
              album header under the karaoke screen, the Listen tab) must not loop a part or hold the microphone
              out of sight (review finding, 2026-11-29). Leaving the screen ends a take. */}
          {focused ? (
            <>
              {on('sing_backing') ? <KirtanBacking trackId={tm.id} recording={busy} /> : null}
              {on('sing_guide') ? <KirtanTune tm={tm} current={view.current} now={now} recording={busy} log={on('sing_log')} /> : null}
              <KirtanPractice tm={tm} current={view.current} now={now} recording={recording} />
              {on('sing_turns') ? <KirtanTurns tm={tm} current={view.current} now={now} recording={busy} log={on('sing_log')} /> : null}
              {on('sing_slow') ? <KirtanSpeed recording={busy} /> : null}
              {on('sing_log') ? <KirtanLog trackId={tm.id} /> : null}
              <KirtanSing tm={tm} current={view.current} now={now} onRecording={setRecording} onHearing={setHearing} />
              {on('harmonium') ? <KirtanHarmonium trackId={tm.id} /> : null}
            </>
          ) : null}
        </>
      ) : null}
    </View>
  );
}
