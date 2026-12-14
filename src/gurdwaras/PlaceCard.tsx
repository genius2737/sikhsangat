import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, IconName, MIN_TOUCH, radius, type, typo, useTheme } from '@/ui';
import { iconTextColor } from '@/a11y';
import { Place, directionsUrl, formatKm } from './logic';
import { openMap, sharePlace } from './hooks';
import { openLink } from '@/links/open';
import { useContent } from '@/content';

function Action({ icon, label, onPress, a11y }: { icon: IconName; label: string; onPress: () => void; a11y: string }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, borderColor: t.line, flexDirection: 'row', alignItems: 'center', gap: 6 }, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={icon} size={18} color={iconTextColor(true, t.icon)} />
      <Text style={[type.label, { color: t.ink }]}>{label}</Text>
    </Pressable>
  );
}

// Details panel (feat_gurdwara_details). Calm layout with no photo: no licensed picture source is approved.
// Phone and website show only when OpenStreetMap has them. The phone number is text to read and copy: the app never
// opens the dialler (owner rule 30 Nov 2026), and directions open OpenStreetMap's route page inside the app.
function Details({ p }: { p: Place }) {
  const t = useTheme();
  const row = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, minHeight: MIN_TOUCH };
  return (
    <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: t.line, gap: 6 }}>
      {p.address ? null : <Text style={[type.small, { color: t.sub }]}>No address on OpenStreetMap yet.</Text>}
      {p.phone ? (
        <View style={row} accessible accessibilityLabel={`Phone ${p.phone}`}>
          <Ionicons name="call-outline" size={18} color={iconTextColor(true, t.icon)} />
          <Text selectable style={[type.body, { color: t.ink }]}>{p.phone}</Text>
        </View>
      ) : null}
      {p.website ? (
        <Pressable onPress={() => openLink(p.website!, { title: p.name, source: 'Gurdwara website' })} accessibilityRole="link" accessibilityLabel={`Website of ${p.name}`} style={row}>
          <Ionicons name="globe-outline" size={18} color={iconTextColor(true, t.icon)} />
          <Text numberOfLines={1} style={[type.body, { color: t.ink, textDecorationLine: 'underline', flexShrink: 1 }]}>{p.website.replace(/^https?:\/\/(www\.)?/i, '')}</Text>
        </Pressable>
      ) : null}
      <Action icon="navigate-outline" label="Get directions" a11y={`Get directions to ${p.name}`} onPress={() => openLink(directionsUrl(p), { title: `Directions to ${p.name}`, source: 'OpenStreetMap' })} />
      <Text style={[type.small, { color: t.sub }]}>Details come from OpenStreetMap. Opening hours are not listed: please check with the Gurdwara.</Text>
    </View>
  );
}

export function PlaceCard({ p }: { p: Place }) {
  const t = useTheme();
  const { on } = useContent();
  const details = on('gurdwara_details');
  const [open, setOpen] = useState(false);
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
        <Action icon="map-outline" label="Map" a11y={`${p.name} on the map, inside the app`} onPress={() => openMap(p)} />
        <Action icon="share-outline" label="Share" a11y={`Share ${p.name}`} onPress={() => sharePlace(p)} />
        {details ? <Action icon={open ? 'chevron-up' : 'information-circle-outline'} label={open ? 'Hide details' : 'Details'} a11y={`${open ? 'Hide' : 'Show'} details of ${p.name}`} onPress={() => setOpen(!open)} /> : null}
      </View>
      {details && open ? <Details p={p} /> : null}
    </Card>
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
