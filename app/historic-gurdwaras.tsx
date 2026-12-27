import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { GText, P, Pill, Row, column, type, typo, useTheme } from '@/ui';
import { useChrome, useHeaderTitle } from '@/chrome/useChrome';
import { EmptySaved, EmptySearch } from '@/art';
import { StateNote, EntryRow, SearchField } from '@/page/parts';
import { searchAny } from '@/keyboard/logic';
import { useContent } from '@/content';
import { placeParams, pressWay } from '@/gurdwaras/params';
import { Action } from '@/gurdwaras/Action';
import { ReviewGate, Sources } from '@/review/components';
import { WordLangChooser } from '@/reading/LanguageChooser';
import { InLangs } from '@/reading/Written';
import { COUNTRIES, FLAG, toHistoric, type HistoricGurdwara } from '@/review/logic';
import { PANJ_TAKHT, historicGroups, historicIn } from '@/review/panjTakht';
import { peopleIn, placeIn } from '@/review/names';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { pictureOfPlace, toPictures } from '@/discover/logic';
import { Picture } from '@/discover/Picture';
import { Linked } from '@/topics/Linked';
import { gurusOf, toGurus } from '@/gurus/logic';

// Historical Gurdwaras of India and Pakistan (feat_historic_gurdwaras, waiting for review: backend/review.js).
// Part of the Gurdwaras folder (src/gurdwaras): opened from the Gurdwaras screen and from Sikh History. History in our own
// words with its sources; Map opens the place on Google's or OpenStreetMap's own map inside the app (app/gurdwara-map.tsx).
// An opened one shows its picture (feat_pictures, once approved) and leads to the pages of its Gurus.
// Panj Takht (feat_panj_takht, off by default): one more chip that gathers the five Takht entries already in the list.
export default function HistoricGurdwaras() {
  const t = useTheme();
  const ct = useChrome();
  const title = useHeaderTitle();
  const { content, on } = useContent();
  const three = on('keypads');
  const takhtOn = on('panj_takht');
  const all = useMemo(() => toHistoric(content.historic_gurdwaras), [content.historic_gurdwaras]);
  const [q, setQ] = useState('');
  const [country, setCountry] = useState<string>('All');
  // ?open=<id> (from a Guru's page): that Gurdwara opens with its history, scrolled into view once.
  const { open: openId } = useLocalSearchParams<{ open?: string }>();
  const [open, setOpen] = useState<string | null>(typeof openId === 'string' && openId ? openId : null);
  const scroller = useRef<ScrollView>(null);
  const scrolled = useRef(false);
  const placed = (id: string, y: number) => {
    if (scrolled.current || id !== openId) return;
    scrolled.current = true;
    scroller.current?.scrollTo({ y: Math.max(0, y - 12), animated: false });
  };
  const groups = useMemo(() => historicGroups(COUNTRIES, all, takhtOn), [all, takhtOn]);
  // A chip that is no longer offered (Panj Takht switched off, or no Takht entry left) reads as All.
  const group = groups.includes(country) ? country : 'All';
  const inCountry = useMemo(() => historicIn(all, '', group, takhtOn), [all, group, takhtOn]);
  const scoped = useScoped('gurdwaras', inCountry, TEXT_OF.gurdwara);
  // Words left in the search box from an earlier visit would hide the Gurdwara a Guru's page asked for: clear them,
  // once, as the page opens (words typed afterwards are the person's own search).
  useEffect(() => {
    if (openId && scoped.active && !scoped.shown.some((g) => g.id === openId)) scoped.setQuery('');
  }, [openId]); // eslint-disable-line react-hooks/exhaustive-deps
  const old = useMemo(() => searchAny(three, q, (s) => historicIn(all, s, group, takhtOn)), [three, all, q, group, takhtOn]);
  const list = scoped.on ? scoped.shown : old;
  const countLine = list.length === 1 ? ct('1 gurdwara') : ct('{n} gurdwaras', { n: list.length });
  const placeName = (c: string) => (c === 'All' || c === 'India' || c === 'Pakistan' || c === PANJ_TAKHT ? ct(c) : c);
  const mapsCredit = ct('Maps: © OpenStreetMap contributors.');
  return (
    <ScrollView ref={scroller} style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: title('Historical Gurdwaras') }} />
      {all.length ? <P muted style={{ marginBottom: 12 }}>{ct('Gurdwaras of India and Pakistan linked with the Gurus and Sikh history. Tap one to read about it and see the way there.')}</P> : null}
      <ReviewGate flag={FLAG.historic} name={ct('Historical Gurdwaras')}>
        {all.length ? <>
        {scoped.on ? <ScopedBox scope="gurdwaras" query={scoped.query} setQuery={scoped.setQuery} count={scoped.active ? list.length : null} /> : (
          <SearchField value={q} onChangeText={setQ} placeholder={ct('Search by name, place or Guru')} accessibilityLabel={ct('Search historical gurdwaras')} style={{ marginBottom: 12 }} />
        )}
        {needsDropdown(groups.length) ? (
          <Dropdown style={{ marginBottom: 12 }} label={ct('Country')} value={group} choices={groups.map((c) => ({ value: c, label: placeName(c) }))} onChange={setCountry} />
        ) : (
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {groups.map((c) => <Pill key={c} label={placeName(c)} active={group === c} onPress={() => setCountry(c)} accessibilityLabel={c === 'All' ? ct('All countries') : c === PANJ_TAKHT ? ct('The Panj Takht') : ct('Gurdwaras in {country}', { country: placeName(c) })} />)}
          </View>
        )}
        <Text accessibilityLiveRegion="polite" style={[typo('small', countLine), { color: t.sub, marginBottom: 8 }]}>{countLine}</Text>
        </> : null}
        {list.map((g) => <Place key={g.id} g={g} open={open === g.id} onToggle={() => setOpen(open === g.id ? null : g.id)} onPlaced={(y) => placed(g.id, y)} />)}
        {!all.length ? <StateNote art={EmptySaved} body={ct('Nothing has been published here yet. Please check back soon.')} action={on('gurdwaras') ? ct('Find a Gurdwara') : undefined} onAction={() => router.navigate('/gurdwaras')} />
          : list.length || scoped.active ? null : <StateNote art={EmptySearch} body={ct('Nothing matches. Try another word.')} />}
        {all.length ? <Text style={[typo('small', mapsCredit), { color: t.sub, marginTop: 8 }]}>{mapsCredit}</Text> : null}
      </ReviewGate>
    </ScrollView>
  );
}

