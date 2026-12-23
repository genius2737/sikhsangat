import React, { useMemo, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { shareWords } from '@/share';
import { LangHint } from '@/keyboard/LangSwitcher';
import { toGurmukhi } from '@/keyboard/logic';
import { Stack } from 'expo-router';
import { Button, Card, GText, MIN_TOUCH, Pill, column, radius, type, useTheme, useReveal } from '@/ui';
import { EmptySaved, EmptySearch } from '@/art';
import { StateNote, SearchField } from '@/page/parts';
import { useApp } from '@/store';
import { API_URL, useContent } from '@/content';
import { GENDER_FILTERS, NAME_AKHAR, activeFilters, countText, hukamLetter, type GenderFilter, type BabyName, sections, shareShortlistText, shortlist, shortlistIds } from '@/names/logic';
import { CardRule, FilterChips, FilterLabel, LetterHead, NameCard } from '@/names/Layout';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useNameSearch, useNamesById } from '@/names/hooks';
import { NameGroup, NameRow } from '@/names/NameRow';
import { NameDetail } from '@/names/NameDetail';
import { pressedState } from '@/a11y';
import { ScrollRow } from '@/ScrollRow';
import { loadCurrent } from '@/dailyhukamnama/current';
import { isStale } from '@/dailyhukamnama/logic';
import { useChrome } from '@/chrome/useChrome';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { FeatureGate } from '@/page/WayOn';

// Behind feat_names, like its tiles: an address, a saved item or a reminder cannot open it while it is off.
export default function NamesGated() {
  return <FeatureGate flag="names" title="Baby names"><Names /></FeatureGate>;
}

