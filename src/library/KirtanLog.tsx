// Practice log (feat_sing_log), on the karaoke card: your last sessions on this recording and how often you practised
// in the last seven days. Kept on this phone only; Clear removes it all.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, type, useTheme, radius } from '@/ui';
import { entryText, forTrack, weekSummary } from './practiceLog';
import { clearPractice, usePracticeLog } from './practiceLogStore';

export default function KirtanLog({ trackId }: { trackId: string }) {
  const t = useTheme();
  const log = usePracticeLog();
  const [sure, setSure] = useState(false);
  if (!log.length) return null;
  const mine = forTrack(log, trackId);
  const week = weekSummary(log, Date.now());
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={[type.label, { color: t.onNavy, marginBottom: 6 }]}>Your practice</Text>
      <Text style={[type.small, { color: t.onNavySub }]}>
        Last 7 days, all recordings: {week.sessions} session{week.sessions === 1 ? '' : 's'} on {week.days} day{week.days === 1 ? '' : 's'}.
      </Text>
      {mine.length ? null : <Text style={[type.small, { color: t.onNavy, marginTop: 4 }]}>No practice on this recording yet.</Text>}
      {mine.map((e, i) => <Text key={`${e.at}-${i}`} style={[type.small, { color: t.onNavy, marginTop: 4 }]}>{entryText(e)}</Text>)}
      <Text style={[type.small, { color: t.onNavySub, marginTop: 6 }]}>Kept on this phone only.</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
        <Pressable onPress={() => { if (sure) { clearPractice(); setSure(false); } else setSure(true); }} accessibilityRole="button"
          accessibilityLabel={sure ? 'Yes, clear the whole practice log' : 'Clear the practice log'}
          style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: t.onNavySub, alignItems: 'center', justifyContent: 'center' }, pressed && { opacity: 0.85 }]}>
          <Text style={[type.label, { color: t.onNavy }]}>{sure ? 'Yes, clear all' : 'Clear log'}</Text>
        </Pressable>
        {sure ? (
          <Pressable onPress={() => setSure(false)} accessibilityRole="button" accessibilityLabel="Keep the practice log"
            style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: t.onNavySub, alignItems: 'center', justifyContent: 'center' }, pressed && { opacity: 0.85 }]}>
            <Text style={[type.label, { color: t.onNavy }]}>Keep it</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
