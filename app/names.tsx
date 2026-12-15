import React, { useMemo, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { shareWords } from '@/share';
import { LangHint } from '@/keyboard/LangSwitcher';
import { toGurmukhi } from '@/keyboard/logic';
import { Stack } from 'expo-router';
import { Button, GText, MIN_TOUCH, Pill, radius, type, useTheme, useReveal } from '@/ui';
import { EmptySaved, EmptySearch } from '@/art';
import { StateNote, SearchField } from '@/page/parts';
import { useApp } from '@/store';
import { API_URL, useContent } from '@/content';
import { AKHAR, akharOf, GENDER_FILTERS, type GenderFilter, type BabyName, sections, shareShortlistText, shortlist, shortlistIds } from '@/names/logic';
import { useNameSearch, useNamesById } from '@/names/hooks';
import { NameGroup, NameRow } from '@/names/NameRow';
import { NameDetail } from '@/names/NameDetail';
import { pressedState } from '@/a11y';
import { ScrollRow } from '@/ScrollRow';
import { loadCurrent } from '@/dailyhukamnama/current';
import { firstLine } from '@/home/today';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';

export default function Names() {
  const t = useTheme();
  const { state } = useApp();
  const { refresh, on } = useContent();
  const [refreshing, setRefreshing] = useState(false);
  const [typed, setTyped] = useState('');
  const scopes = useScopesOn();
  const find = useScopeQuery('names', 0); // useNameSearch waits for the pause
  const query = scopes ? find.query : typed;
  const setQuery = scopes ? find.setQuery : setTyped;
  const [gender, setGender] = useState<GenderFilter>('all');
  const [letter, setLetter] = useState('');
  const [view, setView] = useState<'all' | 'shortlist'>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  // One page of names at a time (50), from the server or the bundled list; more load as you scroll.
  const search = useNameSearch(on('keypads') && !scopes ? toGurmukhi(query) : query, gender, letter);
  const groups = useMemo(() => sections(search.names), [search.names]);
  const favIds = shortlistIds(state.favorites);
  const byId = useNamesById(favIds);
  const mine = useMemo(() => shortlist(byId, state.favorites), [byId, state.favorites]);
  const open: BabyName | null = openId ? search.names.find((n) => n.id === openId) ?? byId.get(openId) ?? null : null;
  const filtered = query.trim() !== '' || gender !== 'all' || letter !== '';
  // The header count is the whole list: remembered from the last unfiltered answer.
  const allTotal = useRef(0);
  if (!filtered && !search.loading) allTotal.current = search.total;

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
  // Naam Karan (feat_names_hukam_letter): the first letter of today's Hukamnama picks the first letter of the name.
  const [hukamNote, setHukamNote] = useState('');
  const pickHukamLetter = async () => {
    setHukamNote('Looking up today\'s Hukamnama…');
    try {
      const c = await loadCurrent(on('daily_hukamnama'));
      const l = akharOf(firstLine(c.day.lines) ?? '');
      if (!l) { setHukamNote('No letter found in today\'s Hukamnama.'); return; }
      setLetter(l); setHukamNote(`Today\'s Hukamnama letter: ${l}`);
    } catch { setHukamNote('Today\'s Hukamnama could not be loaded. Check the internet and try again.'); }
  };
  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      {/* Pull to refresh fetches the latest admin content (only when a backend is configured). */}
      <ScrollView
        style={{ flex: 1, backgroundColor: t.bg }}
        keyboardShouldPersistTaps="handled"
        onScroll={nearEnd}
        scrollEventThrottle={200}
        refreshControl={API_URL ? <RefreshControl refreshing={refreshing} onRefresh={pull} tintColor={t.icon} colors={[t.icon]} /> : undefined}
      >
        <View style={{ paddingHorizontal: 20 }}>
          <Text accessibilityRole="header" style={[type.display, { color: t.ink }]}>Baby names</Text>
          <Text style={[type.body, { color: t.sub }]}>{`${allTotal.current ? `${allTotal.current} names` : 'Names'} with meanings, to choose with love.`}</Text>
          {all && scopes ? (
            <View style={{ marginTop: 16 }}><ScopedBox scope="names" placeholder="Search names or meanings" query={query} setQuery={setQuery} count={query.trim() && !search.loading ? search.total : null} searching={!!query.trim() && search.loading} /></View>
          ) : all ? (
            <>
              <SearchField value={query} onChangeText={setQuery} placeholder="Search names or meanings" accessibilityLabel="Search names or meanings" autoCapitalize="none" style={{ marginTop: 16 }} />
              <LangHint />
            </>
          ) : null}
        </View>

        <View style={{ paddingTop: all ? 4 : 16, gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 20 }}>
            <Pill label="All names" active={all} onPress={() => setView('all')} />
            <Pill label={`My shortlist${mine.length ? ` · ${mine.length}` : ''}`} icon={view === 'shortlist' ? 'heart' : 'heart-outline'} active={!all} onPress={() => setView('shortlist')} />
          </View>
          {all ? (
            <>
              <ScrollRow contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
                {GENDER_FILTERS.map((g) => (
                  <Pill key={g.value} label={g.label} active={gender === g.value} onPress={() => setGender(g.value)}
                    accessibilityLabel={g.value === 'all' ? 'All names' : g.value === 'U' ? 'Unisex names only' : `${g.label} names, including unisex`} />
                ))}
              </ScrollRow>
              {/* Naam Karan: the first letter of the Hukamnama gives the first letter of the name. */}
              <Text style={[type.small, { color: t.sub, paddingHorizontal: 20 }]}>First letter (from the Hukamnama at Naam Karan)</Text>
              <ScrollRow keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 6, paddingHorizontal: 20 }}>
                <LetterChip label="All" active={!letter} onPress={() => setLetter('')} a11y="All first letters" />
                {letters.map((l) => (
                  <LetterChip key={l} label={l} gurmukhi active={letter === l} onPress={() => setLetter(letter === l ? '' : l)}
                    a11y={`Names starting with ${l}${search.letters[l] ? `, ${search.letters[l]}` : ''}`} />
                ))}
              </ScrollRow>
              {on('names_hukam_letter') ? (
                <View style={{ paddingHorizontal: 20, gap: 6 }}>
                  <Button title="Use today's Hukamnama letter" tone="ghost" icon="book-outline" onPress={pickHukamLetter} />
                  {hukamNote ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub }]}>{hukamNote}</Text> : null}
                </View>
              ) : null}
            </>
          ) : null}
        </View>

        <View style={{ paddingHorizontal: 20, paddingTop: all ? 12 : 20, paddingBottom: 48 }}>
          {all ? (
            <>
              {search.offline ? <Text style={[type.small, { color: t.sub, marginBottom: 4 }]}>Offline: showing the names saved in the app.</Text> : null}
              {search.loading && !search.names.length ? <StateNote kind="loading" body="Loading names…" /> : null}
              {(filtered || search.hasMore) && !(scopes && query.trim()) ? (
                <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub, marginBottom: 4 }]}>
                  {search.total === 1 ? '1 name' : search.names.length < search.total ? `Showing ${search.names.length} of ${search.total} names` : `${search.total} names`}
                </Text>
              ) : null}
              {groups.map((g) => (
                <View key={g.letter} style={{ paddingTop: 12 }}>
                  <Text accessibilityRole="header" style={[type.title, { color: t.icon, marginBottom: 4 }]}>{g.letter}</Text>
                  <NameGroup>{g.names.map((n) => <NameRow key={n.id} n={n} onOpen={() => setOpenId(n.id)} />)}</NameGroup>
                </View>
              ))}
              {search.hasMore ? (
                <View style={{ marginTop: 16 }}>
                  <Button title={search.loadingMore ? 'Loading…' : 'Show more names'} tone="ghost" disabled={search.loadingMore} onPress={() => { search.loadMore(); }} />
                </View>
              ) : null}
              {!search.loading && search.total === 0 && !(scopes && query.trim()) ? (
                <StateNote art={EmptySearch} body={filtered ? 'No names match your search.' : 'No names yet.'}>
                  {filtered ? <Button title="Show all names" tone="ghost" onPress={clearAll} /> : null}
                </StateNote>
              ) : null}
            </>
          ) : mine.length ? (
            <View style={{ gap: 16 }}>
              <NameGroup>{mine.map((n) => <NameRow key={n.id} n={n} onOpen={() => setOpenId(n.id)} />)}</NameGroup>
              <Button title="Share shortlist" icon="share-outline" tone="ghost" onPress={shareList} />
            </View>
          ) : (
            <StateNote art={EmptySaved} body="Your shortlist is empty. Tap the heart next to any name to keep it here.">
              <Button title="Browse names" tone="ghost" onPress={() => setView('all')} />
            </StateNote>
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
  const onLayout = useReveal(active);
  const fg = active ? t.onPrimary : t.ink;
  return (
    <Pressable onLayout={onLayout} onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ selected: active }} {...pressedState(active)}
      style={({ pressed }) => [{ minWidth: MIN_TOUCH, height: MIN_TOUCH, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderRadius: radius.chip, borderWidth: 1,
        backgroundColor: active ? t.primary : 'transparent', borderColor: active ? t.primary : t.line }, pressed && { opacity: 0.7 }]}>
      {gurmukhi ? <GText size={20} style={{ color: fg, lineHeight: 28 }}>{label}</GText> : <Text style={[type.bodyStrong, { color: fg }]}>{label}</Text>}
    </Pressable>
  );
}
