import React from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, IconName, MIN_TOUCH, radius, type, typo, useTheme } from '@/ui';
import { Place, formatKm } from './logic';
import { openDirections, sharePlace } from './hooks';

function Action({ icon, label, onPress, a11y }: { icon: IconName; label: string; onPress: () => void; a11y: string }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, borderColor: t.line, flexDirection: 'row', alignItems: 'center', gap: 6 }, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={icon} size={18} color={t.icon} />
      <Text style={[type.label, { color: t.ink }]}>{label}</Text>
    </Pressable>
  );
}

export function PlaceCard({ p }: { p: Place }) {
  const t = useTheme();
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={[typo('heading', p.name), { color: t.ink }]}>{p.name}</Text>
          {p.altName ? <Text style={[typo('small', p.altName), { color: t.sub }]}>{p.altName}</Text> : null}
        </View>
        <Text style={[type.bodyStrong, { color: t.ink }]} accessibilityLabel={`${formatKm(p.km)} away`}>{formatKm(p.km)}</Text>
      </View>
      {p.address ? <Text style={[type.small, { color: t.sub, marginTop: 4 }]}>{p.address}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        <Action icon="navigate" label="Directions" a11y={`Directions to ${p.name}`} onPress={() => openDirections(p)} />
        <Action icon="share-outline" label="Share" a11y={`Share ${p.name}`} onPress={() => sharePlace(p)} />
      </View>
    </Card>
  );
}

export function OsmCredit() {
  const t = useTheme();
  return (
    <Pressable
      onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright').catch(() => {})}
      accessibilityRole="link"
      style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}
    >
      <Text style={[type.small, { color: t.sub, textAlign: 'center' }]}>
        Map data © <Text style={{ textDecorationLine: 'underline' }}>OpenStreetMap contributors</Text>
      </Text>
    </Pressable>
  );
}
