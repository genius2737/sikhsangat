import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { ListGroup, ListItem, SectionTitle } from '@/ui';
import { Fold } from '@/reader/Fold';
import { NITNEM } from '@/data/nitnem';
import { nitnemNow } from '@/nitnem/now';
import { readToday, useReaderState } from '@/readerState';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { baniIn } from '@/nitnem/baniIn';

// Home (feat_home_nitnem_now, off by default): the banis of this time of day, one tap to read. The hour is looked
// at again each time Home comes back into view. `folded`: the routine card above it already starts these banis, so the list
// waits behind one row for someone who wants a single bani. `except`: the bani the button on Home's picture already opens.
export default function NitnemNow({ folded = false, except }: { folded?: boolean; except?: number }) {
  const ct = useChrome();
  const lang = useChromeLang();
  const pa = lang === 'pa';
  const { state: rs } = useReaderState();
  const [hour, setHour] = useState(() => new Date().getHours());
  useFocusEffect(useCallback(() => { setHour(new Date().getHours()); }, []));
  const when = nitnemNow(hour);
  const title = when === 'Morning' ? ct('Morning Nitnem') : when === 'Evening' ? ct('Evening Nitnem') : ct('Night Nitnem');
  const banis = NITNEM.filter((b) => b.when === when && b.id !== except);
  if (!banis.length) return null;
  const rows = (
    <ListGroup>
      {banis.map((b) => {
        const done = readToday(rs, 'bani:' + b.id) ? ct('Read today') : '';
        const name = baniIn(lang, b.id, b.title);
        const detail = [pa ? '' : b.gurmukhi, done].filter(Boolean).join(' · ');
        return (
          <ListItem key={b.id} label={name} detail={detail || undefined} a11y={done ? `${name}, ${done}` : name}
            onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title } })} />
        );
      })}
    </ListGroup>
  );
  if (folded) return <View style={{ marginTop: 16 }}><Fold label={ct('Read one bani')}>{rows}</Fold></View>;
  return (
    <View style={{ marginTop: 24 }}>
      <SectionTitle title={title} />
      {rows}
    </View>
  );
}
