import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { GText, SectionTitle, typo, useTheme } from '@/ui';
import { HomeRow, HomeRows } from '@/home/HomeRow';
import { NITNEM } from '@/data/nitnem';
import { nitnemNow } from '@/nitnem/now';
import { readToday, useReaderState } from '@/readerState';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { baniIn } from '@/nitnem/baniIn';

// Home (feat_home_nitnem_now, off by default): the banis of this time of day, one tap to read. The hour is looked
// at again each time Home comes back into view.
export default function NitnemNow() {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const pa = lang === 'pa';
  const { state: rs } = useReaderState();
  const [hour, setHour] = useState(() => new Date().getHours());
  useFocusEffect(useCallback(() => { setHour(new Date().getHours()); }, []));
  const when = nitnemNow(hour);
  const title = when === 'Morning' ? ct('Morning Nitnem') : when === 'Evening' ? ct('Evening Nitnem') : ct('Night Nitnem');
  return (
    <View style={{ marginTop: 24 }}>
      <SectionTitle title={title} action={ct('View all')} onAction={() => router.push('/nitnem')} />
      <HomeRows>
      {NITNEM.filter((b) => b.when === when).map((b) => {
        const done = readToday(rs, 'bani:' + b.id) ? ct('Read today') : '';
        const name = baniIn(lang, b.id, b.title);
        return (
          <HomeRow key={b.id} icon="book" accessibilityLabel={done ? `${name}, ${done}` : name}
            onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title } })}>
            {pa && b.gurmukhi ? null : <Text style={[typo('heading', name), { color: t.ink }]}>{name}</Text>}
            {pa ? <GText size={20}>{b.gurmukhi}</GText> : <GText size={16} muted>{b.gurmukhi}</GText>}
            {done ? <Text style={[typo('small', done), { color: t.sub }]}>{done}</Text> : null}
          </HomeRow>
        );
      })}
      </HomeRows>
    </View>
  );
}
