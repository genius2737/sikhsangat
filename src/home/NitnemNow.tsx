import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { GText, SectionTitle, type, useTheme } from '@/ui';
import { HomeRow } from '@/home/HomeRow';
import { NITNEM } from '@/data/nitnem';
import { nitnemNow } from '@/nitnem/now';
import { readToday, useReaderState } from '@/readerState';
import { useChrome, useChromeLang } from '@/chrome/useChrome';

// Home (feat_home_nitnem_now, off by default): the banis of this time of day, one tap to read. The hour is looked
// at again each time Home comes back into view.
export default function NitnemNow() {
  const t = useTheme();
  const ct = useChrome();
  const pa = useChromeLang() === 'pa';
  const { state: rs } = useReaderState();
  const [hour, setHour] = useState(() => new Date().getHours());
  useFocusEffect(useCallback(() => { setHour(new Date().getHours()); }, []));
  const when = nitnemNow(hour);
  const title = when === 'Morning' ? ct('Morning Nitnem') : when === 'Evening' ? ct('Evening Nitnem') : ct('Night Nitnem');
  return (
    <View style={{ marginTop: 24 }}>
      <SectionTitle title={title} action={ct('View all')} onAction={() => router.push('/nitnem')} />
      {NITNEM.filter((b) => b.when === when).map((b) => {
        const done = readToday(rs, 'bani:' + b.id) ? ct('Read today') : '';
        const name = pa && b.gurmukhi ? b.gurmukhi : b.title;
        return (
          <HomeRow key={b.id} icon="book" accessibilityLabel={done ? `${name}, ${done}` : name}
            onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title } })}>
            {pa && b.gurmukhi ? null : <Text style={[type.heading, { color: t.ink }]}>{b.title}</Text>}
            <GText size={16} muted>{b.gurmukhi}</GText>
            {done ? <Text style={[type.small, { color: t.sub }]}>{done}</Text> : null}
          </HomeRow>
        );
      })}
    </View>
  );
}
