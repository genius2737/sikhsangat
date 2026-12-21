// Practise a part of a kirtan recording that has line timings: repeat the line being sung, or choose a span of sung
// lines (tap the first, then the last). The part plays round until Stop repeating; it follows this recording's own
// sung order and repeats (src/library/kirtansync.ts partOf / partBounds / partSeek). Only seeks inside the recording
// that is playing; it never changes the track.
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { GURMUKHI_LINE, MIN_TOUCH, fonts, type, useTheme, radius } from '@/ui';
import { useListen } from '@/listen/PlayerProvider';
import { JUMP_LEAD, clock, lineText, partBounds, partOf, partSeek, runIndex, runLabel, shabadJump, shabadRuns, type KirtanTimings, type Part } from './kirtansync';
import { joinClosingMarks } from '@/reader/closing';

// recording: a take is being recorded (KirtanSing). Part practice and Shabad jumps seek the track, which would put the
// take out of step with hear-back and score lines that never played, so they are off while recording, and starting a
// take ends a part (review finding 7, 2026-11-29).
export default function KirtanPractice({ tm, current, now, recording = false }: { tm: KirtanTimings; current: number; now: number; recording?: boolean }) {
  const t = useTheme();
  const { seekTo, item, duration } = useListen();
  const [part, setPart] = useState<Part | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [first, setFirst] = useState<number | null>(null);
  const lastSeek = useRef(0);
  // A new track drops the part.
  useEffect(() => { setPart(null); setChoosing(false); setFirst(null); }, [tm.id, item?.key]);
  useEffect(() => { if (recording) { setPart(null); setChoosing(false); setFirst(null); } }, [recording]);
  // A part that runs to the end of the recording turns round just before it, so the track never ends (and the player
  // never moves on to another Shabad) while a part is being practised.
  const raw = part ? partBounds(tm, part) : null;
  // 1.5 s: in the background the clock moves only with the player's 500 ms updates and a seek can be skipped by the
  // 600 ms throttle, so a thinner margin could let the track end and play on (review finding, 2026-11-28).
  const bounds = raw && duration > 2 ? { start: raw.start, end: Math.max(raw.start + 0.5, Math.min(raw.end, duration - 1.5)) } : raw;
  useEffect(() => {
    if (!bounds) return;
    const to = partSeek(now, bounds);
    // One seek at a time: the clock keeps running a moment after a seek before the player reports the new time.
    if (to != null && Date.now() - lastSeek.current > 600) { lastSeek.current = Date.now(); seekTo(to); }
  }, [now, bounds?.start, bounds?.end]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = (p: Part | null) => {
    setPart(p); setChoosing(false); setFirst(null);
    if (p) { lastSeek.current = Date.now(); seekTo(partBounds(tm, p).start); }
  };
  const btn = (label: string, a11y: string, onPress: () => void, disabled = false) => (
    <Pressable key={label} onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ disabled }}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: t.onNavySub, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : 1 }, pressed && { opacity: 0.85 }]}>
      <Text style={[type.label, { color: t.onNavy }]}>{label}</Text>
    </Pressable>
  );

  // A recording that sings several Shabads: go to the next or previous one (a jump ends a part being practised).
  const runs = shabadRuns(tm);
  const runAt = runIndex(runs, now);
  const lab = runLabel(runs, runAt);
  const jump = (dir: 1 | -1) => {
    if (recording) return; // a jump would break a take's timing (KirtanSing): not offered while recording
    const to = shabadJump(runs, now, dir);
    if (to == null) return;
    setPart(null); setChoosing(false); setFirst(null);
    lastSeek.current = Date.now();
    seekTo(Math.max(0, to - JUMP_LEAD));
  };
  const where = runAt < 0 ? '' : `; now part ${runAt + 1} of ${runs.length}${lab.times > 1 ? ` (this Shabad, time ${lab.nth} of ${lab.times})` : ''}`;

  return (
    <View style={{ marginTop: 14 }}>
      {runs.length ? (
        <View style={{ marginBottom: 12, gap: 8 }}>
          <Text style={[type.small, { color: t.onNavySub }]} accessibilityLiveRegion="polite">
            This recording sings {lab.shabads} Shabads{runs.length > lab.shabads ? `, in ${runs.length} parts` : ' in turn'}{where}.{recording ? ' Shabad jumps are off while recording.' : ''}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {btn('Previous Shabad', 'Go to the previous Shabad in this recording', () => jump(-1), recording || shabadJump(runs, now, -1) == null)}
            {btn('Next Shabad', 'Go to the next Shabad in this recording', () => jump(1), recording || shabadJump(runs, now, 1) == null)}
          </View>
        </View>
      ) : null}
      <Text style={[type.label, { color: t.onNavy, marginBottom: 8 }]}>Practise a part</Text>
      {part && bounds ? (
        <View style={{ gap: 8 }}>
          <Text style={[type.small, { color: t.onNavySub }]} accessibilityLiveRegion="polite">
            Repeating {part.from === part.to ? `line ${part.from + 1}` : `lines ${part.from + 1} to ${part.to + 1}`} of {tm.sequence.length} sung ({clock(bounds.start)} to {clock(bounds.end)}).
          </Text>
          {btn('Stop repeating', 'Stop repeating this part and play on', () => start(null))}
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {btn('Repeat this line', 'Repeat the line being sung until you stop it', () => start(partOf(tm, current, current)), current < 0 || recording)}
          {btn(choosing ? 'Cancel' : 'Choose a part', choosing ? 'Cancel choosing a part' : 'Choose the first and last sung line of a part to repeat', () => { setChoosing(!choosing); setFirst(null); }, recording)}
          {recording ? <Text style={[type.small, { color: t.onNavySub }]}>Part practice is off while recording.</Text> : null}
        </View>
      )}
      {choosing ? (
        <View style={{ marginTop: 8 }}>
          <Text style={[type.small, { color: t.onNavySub, marginBottom: 6 }]}>{first == null ? 'Tap the first line of the part.' : 'Now tap the last line of the part.'}</Text>
          {tm.sequence.map((o, i) => {
            const sel = first === i;
            return (
              <Pressable key={`${o.start}`} onPress={() => (first == null ? setFirst(i) : start(partOf(tm, first, i)))} accessibilityRole="button"
                accessibilityLabel={`Line ${i + 1} at ${clock(o.start)}: ${lineText(tm, i)}${sel ? '. Chosen as the first line' : ''}`}
                style={({ pressed }) => [{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)', backgroundColor: sel ? 'rgba(242,177,52,0.18)' : 'transparent' }, pressed && { opacity: 0.8 }]}>
                <Text style={[type.small, { color: t.onNavySub, width: 72 }]}>{i + 1}. {clock(o.start)}</Text>
                <Text style={{ flex: 1, fontFamily: fonts.gurmukhi, fontSize: 16, lineHeight: GURMUKHI_LINE(16), color: t.onNavy }} numberOfLines={2}>{joinClosingMarks(lineText(tm, i))}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
