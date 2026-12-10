import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { IconName, MIN_TOUCH, radius, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { Place, formatKm } from './logic';
import { openMap, sharePlace } from './hooks';
import { openLink } from '@/links/open';

function Action({ icon, label, onPress, a11y }: { icon: IconName; label: string; onPress: () => void; a11y: string }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 16, borderRadius: radius.control, borderWidth: 1, borderColor: t.line, flexDirection: 'row', alignItems: 'center', gap: 6 }, pressed && { opacity: 0.7 }]}
    >
      <Icon name={icon} size={18} color={t.icon} />
      <Text style={[type.label, { color: t.ink }]}>{label}</Text>
    </Pressable>
  );
}

export function PlaceCard({ p }: { p: Place }) {
  const t = useTheme();
  return (
    <View style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={[typo('heading', p.name), { color: t.ink }]}>{p.name}</Text>
          {p.altName ? <Text style={[typo('small', p.altName), { color: t.sub }]}>{p.altName}</Text> : null}
        </View>
        <Text style={[type.bodyStrong, { color: t.ink }]} accessibilityLabel={`${formatKm(p.km)} away`}>{formatKm(p.km)}</Text>
      </View>
      {p.address ? <Text style={[type.small, { color: t.sub, marginTop: 4 }]}>{p.address}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        <Action icon="map-outline" label="Map" a11y={`${p.name} on the map, inside the app`} onPress={() => openMap(p)} />
        <Action icon="share-outline" label="Share" a11y={`Share ${p.name}`} onPress={() => sharePlace(p)} />
      </View>
    </View>
  );
}

export function OsmCredit() {
  const t = useTheme();
  return (
    <Pressable
      onPress={() => openLink('https://www.openstreetmap.org/copyright', { source: 'OpenStreetMap' })}
      accessibilityRole="link"
      style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}
    >
      <Text style={[type.small, { color: t.sub, textAlign: 'center' }]}>
        Map data © <Text style={{ textDecorationLine: 'underline' }}>OpenStreetMap contributors</Text>
      </Text>
    </Pressable>
  );
}
