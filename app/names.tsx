import React, { useMemo, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Share, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { Button, MIN_TOUCH, P, Pill, fonts, radius, type, useLightStatusBar, useTheme } from '@/ui';
import { useApp } from '@/store';
import { API_URL, useContent } from '@/content';
import { GENDER_FILTERS, type GenderFilter, LETTERS, filterNames, sections, shareShortlistText, shortlist } from '@/names/logic';
import { useNames } from '@/names/hooks';
import { NameGroup, NameRow } from '@/names/NameRow';
import { NameDetail } from '@/names/NameDetail';

export default function Names() {
  const t = useTheme();
  const { state } = useApp();
  const names = useNames();
  const { refresh } = useContent();
  const [refreshing, setRefreshing] = useState(false);
  const pull = async () => { setRefreshing(true); try { await refresh(); } finally { setRefreshing(false); } };
  const [query, setQuery] = useState('');
  const [gender, setGender] = useState<GenderFilter>('all');
  const [view, setView] = useState<'all' | 'shortlist'>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const shown = useMemo(() => filterNames(names, query, gender), [names, query, gender]);
  const groups = useMemo(() => sections(shown), [shown]);
  const mine = useMemo(() => shortlist(names, state.favorites), [names, state.favorites]);
  const open = names.find((n) => n.id === openId) ?? null;
  const filtered = query.trim() !== '' || gender !== 'all';
  useLightStatusBar();

  // A to Z jump: section offsets inside the list, plus the list's offset, minus the sticky index bar.
  const scroller = useRef<ScrollView>(null);
  const listY = useRef(0);
  const barH = useRef(0);
  const sectionY = useRef<Record<string, number>>({});
  const present = new Set(groups.map((g) => g.letter));
  const jump = (letter: string) => scroller.current?.scrollTo({ y: Math.max(0, listY.current + (sectionY.current[letter] ?? 0) - barH.current), animated: true });
  const shareList = () => { Share.share({ title: 'Baby name shortlist', message: shareShortlistText(mine) }).catch(() => {}); };

  const all = view === 'all';
  return (
    <>
      <Stack.Screen options={{ title: '', headerStyle: { backgroundColor: t.navy }, headerTintColor: t.onNavy, headerShadowVisible: false }} />
      {/* Pull to refresh fetches the latest admin content (only when a backend is configured). */}
      <ScrollView
        ref={scroller}
        style={{ flex: 1, backgroundColor: t.bg }}
        keyboardShouldPersistTaps="handled"
        stickyHeaderIndices={all ? [2] : undefined}
        refreshControl={API_URL ? <RefreshControl refreshing={refreshing} onRefresh={pull} tintColor={t.accent} colors={[t.navy]} /> : undefined}
      >
        <View style={{ backgroundColor: t.navy, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
          <Text style={[type.overline, { color: t.accent }]}>{names.length} NAMES</Text>
          <Text accessibilityRole="header" style={[type.display, { color: t.onNavy, marginTop: 6 }]}>Baby names</Text>
          <Text style={[type.body, { color: t.onNavySub, marginTop: 4 }]}>Names with meanings, to choose with love.</Text>
          {all ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18, minHeight: MIN_TOUCH + 4, paddingLeft: 14, borderRadius: radius.chip, backgroundColor: t.card }}>
              <Ionicons name="search" size={18} color={t.icon} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search names or meanings"
                placeholderTextColor={t.sub}
                accessibilityLabel="Search names or meanings"
                returnKeyType="search"
                autoCorrect={false}
                autoCapitalize="none"
                style={{ flex: 1, fontFamily: fonts.body, fontSize: 16, color: t.ink, paddingVertical: 10 }}
              />
              {query ? (
                <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Clear search" style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="close-circle" size={20} color={t.sub} />
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>

        <View style={{ paddingTop: 16, gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 20 }}>
            <Pill label="All names" active={all} onPress={() => setView('all')} />
            <Pill label={`My shortlist${mine.length ? ` · ${mine.length}` : ''}`} icon={view === 'shortlist' ? 'heart' : 'heart-outline'} active={!all} onPress={() => setView('shortlist')} />
          </View>
          {all ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
              {GENDER_FILTERS.map((g) => (
                <Pill key={g.value} label={g.label} active={gender === g.value} onPress={() => setGender(g.value)}
                  accessibilityLabel={g.value === 'all' ? 'All names' : g.value === 'U' ? 'Unisex names only' : `${g.label} names, including unisex`} />
              ))}
            </ScrollView>
          ) : null}
        </View>

        {all ? (
          <View onLayout={(e) => { barH.current = e.nativeEvent.layout.height; }} style={{ backgroundColor: t.bg, paddingVertical: 6 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 14 }}>
              {[...LETTERS, ...(present.has('#') ? ['#'] : [])].map((l) => {
                const has = present.has(l);
                return (
                  <Pressable key={l} onPress={() => jump(l)} disabled={!has}
                    accessibilityRole="button" accessibilityLabel={l === '#' ? 'Other names' : `Names starting with ${l}`} accessibilityState={{ disabled: !has }}
                    style={({ pressed }) => [{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: radius.chip }, pressed && { backgroundColor: t.sand }]}>
                    <Text style={[type.bodyStrong, { color: has ? t.ink : t.line }]}>{l}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        <View onLayout={(e) => { listY.current = e.nativeEvent.layout.y; }} style={{ paddingHorizontal: 20, paddingTop: all ? 4 : 20, paddingBottom: 48 }}>
          {all ? (
            <>
              {filtered ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub, marginBottom: 4 }]}>{shown.length === 1 ? '1 name' : `${shown.length} names`}</Text> : null}
              {groups.map((g) => (
                <View key={g.letter} onLayout={(e) => { sectionY.current[g.letter] = e.nativeEvent.layout.y; }} style={{ paddingTop: 12 }}>
                  <Text accessibilityRole="header" style={[type.overline, { color: t.sub, marginBottom: 8, marginLeft: 4 }]}>{g.letter}</Text>
                  <NameGroup>{g.names.map((n) => <NameRow key={n.id} n={n} onOpen={() => setOpenId(n.id)} />)}</NameGroup>
                </View>
              ))}
              {shown.length === 0 ? (
                <View style={{ alignItems: 'center', paddingVertical: 32, gap: 12 }}>
                  <Ionicons name="happy-outline" size={32} color={t.icon} />
                  <P muted style={{ textAlign: 'center' }}>{names.length ? 'No names match your search.' : 'No names yet.'}</P>
                  {filtered ? <Button title="Show all names" tone="ghost" onPress={() => { setQuery(''); setGender('all'); }} /> : null}
                </View>
              ) : null}
            </>
          ) : mine.length ? (
            <View style={{ gap: 16 }}>
              <NameGroup>{mine.map((n) => <NameRow key={n.id} n={n} onOpen={() => setOpenId(n.id)} />)}</NameGroup>
              <Button title="Share shortlist" icon="share-outline" tone="ghost" onPress={shareList} />
            </View>
          ) : (
            <View style={{ alignItems: 'center', paddingVertical: 32, gap: 12 }}>
              <Ionicons name="heart-outline" size={32} color={t.icon} />
              <P muted style={{ textAlign: 'center' }}>Your shortlist is empty. Tap the heart next to any name to keep it here.</P>
              <Button title="Browse names" tone="ghost" onPress={() => setView('all')} />
            </View>
          )}
        </View>
      </ScrollView>
      <NameDetail name={open} onClose={() => setOpenId(null)} />
    </>
  );
}
