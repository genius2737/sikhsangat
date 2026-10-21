import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, ListGroup, ListItem, MIN_TOUCH, Pill, Screen, fonts, radius, type, useTheme } from '@/ui';
import { useListen } from '@/listen/PlayerProvider';
import { useListenItems } from '@/listen/hooks';
import NowPlaying from '@/listen/NowPlaying';
import { ALL, facet, filterKirtan, phaseLabel, subtitle, type ListenItem, type ListenKind } from '@/listen/logic';

const SEGMENTS: { key: ListenKind; label: string; icon: 'radio' | 'musical-notes' }[] = [
  { key: 'radio', label: 'Radio', icon: 'radio' },
  { key: 'kirtan', label: 'Kirtan', icon: 'musical-notes' },
];

export default function Listen() {
  const t = useTheme();
  const { radio, kirtan } = useListenItems();
  const { item: current, phase, saved, play, toggle, setTab } = useListen();
  // First visit: whichever segment has content. After that, the last one chosen.
  const [tab, setLocalTab] = useState<ListenKind>(() => saved.tab ?? (radio.length || !kirtan.length ? 'radio' : 'kirtan'));
  useEffect(() => { if (saved.tab) setLocalTab(saved.tab); }, [saved.tab]);
  const choose = (k: ListenKind) => { setLocalTab(k); setTab(k); };

  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState(ALL);
  const [artist, setArtist] = useState(ALL);
  const themes = useMemo(() => facet(kirtan, 'theme'), [kirtan]);
  const artists = useMemo(() => facet(kirtan, 'artist'), [kirtan]);
  // A filter value the owner has since removed would hide everything; fall back to All.
  useEffect(() => { if (theme !== ALL && !themes.includes(theme)) setTheme(ALL); }, [themes, theme]);
  useEffect(() => { if (artist !== ALL && !artists.includes(artist)) setArtist(ALL); }, [artists, artist]);
  const shown = useMemo(() => filterKirtan(kirtan, { query, theme, artist }), [kirtan, query, theme, artist]);
  const filtered = !!query.trim() || theme !== ALL || artist !== ALL;

  const row = (it: ListenItem) => {
    const isCurrent = current?.key === it.key;
    const active = isCurrent && phase !== 'paused' && phase !== 'error';
    const state = isCurrent ? (phase === 'error' ? "Couldn't play" : phaseLabel[phase]) : '';
    return (
      <ListItem
        key={it.key}
        icon={it.kind === 'radio' ? 'radio-outline' : 'musical-notes-outline'}
        label={it.title}
        detail={state ? `${state} · ${subtitle(it)}` : subtitle(it)}
        onPress={() => (isCurrent ? toggle() : play(it))}
        right={<Ionicons name={active ? 'pause-circle' : 'play-circle'} size={32} color={isCurrent ? t.icon : t.sub} accessibilityLabel={active ? 'Pause' : 'Play'} />}
      />
    );
  };

  const facetRow = (label: string, values: string[], value: string, set: (v: string) => void) =>
    values.length > 1 ? (
      <View style={{ marginBottom: 10 }}>
        <Text style={[type.overline, { color: t.sub, marginBottom: 6 }]}>{label}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8 }}>
          {[ALL, ...values].map((v) => (
            <Pill key={v} label={v} active={value === v} onPress={() => set(v)} accessibilityLabel={`${label}: ${v}`} />
          ))}
        </ScrollView>
      </View>
    ) : null;

  const list = tab === 'radio' ? radio : kirtan;

  return (
    <Screen>
      <NowPlaying />

      <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: radius.pill, padding: 4, marginBottom: 16 }}>
        {SEGMENTS.map((s) => {
          const sel = tab === s.key;
          return (
            <Pressable
              key={s.key}
              onPress={() => choose(s.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: sel }}
              style={{ flex: 1, minHeight: MIN_TOUCH, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: sel ? t.primary : 'transparent' }}
            >
              <Ionicons name={s.icon} size={16} color={sel ? t.onPrimary : t.icon} />
              <Text style={[type.label, { color: sel ? t.onPrimary : t.ink }]}>{s.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {list.length === 0 ? (
        <Card tone="sand">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <Ionicons name="information-circle-outline" size={18} color={t.icon} />
            <Text style={[type.heading, { color: t.ink }]}>{tab === 'radio' ? 'No radio stations yet' : 'No kirtan yet'}</Text>
          </View>
          <Text style={[type.body, { color: t.ink }]}>
            {tab === 'radio'
              ? 'Stations appear here once the app owner adds them in the admin dashboard, under Radio stations.'
              : 'Recordings appear here once the app owner adds them in the admin dashboard, under Kirtan library.'}
          </Text>
          <Text style={[type.small, { color: t.sub, marginTop: 8 }]}>
            Only audio the owner has permission to share can be added. The License field records where that permission came from.
          </Text>
        </Card>
      ) : tab === 'radio' ? (
        <ListGroup>{radio.map(row)}</ListGroup>
      ) : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: radius.chip, paddingHorizontal: 12, minHeight: MIN_TOUCH + 4, marginBottom: 12 }}>
            <Ionicons name="search" size={18} color={t.sub} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search by title"
              placeholderTextColor={t.sub}
              autoCorrect={false}
              returnKeyType="search"
              accessibilityLabel="Search kirtan by title"
              style={{ flex: 1, fontFamily: fonts.body, fontSize: 16, color: t.ink, paddingVertical: 10 }}
            />
            {query ? (
              <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={10} style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="close-circle" size={18} color={t.sub} />
              </Pressable>
            ) : null}
          </View>
          {facetRow('THEME', themes, theme, setTheme)}
          {facetRow('ARTIST', artists, artist, setArtist)}
          <Text style={[type.label, { color: t.sub, marginVertical: 8 }]}>{filtered ? `${shown.length} of ${kirtan.length}` : `${kirtan.length} recordings`}</Text>
          {shown.length ? (
            <ListGroup>{shown.map(row)}</ListGroup>
          ) : (
            <Card>
              <Text style={[type.body, { color: t.ink }]}>Nothing matches these filters.</Text>
              <Pressable onPress={() => { setQuery(''); setTheme(ALL); setArtist(ALL); }} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
                <Text style={[type.label, { color: t.ink, textDecorationLine: 'underline' }]}>Clear filters</Text>
              </Pressable>
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}
