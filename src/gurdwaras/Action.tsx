// The small button of the Gurdwara pages. On its own, so Historical Gurdwaras does not bring the finder's rules with it (see params.ts).
import React from 'react';
import { Pressable, Text } from 'react-native';
import { IconName, MIN_TOUCH, radius, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';

// `main`: the one filled button of a card. `open`: a button that shows or hides more of the card.
export function Action({ icon, label, onPress, a11y, main, open }: { icon: IconName; label: string; onPress: () => void; a11y: string; main?: boolean; open?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={open === undefined ? undefined : { expanded: open }}
      aria-expanded={open}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.control, borderWidth: 1, borderColor: main ? t.primary : t.line, backgroundColor: main ? t.primary : 'transparent', flexDirection: 'row', alignItems: 'center', gap: 6 }, pressed && { opacity: 0.7 }]}
    >
      <Icon name={icon} size={18} color={main ? t.onPrimary : t.icon} />
      <Text style={[typo('label', label), { color: main ? t.onPrimary : t.ink }]}>{label}</Text>
    </Pressable>
  );
}
