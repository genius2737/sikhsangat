import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, H, P, Screen, type, useTheme, IconChip } from '@/ui';
import { useApp } from '@/store';
import { NITNEM } from '@/data/nitnem';
import { useSakhis } from '@/sakhis/hooks';
import { useNamesById } from '@/names/hooks';
import { shortlistIds } from '@/names/logic';
import { useRadioRows } from '@/listen/hooks';
import { allStations, stationGroups } from '@/radio/logic';
import { parseReaderKey, savedTitle, targetParams } from '@/sources/logic';

type Saved = { key: string; kind: string; title: string; note?: string; icon: React.ComponentProps<typeof Ionicons>['name']; open?: () => void };

// "2026-10-22" -> "22 Oct 2026"
function dayLabel(v: string) {
  const [y, m, d] = v.split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : v;
}

// Saved items are favourite keys "<kind>:<id>": bani, hukamnama, ang, sakhi, name, src (Granths and Banis).
const KINDS: { kind: string; label: string }[] = [
  { kind: 'bani', label: 'Nitnem' },
  { kind: 'hukamnama', label: 'Hukamnama' },
  { kind: 'ang', label: 'Guru Granth Sahib' },
  { kind: 'sakhi', label: 'Stories' },
  { kind: 'name', label: 'Baby names' },
  { kind: 'src', label: 'Granths and Banis' },
  { kind: 'radio', label: 'Radio stations' },
  { kind: 'other', label: 'Other' },
];

export default function Favorites() {
  const t = useTheme();
  const { state } = useApp();
  const sakhis = useSakhis();
  const names = useNamesById(shortlistIds(state.favorites));
  const radioRows = useRadioRows();
  const stations = allStations(stationGroups(radioRows, { group: { title: '', rows: [] }, href: '' }, false));

  const toItem = (key: string): Saved => {
    const i = key.indexOf(':');
    const kind = i < 0 ? key : key.slice(0, i);
    const v = i < 0 ? '' : key.slice(i + 1);
    switch (kind) {
      case 'bani': {
        const title = NITNEM.find((x) => String(x.id) === v)?.title || 'Bani ' + v;
        return { key, kind, title, icon: 'bookmark', open: () => router.push({ pathname: '/bani/[id]', params: { id: v, title } }) };
      }
      case 'hukamnama':
        // The Hukamnama screen only shows today's, so an older saved one opens today's.
        return { key, kind, title: v ? 'Hukamnama, ' + dayLabel(v) : 'Hukamnama', note: "Opens today's Hukamnama", icon: 'sunny-outline', open: () => router.push('/hukamnama') };
      case 'ang':
        return { key, kind, title: 'Ang ' + v, icon: 'book', open: () => router.push({ pathname: '/sggs', params: { ang: v } }) };
      case 'sakhi':
        // A story deleted in the admin opens the detail screen's "not available" message, which links back.
        return { key, kind, title: sakhis.find((s) => s.id === v)?.title || 'Story (no longer available)', icon: 'book-outline', open: () => router.push({ pathname: '/sakhi/[id]', params: { id: v } }) };
      case 'name':
        return { key, kind, title: names.get(v)?.name || 'Baby name (removed)', icon: 'heart-outline', open: () => router.push('/names') };
      case 'radio':
        // A station the owner has since hidden still opens Radio, which will not list it.
        return { key, kind, title: stations.find((s) => s.id === v)?.label || 'Radio station (no longer listed)', icon: 'radio-outline', open: () => router.push('/radio') };
      case 'src': {
        const to = parseReaderKey(key);
        if (to) return { key, kind, title: savedTitle(to), icon: 'albums-outline', open: () => router.push({ pathname: '/granths/read', params: targetParams(to) }) };
        return { key, kind: 'other', title: key, icon: 'bookmark-outline' };
      }
      default:
        return { key, kind: 'other', title: key, icon: 'bookmark-outline' };
    }
  };

  const items = state.favorites.map(toItem);
  const groups = KINDS.map((g) => {
    const list = items.filter((x) => x.kind === g.kind);
    // Angs read in book order; everything else in the order it was saved.
    if (g.kind === 'ang') list.sort((a, b) => Number(a.key.slice(4)) - Number(b.key.slice(4)));
    return { ...g, list };
  }).filter((g) => g.list.length > 0);

  return (
    <Screen>
      <H>Saved</H>
      {items.length === 0 ? <P muted>Nothing saved yet. Tap “Save” inside any reader or story.</P> : null}
      {groups.map((g) => (
        <View key={g.kind}>
          <Text accessibilityRole="header" style={[type.overline, { color: t.sub, marginTop: 12, marginBottom: 8 }]}>{g.label.toUpperCase()}</Text>
          {g.list.map((x) => (
            <Card key={x.key} onPress={x.open} accessibilityLabel={`${x.title}, ${g.label}${x.note ? '. ' + x.note : ''}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <IconChip icon={x.icon} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={[type.heading, { color: t.ink }]}>{x.title}</Text>
                {x.note ? <Text style={[type.small, { color: t.sub, marginTop: 2 }]}>{x.note}</Text> : null}
              </View>
              {x.open ? <Ionicons name="chevron-forward" size={18} color={t.sub} /> : null}
            </Card>
          ))}
        </View>
      ))}
    </Screen>
  );
}
