// Practice log (feat_sing_log), on the karaoke card: your last sessions on this recording and how often you practised
// in the last seven days. Kept on this phone only; Clear removes it all.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, typo, useTheme, radius } from '@/ui';
import { forTrack, weekSummary } from './practiceLog';
import { clearPractice, usePracticeLog } from './practiceLogStore';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';
import { trEntry, trWeek } from '@/listen/words';

export default function KirtanLog({ trackId }: { trackId: string }) {
  const t = useTheme();
  const ct = useChrome();
  const locale = dateLocale(useChromeLang());
  const log = usePracticeLog();
  const [sure, setSure] = useState(false);
  if (!log.length) return null;
  const mine = forTrack(log, trackId);
  const week = weekSummary(log, Date.now());
  const weekLine = trWeek(ct, week);
  const noneLine = ct('No practice on this recording yet.');
  const keptLine = ct('Kept on this phone only.');
  const clearLine = ct(sure ? 'Yes, clear all' : 'Clear log');
  const keepLine = ct('Keep it');
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={[typo('label', ct('Your practice')), { color: t.onNavy, marginBottom: 6 }]}>{ct('Your practice')}</Text>
      <Text style={[typo('small', weekLine), { color: t.onNavySub }]}>{weekLine}</Text>
      {mine.length ? null : <Text style={[typo('small', noneLine), { color: t.onNavy, marginTop: 4 }]}>{noneLine}</Text>}
      {mine.map((e, i) => { const line = trEntry(ct, e, locale); return <Text key={`${e.at}-${i}`} style={[typo('small', line), { color: t.onNavy, marginTop: 4 }]}>{line}</Text>; })}
      <Text style={[typo('small', keptLine), { color: t.onNavySub, marginTop: 6 }]}>{keptLine}</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
        <Pressable onPress={() => { if (sure) { clearPractice(); setSure(false); } else setSure(true); }} accessibilityRole="button"
          accessibilityLabel={ct(sure ? 'Yes, clear the whole practice log' : 'Clear the practice log')}
          style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: t.onNavySub, alignItems: 'center', justifyContent: 'center' }, pressed && { opacity: 0.85 }]}>
          <Text style={[typo('label', clearLine), { color: t.onNavy }]}>{clearLine}</Text>
        </Pressable>
        {sure ? (
          <Pressable onPress={() => setSure(false)} accessibilityRole="button" accessibilityLabel={ct('Keep the practice log')}
            style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: t.onNavySub, alignItems: 'center', justifyContent: 'center' }, pressed && { opacity: 0.85 }]}>
            <Text style={[typo('label', keepLine), { color: t.onNavy }]}>{keepLine}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