function Names() {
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
  // Every letter a name can begin with, always in the same row; letters with no names for the current search and
  // gender are shown quieter. A chosen letter outside that list (from a Hukamnama) is added at the end.
  const letters = NAME_AKHAR.includes(letter) || !letter ? NAME_AKHAR : [...NAME_AKHAR, letter];
  const ct = useChrome();
  const playerSpace = useMiniPlayerSpace(); // room under the list for the mini player (new layout)

  const all = view === 'all';
  // Naam Karan (feat_names_hukam_letter): the first letter of the first line of today's Hukamnama (after the raag
  // heading) picks the first letter of the name. The line is shown as BaniDB gives it, with its Ang, so the family can
  // see where the letter came from. An older copy (offline) says its date, never "today".
  const [hukam, setHukam] = useState<{ note: string; line?: string; ang?: string } | null>(null);
  const [hukamBusy, setHukamBusy] = useState(false);
  const pickHukamLetter = async () => {
    if (hukamBusy) return;
    setHukamBusy(true); setHukam({ note: ct("Looking up today's Hukamnama…") });
    try {
      const c = await loadCurrent(on('daily_hukamnama'));
      const hit = hukamLetter(c.day.lines);
      if (!hit) { setHukam({ note: ct("No letter found in today's Hukamnama.") }); return; }
      setLetter(hit.letter); setView('all');
      const note = isStale(c.day.date)
        ? ct('The Hukamnama of {date} begins with the letter {letter}:', { date: c.day.date, letter: hit.letter })
        : ct("Today's Hukamnama begins with the letter {letter}:", { letter: hit.letter });
      setHukam({ note, line: hit.line, ang: c.day.ang ? ct('Ang {n}', { n: c.day.ang }) : '' });
    } catch { setHukam({ note: ct("Today's Hukamnama could not be loaded. Check the internet and try again.") }); }
    finally { setHukamBusy(false); }
  };

  // feat_names_layout (off by default): the same controls, laid out again. Off keeps the screen exactly as before.
  const fresh = on('names_layout');
  const hukamOn = on('names_hukam_letter');
  const hukamNote = hukam ? (
    <View accessibilityLiveRegion="polite" style={{ gap: 2 }}>
      <Text style={[type.small, { color: t.sub }]}>{hukam.note}</Text>
      {hukam.line ? <GText size={18}>{hukam.line}</GText> : null}
      {hukam.ang ? <Text style={[type.small, { color: t.sub }]}>{hukam.ang}</Text> : null}
    </View>
  ) : null;
  const hukamButton = <Button title={ct("Use today's Hukamnama letter")} tone="ghost" icon="book-outline" onPress={pickHukamLetter} disabled={hukamBusy} />;
  const genderPills = GENDER_FILTERS.map((g) => (
    <Pill key={g.value} label={g.label} active={gender === g.value} onPress={() => setGender(g.value)}
      accessibilityLabel={g.value === 'all' ? 'All names' : g.value === 'U' ? 'Unisex names only' : `${g.label} names, including unisex`} />
  ));
  const letterChips = (
    <>
      <LetterChip label="All" active={!letter} onPress={() => setLetter('')} a11y="All first letters" />
      {letters.map((l) => (
        <LetterChip key={l} label={l} gurmukhi active={letter === l} quiet={!search.loading && !search.letters[l]} onPress={() => setLetter(letter === l ? '' : l)}
          a11y={`Names starting with ${l}, ${search.letters[l] ? search.letters[l] : search.loading ? 'loading' : 'none yet'}`} tall={fresh} />
      ))}
    </>
  );
  // The same letters as one drop-down box (searchable): each says how many names begin with it.
  const letterPick = (
    <Dropdown
      label="First letter"
      value={letter}
      choices={[
        { value: '', label: 'All' },
        ...letters.map((l) => ({ value: l, label: l, detail: search.letters[l] ? String(search.letters[l]) : search.loading ? 'loading' : 'none yet' })),
      ]}
      onChange={setLetter}
    />
  );
  const letterRow = (pad: number) => needsDropdown(letters.length + 1)
    ? <View style={{ paddingHorizontal: pad }}>{letterPick}</View>
    : <ScrollRow keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 6, paddingHorizontal: pad }}>{letterChips}</ScrollRow>;
  const showCount = (filtered || search.hasMore) && !(scopes && query.trim());
  const emptyNote = !search.loading && search.total === 0 ? (
    <StateNote art={EmptySearch} body={letter && !query.trim() ? ct('No names starting with {letter} in the list yet.', { letter }) : filtered ? 'No names match your search.' : 'No names yet.'}>
      {filtered ? <Button title="Show all names" tone="ghost" onPress={clearAll} /> : null}
    </StateNote>
  ) : null;
  const moreButton = search.hasMore ? (
    <View style={{ marginTop: 16 }}>
      <Button title={search.loadingMore ? 'Loading…' : 'Show more names'} tone="ghost" disabled={search.loadingMore} onPress={() => { search.loadMore(); }} />
    </View>
  ) : null;
  const emptyShortlist = (
    <StateNote art={EmptySaved} body="Your shortlist is empty. Tap the heart next to any name to keep it here.">
      <Button title="Browse names" tone="ghost" onPress={() => setView('all')} />
    </StateNote>
  );
  const removeFilter = (key: 'query' | 'gender' | 'letter') => {
    if (key === 'query') setQuery(''); else if (key === 'gender') setGender('all'); else { setLetter(''); setHukam(null); }
  };
  const refreshControl = API_URL ? <RefreshControl refreshing={refreshing} onRefresh={pull} tintColor={t.icon} colors={[t.icon]} /> : undefined;

  if (fresh) {
    return (
      <>
        <Stack.Screen options={{ title: '' }} />
        <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { paddingHorizontal: 20, paddingBottom: 48 + playerSpace }]}
          keyboardShouldPersistTaps="handled" onScroll={nearEnd} scrollEventThrottle={200} refreshControl={refreshControl}>
          <Text accessibilityRole="header" style={[type.display, { color: t.ink }]}>Baby names</Text>
          <Text style={[type.body, { color: t.sub }]}>{`${allTotal.current ? `${allTotal.current} names` : 'Names'} with meanings, to choose with love.`}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 16, marginBottom: 16 }}>
            <Pill label="All names" active={all} onPress={() => setView('all')} />
            <Pill label={`My shortlist${mine.length ? ` · ${mine.length}` : ''}`} icon={view === 'shortlist' ? 'heart' : 'heart-outline'} active={!all} onPress={() => setView('shortlist')} />
          </View>
          {all ? (
            <>
              <Card style={{ marginBottom: 16 }}>
                {scopes ? (
                  <ScopedBox scope="names" placeholder="Search names or meanings" query={query} setQuery={setQuery} count={query.trim() && !search.loading && search.total ? search.total : null} searching={!!query.trim() && search.loading} />
                ) : (
                  <>
                    <SearchField value={query} onChangeText={setQuery} placeholder="Search names or meanings" accessibilityLabel="Search names or meanings" autoCapitalize="none" />
                    <LangHint />
                  </>
                )}
                <CardRule />
                <FilterLabel>Gender</FilterLabel>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{genderPills}</View>
                <CardRule />
                <FilterLabel>First letter</FilterLabel>
                <Text style={[type.small, { color: t.sub, marginBottom: 8 }]}>At Naam Karan the Hukamnama gives the first letter of the name.</Text>
                {letterRow(0)}
                {hukamOn ? <View style={{ gap: 8, marginTop: 12 }}>{hukamButton}{hukamNote}</View> : null}
              </Card>
              {search.offline ? <Text style={[type.small, { color: t.sub, marginBottom: 4 }]}>Offline: showing the names saved in the app.</Text> : null}
              {search.loading && !search.names.length ? <StateNote kind="loading" body="Loading names…" /> : null}
              {showCount ? (
                <Text accessibilityLiveRegion="polite" style={[type.label, { color: t.ink, marginBottom: 8 }]}>{countText(search.names.length, search.total)}</Text>
              ) : null}
              <FilterChips filters={activeFilters({ query, gender, letter })} onRemove={removeFilter} onClear={() => { clearAll(); setHukam(null); }} />
              {groups.map((g) => (
                <View key={g.letter}>
                  <LetterHead letter={g.letter} />
                  <NameCard>{g.names.map((n) => <NameRow key={n.id} n={n} onOpen={() => setOpenId(n.id)} />)}</NameCard>
                </View>
              ))}
              {moreButton}
              {emptyNote}
            </>
          ) : mine.length ? (
            <View style={{ gap: 16 }}>
              <Text accessibilityRole="header" style={[type.heading, { color: t.ink }]}>{mine.length === 1 ? '1 name kept' : `${mine.length} names kept`}</Text>
              <NameCard>{mine.map((n) => <NameRow key={n.id} n={n} onOpen={() => setOpenId(n.id)} />)}</NameCard>
              <Button title="Share shortlist" icon="share-outline" tone="ghost" onPress={shareList} />
            </View>
          ) : emptyShortlist}
        </ScrollView>
        <NameDetail name={open} onClose={() => setOpenId(null)} />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      {/* Pull to refresh fetches the latest admin content (only when a backend is configured). */}
      <ScrollView
        style={{ flex: 1, backgroundColor: t.bg }}
        keyboardShouldPersistTaps="handled"
        onScroll={nearEnd}
        scrollEventThrottle={200}
        refreshControl={refreshControl}
      >
        <View style={{ paddingHorizontal: 20 }}>
          <Text accessibilityRole="header" style={[type.display, { color: t.ink }]}>Baby names</Text>
          <Text style={[type.body, { color: t.sub }]}>{`${allTotal.current ? `${allTotal.current} names` : 'Names'} with meanings, to choose with love.`}</Text>
          {all && scopes ? (
            <View style={{ marginTop: 16 }}><ScopedBox scope="names" placeholder="Search names or meanings" query={query} setQuery={setQuery} count={query.trim() && !search.loading && search.total ? search.total : null} searching={!!query.trim() && search.loading} /></View>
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
              <ScrollRow contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>{genderPills}</ScrollRow>
              {/* Naam Karan: the first letter of the Hukamnama gives the first letter of the name. */}
              <Text style={[type.small, { color: t.sub, paddingHorizontal: 20 }]}>First letter (from the Hukamnama at Naam Karan)</Text>
              {letterRow(20)}
              {hukamOn ? <View style={{ paddingHorizontal: 20, gap: 6 }}>{hukamButton}{hukamNote}</View> : null}
            </>
          ) : null}
        </View>

        <View style={{ paddingHorizontal: 20, paddingTop: all ? 12 : 20, paddingBottom: 48 }}>
          {all ? (
            <>
              {search.offline ? <Text style={[type.small, { color: t.sub, marginBottom: 4 }]}>Offline: showing the names saved in the app.</Text> : null}
              {search.loading && !search.names.length ? <StateNote kind="loading" body="Loading names…" /> : null}
              {showCount ? (
                <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub, marginBottom: 4 }]}>{countText(search.names.length, search.total)}</Text>
              ) : null}
              {groups.map((g) => (
                <View key={g.letter} style={{ paddingTop: 12 }}>
                  <Text accessibilityRole="header" style={[type.title, { color: t.icon, marginBottom: 4 }]}>{g.letter}</Text>
                  <NameGroup>{g.names.map((n) => <NameRow key={n.id} n={n} onOpen={() => setOpenId(n.id)} />)}</NameGroup>
                </View>
              ))}
              {moreButton}
              {emptyNote}
            </>
          ) : mine.length ? (
            <View style={{ gap: 16 }}>
              <NameGroup>{mine.map((n) => <NameRow key={n.id} n={n} onOpen={() => setOpenId(n.id)} />)}</NameGroup>
              <Button title="Share shortlist" icon="share-outline" tone="ghost" onPress={shareList} />
            </View>
          ) : emptyShortlist}
        </View>
      </ScrollView>
      <NameDetail name={open} onClose={() => setOpenId(null)} />
    </>
  );
}

