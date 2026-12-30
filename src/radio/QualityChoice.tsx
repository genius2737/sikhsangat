// "Sound: Best sound", folded: a station at several sound qualities plays the best until the listener opens this and picks
// one that uses less internet. The choice is kept (./quality.ts).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, Pill, Row, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { useChrome } from '@/chrome/useChrome';
import { qualityWords } from './logic';
import { chooseQuality } from './quality';

// title: the station's name as it is kept (./quality.ts); name: the same in the app language.
export function QualityChoice({ title, name: shown, ids, value, onPick }: { title: string; name: string; ids: string[]; value: string; onPick: (id: string) => void }) {
  const t = useTheme();
  const ct = useChrome();
  const [open, setOpen] = useState(false);
  const name = (id: string) => ct(qualityWords(ids.indexOf(id), ids.length));
  const words = ct('Sound: {name}', { name: name(ids.includes(value) ? value : ids[0]) });
  return (
    <View>
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityLabel={`${shown}. ${words}`} accessibilityState={{ expanded: open }} aria-expanded={open}
        style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.7 : 1 })}>
        <Text style={[typo('small', words), { color: t.sub }]}>{words}</Text>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} color={t.sub} />
      </Pressable>
      {open ? (
        <Row gap={8} style={{ paddingBottom: 10 }}>
          {ids.map((id) => <Pill key={id} label={name(id)} active={id === value} accessibilityLabel={ct('{title}, sound quality {quality}', { title: shown, quality: name(id) })} onPress={() => { chooseQuality(title, id); onPick(id); }} />)}
        </Row>
      ) : null}
    </View>
  );
}
