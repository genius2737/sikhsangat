// The one-line row of an alert on its own page: a bell, its name, what is on now; a tap opens the switch and its choices.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { typo, useTheme } from '@/ui';

export function AlertRow({ title, now, lit, open: openFirst, testID, children }: { title: string; now: string; lit: boolean; open?: boolean; testID: string; children: React.ReactNode }) {
  const t = useTheme();
  const [open, setOpen] = useState(!!openFirst);
  return (
    <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.line, marginTop: 12, alignSelf: 'stretch' }}>
      <Pressable testID={testID} onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityLabel={`${title}: ${now}`} accessibilityState={{ expanded: open }} aria-expanded={open}
        style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, opacity: pressed ? 0.85 : 1 })}>
        <Icon name={lit ? 'notifications' : 'notifications-outline'} size={22} color={t.icon} />
        <View style={{ flex: 1 }}>
          <Text style={[typo('bodyStrong', title), { color: t.ink }]}>{title}</Text>
          <Text style={[typo('small', now), { color: lit ? t.ink : t.sub }]}>{now}</Text>
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={18} color={t.icon} />
      </Pressable>
      {open ? <View style={{ paddingBottom: 12, gap: 8 }}>{children}</View> : null}
    </View>
  );
}
