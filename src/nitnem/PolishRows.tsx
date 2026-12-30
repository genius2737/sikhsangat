// Nitnem list in the Duet layout (feat_design_polish, job 122): a navy hero with the day's count and one Start button,
// then one white card per bani with its number, Gurmukhi name, English name and progress. Names come from the data.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { Button, GText, MIN_TOUCH, ProgressBar, radius, raised, type, useTheme, typo } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useTextScale } from '@/display/lines';
import { LARGE_TEXT } from '@/display/logic';

// `next`: what Start opens. `part`: how far it was read today, 0 to 1.
// `done`: the part of this hour that is all read, while an earlier one is not (at night, the morning): nothing is "next" then.
export function NitnemHero({ title, count, total, next, part = 0, done, onStart }: { title: string; count: number; total: number; next?: string; part?: number; done?: string; onStart: () => void }) {
  const t = useTheme();
  const ct = useChrome();
  const all = count >= total;
  const line = all ? ct('All read today') : done ? ct('{part}: read for today', { part: done }) : !next ? '' : part > 0 ? ct('{name}, {n}% read', { name: next, n: Math.max(1, Math.round(part * 100)) }) : ct('Next: {name}', { name: next });
  return (
    <View style={{ backgroundColor: t.navy, borderRadius: radius.card, padding: 16, gap: 12, marginTop: 4 }}>
      <View>
        <Text accessibilityRole="header" style={[typo('title', title), { color: t.onNavy }]}>{title}</Text>
        <Text style={[typo('label', ct('Read today: {count} of {total}', { count, total })), { color: t.onNavySub, marginTop: 4 }]}>{ct('Read today: {count} of {total}', { count, total })}</Text>
        {line ? <Text style={[typo('bodyStrong', line), { color: t.onNavy, marginTop: 6 }]}>{line}</Text> : null}
      </View>
      <Button title={ct(all || done ? 'Read again' : count > 0 || part > 0 ? 'Continue' : 'Start')} tone="accent" icon="arrow-forward" onPress={onStart} />
    </View>
  );
}

// `title` is left out when the Gurmukhi name is the only one wanted (Punjabi). `when` (Morning, Evening, Night, already
// in the app language) is spoken after the name, as on the Nitnem tiles.
export function NitnemRow({ n, gurmukhi, title, when, status, done, progress, onPress }: { n: number; gurmukhi?: string; title?: string; when?: string; status: string; done?: boolean; progress: number; onPress: () => void }) {
  const t = useTheme();
  // At large text the number's circle grows with its number, and the word on the right goes under the name: beside it, a
  // 320 wide phone left 104 px for the name and broke it inside a word.
  const k = useTextScale();
  const under = k >= LARGE_TEXT;
  const badge = Math.max(36, Math.round(24 * k));
  const word = status ? <Text style={[typo('label', status), { color: t.ink }]}>{status}</Text> : null;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title ?? gurmukhi}${when ? ', ' + when : ''}${status ? ', ' + status : ''}`}
      style={({ pressed }) => [raised(t), { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: MIN_TOUCH + 12, paddingHorizontal: 12, paddingVertical: 6, marginTop: 8 }, pressed && { backgroundColor: t.sand }]}
    >
      <View style={{ width: badge, height: badge, borderRadius: radius.round, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={[type.label, { color: t.onAccent }]}>{n}</Text>
      </View>
      <View style={{ flex: 1 }}>
        {gurmukhi ? <GText size={20}>{gurmukhi}</GText> : null}
        {title ? <Text style={[typo('body', title), { color: t.sub }]}>{title}</Text> : null}
        {progress > 0 ? <View style={{ marginTop: 4 }}><ProgressBar value={progress} /></View> : null}
        {under ? word : null}
      </View>
      {/* Nothing is written on a bani not read yet: the arrow says it opens, and "Read" looked like "already read" (M5). */}
      {done ? <Icon name="checkmark-circle" size={18} color={t.icon} /> : null}
      {under ? null : word}
      <Icon name="chevron-forward" size={18} color={t.sub} />
    </Pressable>
  );
}
