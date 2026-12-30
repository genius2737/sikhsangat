import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { searchAny } from '@/keyboard/logic';
import { router, Stack } from 'expo-router';
import { Cols, Button, Pill, Row, readingTime, typo, useTheme, gridColumn } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useLines } from '@/display/lines';
import { Icon } from '@/art/Icon';
import { EmptySearch } from '@/art';
import { StateNote, EntryRow, SearchField } from '@/page/parts';
import { useApp } from '@/store';
import { API_URL, useContent } from '@/content';
import { ALL, favKey, filterSakhis, people } from '@/sakhis/logic';
import { useSakhis } from '@/sakhis/hooks';
import { ID, arrange, useMoreTree } from '@/structure/more';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { ReviewNote, useSection } from '@/review/components';
import { WordLangChooser } from '@/reading/LanguageChooser';
import { useWordLangs } from '@/reading/letters';
import { FLAG, sakhiIn, sakhiLangs } from '@/review/logic';
import { ScrollRow } from '@/ScrollRow';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { FeatureGate } from '@/page/WayOn';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';

// Behind feat_sakhis, like its tiles: an address, a saved item or a reminder cannot open it while it is off.
export default function SakhisGated() {
  return <FeatureGate flag="sakhis" title="Sakhis"><Sakhis /></FeatureGate>;
}

