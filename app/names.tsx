import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { shareWords } from '@/share';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { toGurmukhi } from '@/keyboard/logic';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { Button, GText, MIN_TOUCH, P, Pill, fonts, radius, type, useLightStatusBar, useTheme } from '@/ui';
import { useApp } from '@/store';
import { API_URL, useContent } from '@/content';
import { AKHAR, GENDER_FILTERS, type GenderFilter, type BabyName, sections, shareShortlistText, shortlist, shortlistIds } from '@/names/logic';
import { useNameSearch, useNamesById } from '@/names/hooks';
import { NameGroup, NameRow } from '@/names/NameRow';
import { NameDetail } from '@/names/NameDetail';
import { pressedState } from '@/a11y';

export default function Names() {
  const t = useTheme();
  const { state } = useApp();
  const { refresh, on } = useContent();
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [gender, setGender] = useState<GenderFilter>('all');
  const [letter, setLetter] = useState('');
  const [view, setView] = useState<'all' | 'shortlist'>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  // One page of names at a time (50), from the server or the bundled list; more load as you scroll.
  const search = useNameSearch(on('keypads') ? toGurmukhi(query) : query, gender, letter);
  const groups = useMemo(() => sections(search.names), [search.names]);
  const favIds = shortlistIds(state.favorites);
  const byId = useNamesById(favIds);
  const mine = useMemo(() => shortlist(byId, state.favorites), [byId, state.favorites]);
  const open: BabyName | null = openId ? search.names.find((n) => n.id === openId) ?? byId.get(openId) ?? null : null;
  const filtered = query.trim() !== '' || gender !== 'all' || letter !== '';
  // The header count is the whole list: remembered from the last unfiltered answer.
  const allTotal = useRef(0);
  if (!filtered && !search.loading) allTotal.current = search.total;
  useLightStatusBar();

  const pull = async () => { setRefreshing(true); try { await refresh(); } finally { setRefreshing(false); } };
  const shareList = () => { shareWords({ title: 'Baby name shortlist', message: shareShortlistText(mine) }); };
  const clearAll = () => { setQuery(''); setGender('all'); setLetter(''); };
  // Load the next page when the end of the list comes near.
  const nearEnd = (e: { nativeEvent: { layoutMeasurement: { height: number }; contentOffset: { y: number }; contentSize: { height: number } } }) => {
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    if (view === 'all' && search.hasMore && !search.loadingMore && layoutMeasurement.height + contentOffset.y >= contentSize.height - 600) search.loadMore();
  };
  // Letters with no names for the current search and gender are shown greyed; the chosen one always stays.
  const letters = AKHAR.filter((l) => search.letters[l] || l === letter);

  const all = view === 'all';
  return (
    <>
      <Stack.Screen options={{ title: '', headerStyle: { backgroundColor: t.navy }, headerTintColor: t.onNavy, headerShadowVisible: false }} />
      {/* Pull to refresh fetches the latest admin content (only when a backend is configured). */}
      <ScrollView
        style={{ flex: 1, backgroundColor: t.bg }}
        keyboardShouldPersistTaps="handled"
        onScroll={nearEnd}
        scrollEventThrottle={200}
        refreshControl={API_URL ? <RefreshControl refreshing={refreshing} onRefresh={pull} tintColor={t.accent} colors={[t.navy]} /> : undefined}
      >
        <View style={{ backgroundColor: t.navy, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
          <Text style={[type.overline, { color: t.accent }]}>{allTotal.current ? `${allTotal.current} NAMES` : 'NAMES'}</Text>
          <Text accessibilityRole="header" style={[type.display, { color: t.onNavy, marginTop: 6 }]}>Baby names</Text>
          <Text style={[type.body, { color: t.onNavySub, marginTop: 4 }]}>Names with meanings, to choose with love.</Text>
          {all ? (
            <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18, minHeight: MIN_TOUCH + 4, paddingLeft: 14, borderRadius: radius.chip, backgroundColor: t.card }}>
              <Ionicons name="search" size={18} color={t.icon} />
              <TextBox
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
              <LangHint color={t.onNavySub} />
            </>
          ) : null}
        </View>

        <View style={{ paddingTop: 16, gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 20 }}>
            <Pill label="All names" active={all} onPress={() => setView('all')} />
            <Pill label={`My shortlist${mine.length ? ` · ${mine.length}` : ''}`} icon={view === 'shortlist' ? 'heart' : 'heart-outline'} active={!all} onPress={() => setView('shortlist')} />
          </View>
          {all ? (
            <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
                {GENDER_FILTERS.map((g) => (
                  <Pill key={g.value} label={g.label} active={gender === g.value} onPress={() => setGender(g.value)}
                    accessibilityLabel={g.value === 'all' ? 'All names' : g.value === 'U' ? 'Unisex names only' : `${g.label} names, including unisex`} />
                ))}
              </ScrollView>
              {/* Naam Karan: the first letter of the Hukamnama gives the first letter of the name. */}
              <Text style={[type.small, { color: t.sub, paddingHorizontal: 20 }]}>First letter (from the Hukamnama at Naam Karan)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 6, paddingHorizontal: 20 }}>
                <LetterChip label="All" active={!letter} onPress={() => setLetter('')} a11y="All first letters" />
                {letters.map((l) => (
                  <LetterChip key={l} label={l} gurmukhi active={letter === l} onPress={() => setLetter(letter === l ? '' : l)}
                    a11y={`Names starting with ${l}${search.letters[l] ? `, ${search.letters[l]}` : ''}`} />
                ))}
              </ScrollView>
            </>
          ) : null}
        </View>

        <View style={{ paddingHorizontal: 20, paddingTop: all ? 12 : 20, paddingBottom: 48 }}>
          {all ? (
            <>
              {search.offline ? <Text style={[type.small, { color: t.sub, marginBottom: 4 }]}>Offline: showing the names saved in the app.</Text> : null}
              {search.loading && !search.names.length ? <ActivityIndicator color={t.accent} style={{ marginVertical: 24 }} accessibilityLabel="Loading names" /> : null}
              {filtered || search.hasMore ? (
                <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub, marginBottom: 4 }]}>
                  {search.total === 1 ? '1 name' : search.names.length < search.total ? `Showing ${search.names.length} of ${search.total} names` : `${search.total} names`}
                </Text>
              ) : null}
              {groups.map((g) => (
                <View key={g.letter} style={{ paddingTop: 12 }}>
                  <Text accessibilityRole="header" style={[type.overline, { color: t.sub, marginBottom: 8, marginLeft: 4 }]}>{g.letter}</Text>
                  <NameGroup>{g.names.map((n) => <NameRow key={n.id} n={n} onOpen={() => setOpenId(n.id)} />)}</NameGroup>
                </View>
              ))}
              {search.hasMore ? (
                <View style={{ marginTop: 16 }}>
                  <Button title={search.loadingMore ? 'Loading…' : 'Show more names'} tone="ghost" disabled={search.loadingMore} onPress={() => { search.loadMore(); }} />
                </View>
              ) : null}
              {!search.loading && search.total === 0 ? (
                <View style={{ alignItems: 'center', paddingVertical: 32, gap: 12 }}>
                  <Ionicons name="happy-outline" size={32} color={t.icon} />
                  <P muted style={{ textAlign: 'center' }}>{filtered ? 'No names match your search.' : 'No names yet.'}</P>
                  {filtered ? <Button title="Show all names" tone="ghost" onPress={clearAll} /> : null}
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

// One chip of the first-letter filter: a Gurmukhi letter (or "All"), at least 44 points to tap.
function LetterChip({ label, gurmukhi, active, onPress, a11y }: { label: string; gurmukhi?: boolean; active: boolean; onPress: () => void; a11y: string }) {
  const t = useTheme();
  const fg = active ? t.onPrimary : t.ink;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ selected: active }} {...pressedState(active)}
      style={({ pressed }) => [{ minWidth: MIN_TOUCH, height: MIN_TOUCH, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderRadius: radius.chip, borderWidth: 1,
        backgroundColor: active ? t.primary : t.card, borderColor: active ? t.primary : t.line }, pressed && { opacity: 0.7 }]}>
      {gurmukhi ? <GText size={20} style={{ color: fg, lineHeight: 28 }}>{label}</GText> : <Text style={[type.bodyStrong, { color: fg }]}>{label}</Text>}
    </Pressable>
  );
}