function Place({ g, open, onToggle, onPlaced }: { g: HistoricGurdwara; open: boolean; onToggle: () => void; onPlaced?: (y: number) => void }) {
  const t = useTheme();
  const ct = useChrome();
  const { content, on } = useContent();
  const google = on('gurdwara_google_map'); // directions are drawn by Google's map
  const [wide, setWide] = useState(0);
  const picture = useMemo(() => (open && on('pictures') ? pictureOfPlace(toPictures(content.pictures), g.id) : undefined), [open, on, content.pictures, g.id]);
  const gurus = useMemo(() => (open && on('gurus') ? gurusOf(g, toGurus(content.gurus)) : []), [open, on, content.gurus, g]);
  const toMap = (way: boolean) => { pressWay(way); router.push({ pathname: '/gurdwara-map', params: placeParams({ lat: g.lat as number, lon: g.lon as number, name }, way) } as never); };
  const name = ct(g.name), town = placeIn(ct, g.place);
  const where = [`${town} · ${ct(g.country)}`, g.guru && peopleIn(ct, g.guru)].filter(Boolean).join(' · ');
  return (
    <View onLayout={onPlaced ? (e) => onPlaced(e.nativeEvent.layout.y) : undefined}>
      <EntryRow label={`${name}, ${town}, ${ct(g.country)}. ${open ? ct('Hide its history') : ct('Show its history')}`} onPress={onToggle} expanded={open} mark={open ? 'chevron-up' : 'chevron-down'}>
        <Text style={[typo('heading', name), { color: t.ink }]}>{name}</Text>
        {g.gurmukhi && g.gurmukhi !== name ? <GText size={16}>{g.gurmukhi}</GText> : null}
        <Text style={[typo('small', where), { color: t.sub }]}>{where}</Text>
      </EntryRow>
      {open ? (
        <View style={{ paddingVertical: 16, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: t.line }} onLayout={(e) => setWide(Math.floor(e.nativeEvent.layout.width) - 8)}>
          {picture && wide > 0 ? <View style={{ marginBottom: 16 }}><Picture row={picture} width={Math.min(wide, 560)} title={false} /></View> : null}
          <WordLangChooser style={{ marginBottom: 12 }} />
          <InLangs texts={{ en: g.history, pa: g.historyPa, hi: g.historyHi }}>{(text, l) => <View style={{ marginBottom: 10 }}><Linked text={text} lang={l} self={`place:${g.id}`} gap={10} /></View>}</InLangs>
          {g.lat !== null && g.lon !== null ? (
            <Row gap={8} style={{ marginTop: 6, marginBottom: 12 }}>
              {google ? <Action main icon="navigate-outline" label={ct('Directions')} a11y={ct('Directions to {name}, inside the app', { name })} onPress={() => toMap(true)} /> : null}
              <Action icon="map-outline" label={ct('Map')} a11y={ct('Map of {name}, shown in the app', { name })} onPress={() => toMap(false)} />
            </Row>
          ) : null}
          {gurus.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {gurus.map((x) => <Action key={x.id} icon="person-outline" label={ct(x.name)} a11y={ct(x.name)} onPress={() => router.push({ pathname: '/guru/[id]', params: { id: x.id } } as never)} />)}
            </View>
          ) : null}
          <Sources list={g.sources} />
        </View>
      ) : null}
    </View>
  );
}