// One chip of the first-letter filter: a Gurmukhi letter (or "All"), at least 48 points to tap. `quiet`: no names
// start with it yet (the quiet text colour and a dashed edge, still tappable: it then says so). `tall` (new layout): kept for
// its callers; every chip now keeps GText's full Gurmukhi line height (docs/DESIGN-RULES.md, at least 1.9).
function LetterChip({ label, gurmukhi, active, quiet, onPress, a11y, tall }: { label: string; gurmukhi?: boolean; active: boolean; quiet?: boolean; onPress: () => void; a11y: string; tall?: boolean }) {
  const t = useTheme();
  const onLayout = useReveal(active);
  const fg = active ? t.onPrimary : quiet ? t.sub : t.ink;
  return (
    <Pressable onLayout={onLayout} onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ selected: active }} {...pressedState(active)}
      style={({ pressed }) => [{ minWidth: MIN_TOUCH, height: MIN_TOUCH, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderRadius: radius.chip, borderWidth: 1,
        backgroundColor: active ? t.primary : 'transparent', borderColor: active ? t.primary : t.line, borderStyle: quiet && !active ? 'dashed' : 'solid' }, pressed && { opacity: 0.7 }]}>
      {gurmukhi ? <GText size={20} style={{ color: fg }}>{label}</GText> : <Text style={[type.bodyStrong, { color: fg }]}>{label}</Text>}
    </Pressable>
  );
}
