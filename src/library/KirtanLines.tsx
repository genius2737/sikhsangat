// Kirtan and shabad tracks: the line being sung, in Gurmukhi from our own SGGS text (BaniDB), lit in time with the
// audio, and the next line smaller. Shown in the player card under the track only when the track has kirtan line
// timings (graded A or B by the kirtan batch); every other track plays as before. Show lines turns the text off, and
// the text size has its own control; both are remembered on this phone. The Gurbani is here for reading and singing
// along only: it follows the recording and is never animated or looped for show.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, SwitchRow, fonts, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useKirtanLines } from './hooks';
import { usePlaybackTime } from './SyncedText';
import { KIRTAN_SIZES, NEXT_SCALE, kirtanAt, lineText, stepSize } from './kirtansync';
import { setKirtanPrefs, useKirtanPrefs } from './kirtanPrefs';

const LINE_HEIGHT = 1.55;

export default function KirtanLines() {
  const t = useTheme();
  const { on } = useContent();
  const { item, phase, currentTime } = useListen();
  // The Kirtan library's Karaoke badge plays Library tracks too, so the lines load while only it is on (the server
  // serves /api/library/track/:id/lines for either switch).
  const id = (on('library') || on('kirtan_library')) && item?.kind === 'library' ? item.id : null;
  const tm = useKirtanLines(id);
  const prefs = useKirtanPrefs();
  const now = usePlaybackTime(currentTime, phase === 'playing');
  if (!tm) return null;

  const view = kirtanAt(tm, now);
  const cur = lineText(tm, view.current), next = lineText(tm, view.next);
  const size = prefs.size, nextSize = Math.round(size * NEXT_SCALE);
  const smallest = size === KIRTAN_SIZES[0], largest = size === KIRTAN_SIZES[KIRTAN_SIZES.length - 1];

  const sizeButton = (label: string, a11y: string, dir: 1 | -1, disabled: boolean) => (
    <Pressable
      onPress={() => setKirtanPrefs({ size: stepSize(size, dir) })}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, borderRadius: 999, borderWidth: 1, borderColor: t.onNavySub, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : 1 }, pressed && { opacity: 0.85 }]}
    >
      <Text style={[type.label, { color: t.onNavy }]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ marginTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)', paddingTop: 8 }}>
      <SwitchRow
        label="Show lines"
        detail="The Gurbani line being sung, and the next one. Text: BaniDB."
        value={prefs.show}
        onChange={(v) => setKirtanPrefs({ show: v })}
        labelStyle={{ color: t.onNavy }}
        detailColor={t.onNavySub}
      />
      {prefs.show ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Text style={[type.label, { color: t.onNavySub, flex: 1 }]}>Text size</Text>
            {sizeButton('A-', 'Smaller Gurbani text', -1, smallest)}
            {sizeButton('A+', 'Larger Gurbani text', 1, largest)}
          </View>
          <View
            accessible
            accessibilityLabel={cur ? `${view.lit ? 'Being sung' : 'Last sung'}: ${cur}${next ? `. Next: ${next}` : ''}` : next ? `Next line: ${next}` : 'Gurbani lines'}
            style={{ minHeight: Math.round(size * LINE_HEIGHT * 2 + nextSize * LINE_HEIGHT * 2) }}
          >
            {cur ? (
              <Text style={{ fontFamily: fonts.gurmukhi, fontSize: size, lineHeight: Math.round(size * LINE_HEIGHT), color: view.lit ? t.accent : t.onNavySub }}>
                {cur}
              </Text>
            ) : null}
            {next ? (
              <Text style={{ fontFamily: fonts.gurmukhi, fontSize: nextSize, lineHeight: Math.round(nextSize * LINE_HEIGHT), color: t.onNavySub, marginTop: 6 }}>
                {next}
              </Text>
            ) : null}
          </View>
        </>
      ) : null}
    </View>
  );
}
