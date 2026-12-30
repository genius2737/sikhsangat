import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Linked } from '@/topics/Linked';
import { GText, P, Pill, column, type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { EmptySearch } from '@/art';
import { StateNote, EntryRow, SearchField } from '@/page/parts';
import { searchAny } from '@/keyboard/logic';
import { useContent } from '@/content';
import { NothingYet, ReviewGate, Sources } from '@/review/components';
import { WordLangChooser } from '@/reading/LanguageChooser';
import { InLangs } from '@/reading/Written';
import { FLAG, filterPersonalities, namedFirst, personNamed, toPersonalities } from '@/review/logic';
import { yearsIn } from '@/review/names';
import { useScopesOn } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { filterRows } from '@/search/logic';
import { ScrollRow } from '@/ScrollRow';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';

// Sikh personalities and martyrs (feat_personalities, waiting for review: backend/review.js). Part of Sikh History:
// our own short pages, each with its sources. The official Warriors and martyrs links stay in the History folder.
export default function Personalities() {
  const t = useTheme();
  const ct = useChrome();
  const { content, on } = useContent();
  const three = on('keypads');
  const all = useMemo(() => toPersonalities(content.personalities), [content.personalities]);
  const kinds = useMemo(() => ['All', ...new Set(all.map((p) => p.kind).filter(Boolean))], [all]);
  const params = useLocalSearchParams() as { q?: string }; // from Search: the person to show
  const asked = typeof params.q === 'string' ? params.q.slice(0, 80) : '';
  const [q, setQ] = useState(asked);
  useEffect(() => { if (asked) setQ(asked); }, [asked]);
  const [kind, setKind] = useState('All');
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { const him = asked && all.find((p) => personNamed(p, asked)); if (him) setOpen(him.id); }, [asked, all]); // his page stands open, not only his line
  const scopes = useScopesOn();
  const list = useMemo(() => {
    const k = kinds.includes(kind) ? kind : 'All';
    return scopes && q.trim() ? namedFirst(filterRows(filterPersonalities(all, '', k), q, TEXT_OF.person), (p) => personNamed(p, q)) : searchAny(three, q, (s) => filterPersonalities(all, s, k));
  }, [scopes, three, all, q, kind, kinds]);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: ct('Sikh personalities and martyrs') }} />
      <ReviewGate flag={FLAG.personalities} name={ct('Sikh personalities and martyrs')}>
        {all.length ? <>
        <SearchField value={q} onChangeText={setQ} placeholder={ct('Search names')} accessibilityLabel={ct('Search personalities and martyrs')} style={{ marginBottom: 12 }} />
        {needsDropdown(kinds.length) ? (
          <Dropdown style={{ marginBottom: 12 }} label={ct('Kind')} value={kind} choices={kinds.map((k) => ({ value: k, label: ct(k) }))} onChange={setKind} />
        ) : (
          <ScrollRow contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
            {kinds.map((k) => <Pill key={k} label={ct(k)} active={kind === k} onPress={() => setKind(k)} />)}
          </ScrollRow>
        )}
        <WordLangChooser style={{ marginBottom: 12 }} />
        {list.map((p) => {
          const isOpen = open === p.id;
          const name = ct(p.name), years = p.years && yearsIn(ct, p.years);
          const about = [p.kind && ct(p.kind), years].filter(Boolean).join(' · ');
          return (
            <View key={p.id}>
              <EntryRow label={`${name}${years ? ', ' + years : ''}. ${isOpen ? ct('Hide the page') : ct('Read the page')}`} onPress={() => setOpen(isOpen ? null : p.id)} expanded={isOpen} mark={isOpen ? 'chevron-up' : 'chevron-down'}>
                <Text style={[typo('heading', name), { color: t.ink }]}>{name}</Text>
                {p.gurmukhi && p.gurmukhi !== name ? <GText size={16}>{p.gurmukhi}</GText> : null}
                <Text style={[typo('small', about), { color: t.sub }]}>{about}</Text>
                <View style={{ marginTop: 4 }}><InLangs quiet gap={4} texts={{ en: p.summary, pa: p.summaryPa, hi: p.summaryHi }}>{(x) => <Text style={[typo('body', x), { color: t.ink }]}>{x}</Text>}</InLangs></View>
              </EntryRow>
              {isOpen ? (
                <View style={{ paddingVertical: 16, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: t.line }}>
                  <InLangs texts={{ en: p.body, pa: p.bodyPa, hi: p.bodyHi }}>{(text, l) => <View style={{ marginBottom: 10 }}><Linked text={text} lang={l} self={`person:${p.id}`} gap={10} /></View>}</InLangs>
                  <Sources list={p.sources} />
                </View>
              ) : null}
            </View>
          );
        })}
        {list.length ? null : <StateNote art={EmptySearch} body={ct('Nothing matches. Try another word.')} action={ct('Show all')} onAction={() => { setQ(''); setKind('All'); }} />}
        <P muted style={{ marginTop: 16 }}>{ct('Short pages in our own words, with the sources the facts were checked in.')}</P>
        </> : <NothingYet />}
      </ReviewGate>
    </ScrollView>
  );
}