function Sakhis() {
  const t = useTheme();
  const lines = useLines();
  const ct = useChrome();
  const { isFav } = useApp();
  // feat_admin_tree_more: the owner's order, without the stories hidden in the App structure editor.
  const every = useSakhis();
  const ownTree = useMoreTree();
  const sakhis = useMemo(() => arrange(ownTree, 's:sakhis', every, (s) => ID.sakhi(s.id)), [ownTree, every]);
  const { refresh, on } = useContent();
  const three = on('keypads');
  const [refreshing, setRefreshing] = useState(false);
  const pull = async () => { setRefreshing(true); try { await refresh(); } finally { setRefreshing(false); } };
  const [query, setQuery] = useState('');
  const [person, setPerson] = useState(ALL);
  const [mine, setMine] = useState(false); // only the stories saved with the heart
  const persons = useMemo(() => people(sakhis), [sakhis]);
  // A person can disappear after an admin edit; fall back to everyone rather than an empty list.
  const active = person === ALL || persons.includes(person) ? person : ALL;
  // feat_search_scopes: the section's own box, which also matches across scripts.
  const savedCount = sakhis.filter((s) => isFav(favKey(s.id))).length;
  const onlySaved = mine && savedCount > 0;
  const open = useMemo(() => (onlySaved ? sakhis.filter((s) => isFav(favKey(s.id))) : sakhis), [onlySaved, sakhis, isFav]);
  const ofPerson = useMemo(() => filterSakhis(open, '', active), [open, active]);
  const scoped = useScoped('sakhis', ofPerson, TEXT_OF.sakhi);
  const old = useMemo(() => searchAny(three, query, (q) => filterSakhis(open, q, active)), [three, open, query, active]);
  const shown = scoped.on ? scoped.shown : old;
  const filtered = (scoped.on ? scoped.active : query.trim() !== '') || active !== ALL || onlySaved;
  // Punjabi and Hindi, and the new stories (feat_sakhis_more): only while the server sends them.
  const more = useSection(FLAG.sakhisMore);
  const [chosen] = useWordLangs(); // the list shows each story in the first of them; the story itself in all
  const langs = useMemo(() => (more.shown ? sakhiLangs(sakhis.map((s) => ({ ...s, ...s.extra }))) : ['en' as const]), [more.shown, sakhis]);
  const shownLang = chosen.find((l) => langs.includes(l)) ?? 'en';
  const storiesLine = ct('{n} stories from Sikh history, told simply.', { n: sakhis.length });
  const countLine = shown.length === 1 ? ct('1 story') : ct('{n} stories', { n: shown.length });
  return (
    // Pull to refresh fetches the latest admin content (only when a backend is configured).
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={gridColumn}
      keyboardShouldPersistTaps="handled"
      refreshControl={API_URL ? <RefreshControl refreshing={refreshing} onRefresh={pull} tintColor={t.icon} colors={[t.icon]} /> : undefined}
    >
      <Stack.Screen options={{ title: '' }} />
      <View style={{ paddingHorizontal: 20 }}>
        <Text accessibilityRole="header" style={[typo('display', ct('Sakhis')), { color: t.ink }]}>{ct('Sakhis')}</Text>
        {sakhis.length ? <Text style={[typo('body', storiesLine), { color: t.sub }]}>{storiesLine}</Text> : null}
        {/* Like Baby names: once a story is saved, the saved ones are one press away here too, not only in Saved. */}
        {savedCount ? (
          <Row gap={8} style={{ marginTop: 16 }}>
            <Pill label={ct('All stories')} active={!onlySaved} onPress={() => setMine(false)} />
            <Pill label={ct('Saved stories · {n}', { n: savedCount })} icon={onlySaved ? 'heart' : 'heart-outline'} active={onlySaved} onPress={() => { setMine(true); setPerson(ALL); }} />
          </Row>
        ) : null}
        {!sakhis.length ? null : scoped.on ? <View style={{ marginTop: 16 }}><ScopedBox scope="sakhis" query={scoped.query} setQuery={scoped.setQuery} count={scoped.active ? shown.length : null} placeholder={ct('Search stories')} /></View>
          : <SearchField value={query} onChangeText={setQuery} placeholder={ct('Search stories')} accessibilityLabel={ct('Search stories')} style={{ marginTop: 16 }} />}
      </View>
      {langs.length > 1 ? <View style={{ paddingHorizontal: 20, paddingTop: 16 }}><WordLangChooser langs={langs} /></View> : null}
      {more.review ? <View style={{ paddingHorizontal: 20, paddingTop: 12 }}><ReviewNote /></View> : null}
      {persons.length > 1 && needsDropdown(persons.length + 1) ? (
        <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
          <Dropdown label={ct('Stories about')} value={active} choices={[ALL, ...persons].map((p) => ({ value: p, label: p === ALL ? ct('All stories') : ct(p) }))} onChange={setPerson} />
        </View>
      ) : persons.length > 1 ? (
        <ScrollRow compact contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingTop: 16 }}>
          {[ALL, ...persons].map((p) => (
            <Pill key={p} label={p === ALL ? ct(ALL) : ct(p)} active={active === p} onPress={() => setPerson(p)} accessibilityLabel={p === ALL ? ct('All stories') : ct('Stories about {name}', { name: ct(p) })} />
          ))}
        </ScrollRow>
      ) : null}
      <View style={{ padding: 20, paddingBottom: 48 }}>
        {filtered && !scoped.on ? <Text accessibilityLiveRegion="polite" style={[typo('small', countLine), { color: t.sub, marginBottom: 12 }]}>{countLine}</Text> : null}
        <Cols gap={24}>
        {shown.map((s) => { const x = sakhiIn({ ...s, ...s.extra }, shownLang); return (
          <EntryRow key={s.id} label={`${x.title}${s.guru ? ', ' + ct(s.guru) : ''}, ${readingTime(x.body, ct)}`} onPress={() => router.push({ pathname: '/sakhi/[id]', params: { id: s.id } })}>
            <Text style={[typo('heading', x.title), { color: t.ink }]}>{x.title}</Text>
            {x.summary ? <Text numberOfLines={lines(3)} style={[typo('body', x.summary), { color: t.ink }]}>{x.summary}</Text> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
              {isFav(favKey(s.id)) ? <Icon name="heart" size={14} color={t.icon} accessibilityLabel={ct('Saved')} /> : null}
              <Text style={[typo('small', readingTime(x.body, ct)), { color: t.sub, flex: 1 }]}>{[s.guru && ct(s.guru), readingTime(x.body, ct)].filter(Boolean).join(' · ')}</Text>
            </View>
          </EntryRow>
        ); })}
        </Cols>
        {shown.length === 0 && !scoped.active ? (
          <StateNote art={EmptySearch} body={sakhis.length ? ct('No stories match your search.') : ct('No stories yet.')}>
            {filtered ? <Button title={ct('Show all stories')} tone="ghost" onPress={() => { setQuery(''); scoped.setQuery(''); setPerson(ALL); setMine(false); }} /> : null}
          </StateNote>
        ) : null}
        <FeedbackLink screen="sakhis" />
      </View>
    </ScrollView>
  );
}
