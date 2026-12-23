// Kirtan Pothi: find a Shabad by first letters (with a Gurmukhi letter keyboard), by words, by Ang or by raag, plus
// shortcuts to Favourites, My Gutka and Recently read, and the Shabads with kirtan attached (filtered by source).
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint, LangSwitcher, fontFor } from '@/keyboard/LangSwitcher';
import { LetterPad } from '@/keyboard/LetterPad';
import { useKeypadPrefs } from '@/keyboard/prefs';
import { toGurmukhi } from '@/keyboard/logic';
import { router, Stack } from 'expo-router';
import { Button, GText, GURMUKHI_LINE, ListGroup, ListItem, MIN_TOUCH, Pill, SectionTitle, fonts, radius, type, useTheme } from '@/ui';
import { Divider } from '@/art/ornament';
import { useContent } from '@/content';
import { useMiniPlayerSpace } from '@/listen/placement';
import { FAV_ID, MIN_LETTERS, MIN_WORDS_CHARS, RAAGS, addLetter, angOf, cleanWords, dropLetter, letterQuery, clearRecent, filterKirtan, listById, raagById, wordsMode, wordsQuery, type ShabadRef } from '@/pothi/logic';
import { useAng, useKirtanList, useSearch, type Found } from '@/pothi/hooks';
import { update, usePothi } from '@/pothi/storage';
import { COLUMN, Message, PothiOff, ShabadRow, Tabs } from '@/pothi/components';
import { PA, S } from '@/pothi/strings';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { joinClosingMarks } from '@/reader/closing';

type Mode = 'letters' | 'words' | 'ang' | 'raag';
const open = (r: ShabadRef) => router.push({ pathname: '/pothi/shabad', params: { id: String(r.id) } });
const RECENT_SHOWN = 5;
const KIRTAN_SHOWN = 10; // more appear with each "Show more"

export default function Pothi() {
  const t = useTheme();
  const { on } = useContent();
  const extra = useMiniPlayerSpace();
  const st = usePothi();
  const [mode, setMode] = useState<Mode>('letters');
  const [letters, setLetters] = useState('');
  const [anywhere, setAnywhere] = useState(false);
  const [words, setWords] = useState('');
  const [english, setEnglish] = useState(false);
  const [angText, setAngText] = useState('');
  const [ang, setAng] = useState<number | null>(null);
  const [raag, setRaag] = useState<number | null>(null);
  const [allRecent, setAllRecent] = useState(false);

  // Three keypads (feat_keypads): Punjabi (the default), English and Hindi, with the last one remembered.
  const three = on('keypads');
  const [kb, setKb] = useKeypadPrefs(three, three);
  const pad = three ? kb.lang : 'pa';
  const lq = letterQuery(letters);
  const roman = three && lq.roman; // without the switch the box only ever holds Gurmukhi
  const wq = cleanWords(three ? toGurmukhi(words) : words);
  const wordsQ = wordsQuery(wq, english);
  const kind = mode === 'words' ? wordsQ.kind : roman ? 'roman' : anywhere ? 'lettersAnywhere' : 'letters';
  const q = mode === 'letters' ? (lq.count >= MIN_LETTERS ? lq.q : '') : mode === 'words' ? (wq.length >= MIN_WORDS_CHARS ? wordsQ.q : '') : '';
  const search = useSearch(kind, q, raag);
  const angLoad = useAng(mode === 'ang' ? ang : null);
  const fav = listById(st, FAV_ID);
  const chosenRaag = raag ? raagById(raag) : null;

  if (!on('pothi')) return <PothiOff />;

  const goAng = (n: number | null) => { setAng(n); if (n) setAngText(String(n)); };
  const recent = allRecent ? st.recent : st.recent.slice(0, RECENT_SHOWN);

  return (
    <>
      <Stack.Screen options={{ title: S.title }} />
      <ScrollView style={{ flex: 1, backgroundColor: t.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={[COLUMN, { padding: 20, paddingBottom: 48 + extra }]}>
        <GText size={28} bold style={{ textAlign: 'center' }}>{PA.title}</GText>
        <Text style={[type.body, { color: t.sub, maxWidth: 480 }]}>{S.intro}</Text>
        <Divider style={{ marginVertical: 16 }} />
        <ListGroup>
          <ListItem icon="heart" label={S.favourites} detail={`${PA.favourites} · ${S.shabads(fav?.items.length ?? 0)}`} onPress={() => router.push({ pathname: '/pothi/list', params: { id: FAV_ID } })} />
          <ListItem icon="albums" label={S.myGutka} detail={`${PA.myGutka} · ${S.myGutkaDetail}`} onPress={() => router.push('/pothi/gutka')} />
        </ListGroup>

        <SectionTitle title={S.findTitle} />
        <Tabs<Mode> value={mode} onChange={setMode} options={[['letters', S.tabLetters], ['words', S.byWords], ['ang', S.byAng], ['raag', S.byRaag]]} />
        {chosenRaag && (mode === 'letters' || mode === 'words') ? (
          <View style={{ flexDirection: 'row', marginTop: 10 }}><Pill label={`${S.inRaag(chosenRaag.english)}  ×`} active accessibilityLabel={`${S.inRaag(chosenRaag.english)}. Tap to search all raags.`} onPress={() => setRaag(null)} /></View>
        ) : null}

        {mode === 'letters' ? (
          <View style={{ marginTop: 12, gap: 10 }}>
            {three ? <LangSwitcher value={pad} onChange={(lang) => setKb({ ...kb, lang })} /> : null}
            <Text style={[type.small, { color: t.sub }]}>{pad === 'en' ? S.lettersHelpEn : pad === 'hi' ? S.lettersHelpHi : S.lettersHelp}</Text>
            {three ? (
              // A real box, so the phone's or computer's own keyboard types the letters too.
              <TextBox
                testID="pothi-letters"
                inAppKeyboard={false}
                value={letters}
                onChangeText={setLetters}
                maxLength={40}
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
                placeholder="…"
                placeholderTextColor={t.sub}
                accessibilityLabel={S.lettersBox}
                style={{ minHeight: 60, borderBottomWidth: 2, borderBottomColor: t.gold, textAlign: 'center', fontFamily: pad === 'pa' ? fonts.gurmukhi : fontFor(pad), fontSize: 26, letterSpacing: 6, color: t.ink }}
              />
            ) : (
              <View accessibilityLiveRegion="polite" accessibilityLabel={lq.count ? `Letters: ${[...lq.q].join(' ')}` : 'No letters yet'} style={{ minHeight: 60, borderBottomWidth: 2, borderBottomColor: t.gold, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 26, lineHeight: GURMUKHI_LINE(26), letterSpacing: 6, color: lq.count ? t.ink : t.sub }}>{lq.count ? [...lq.q].join(' ') : '…'}</Text>
              </View>
            )}
            {roman ? <Text style={[type.small, { color: t.sub }]}>{S.lettersRoman}</Text> : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Pill label={S.lettersStart} active={!anywhere} onPress={() => setAnywhere(false)} />
                <Pill label={S.lettersAnywhere} active={anywhere} onPress={() => setAnywhere(true)} />
              </View>
            )}
            <LetterPad lang={pad} empty={!letters} labels={{ clear: S.space, backspace: S.backspace }} onKey={(k) => setLetters((s) => addLetter(s, k))} onBack={() => setLetters(dropLetter)} onClear={() => setLetters('')} />
            {lq.count === 1 ? <Message text={S.tooShort} /> : null}
            <Results found={search.found} more={search.more} retry={search.retry} />
          </View>
        ) : null}

        {mode === 'words' ? (
          <View style={{ marginTop: 12, gap: 10 }}>
            <Text style={[type.small, { color: t.sub }]}>{S.wordsHelp}</Text>
            <TextBox
              value={words}
              onChangeText={setWords}
              placeholder={S.wordsPlaceholder}
              placeholderTextColor={t.sub}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              accessibilityLabel={S.byWords}
              style={{ minHeight: 52, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 16, color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 18 }}
            />
            <LangHint />
            {wordsMode(wq, false) !== 'gurmukhi' ? <View style={{ flexDirection: 'row' }}><Pill label={S.wordsEnglish} active={english} onPress={() => setEnglish(!english)} /></View> : null}
            <Results found={search.found} more={search.more} retry={search.retry} />
          </View>
        ) : null}

        {mode === 'ang' ? (
          <View style={{ marginTop: 12, gap: 10 }}>
            <Text style={[type.small, { color: t.sub }]}>{S.angHelp}</Text>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <TextBox
                value={angText}
                onChangeText={setAngText}
                onSubmitEditing={() => setAng(angOf(angText))}
                keyboardType="number-pad"
                returnKeyType="go"
                maxLength={4}
                placeholder={S.angPlaceholder}
                placeholderTextColor={t.sub}
                accessibilityLabel={S.angPlaceholder}
                style={{ flex: 1, minWidth: 0, minHeight: 52, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 16, color: t.ink, fontFamily: fonts.medium, fontSize: 18 }}
              />
              <Button title="Go" onPress={() => setAng(angOf(angText))} />
            </View>
            {angText && !angOf(angText) ? <Message text={S.angBad} /> : null}
            {ang ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Button title={S.prevAng} tone="ghost" icon="chevron-back" onPress={() => goAng(Math.max(1, ang - 1))} />
                <Text style={[type.heading, { color: t.ink }]}>{S.ang(ang)}</Text>
                <Button title={S.nextAng} tone="ghost" icon="chevron-forward" onPress={() => goAng(Math.min(1430, ang + 1))} />
              </View>
            ) : null}
            {angLoad.state.kind === 'loading' ? <ActivityIndicator color={t.icon} style={{ marginTop: 12 }} /> : null}
            {angLoad.state.kind === 'error' ? <Message art="offline" text={S.needsNet} retry={angLoad.retry} /> : null}
            {angLoad.state.kind === 'done' ? angLoad.state.shabads.map((r) => <ShabadRow key={r.id} r={r} onPress={() => open(r)} />) : null}
          </View>
        ) : null}

        {mode === 'raag' ? (
          <View style={{ marginTop: 12 }}>
            <Text style={[type.small, { color: t.sub, marginBottom: 8 }]}>{S.raagHelp}</Text>
            {RAAGS.map((r) => {
              const sel = r.id === raag;
              return (
                <View key={r.id} style={{ borderBottomWidth: 1, borderBottomColor: t.line, backgroundColor: sel ? t.sand : 'transparent', borderRadius: sel ? radius.chip : 0 }}>
                  <Pressable onPress={() => setRaag(sel ? null : r.id)} accessibilityRole="button" accessibilityState={{ expanded: sel }} aria-expanded={sel} accessibilityLabel={`${r.english}, ${S.raagAngs(r.from, r.to)}`}
                    style={({ pressed }) => ({ minHeight: MIN_TOUCH, paddingVertical: 10, paddingHorizontal: sel ? 12 : 0, gap: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: pressed ? 0.7 : 1 })}>
                    <View style={{ flex: 1 }}>
                      <Text style={[type.bodyStrong, { color: t.ink }]}>{r.english}</Text>
                      <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 16, lineHeight: GURMUKHI_LINE(16), color: sel ? t.ink : t.sub }}>{joinClosingMarks(r.gurmukhi)}</Text>
                    </View>
                    <Text style={[type.small, { color: sel ? t.ink : t.sub }]}>{S.raagAngs(r.from, r.to)}</Text>
                  </Pressable>
                  {sel ? (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 14, paddingBottom: 14 }}>
                      <Button title={`${S.byAng} ${r.from}`} icon="book" onPress={() => { goAng(r.from); setMode('ang'); }} />
                      <Button title={S.byLetters} tone="ghost" icon="search" onPress={() => setMode('letters')} />
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ) : null}

        <KirtanShabads />

        <SectionTitle title={`${S.recent} · ${PA.recent}`} action={st.recent.length ? S.clearRecent : undefined} onAction={() => update(clearRecent)} />
        {st.recent.length ? recent.map((r) => <ShabadRow key={r.id} r={r} onPress={() => open(r)} />) : <Message text={S.noRecent} />}
        {!allRecent && st.recent.length > RECENT_SHOWN ? <Button title={S.showAll} tone="ghost" onPress={() => setAllRecent(true)} style={{ marginTop: 10 }} /> : null}
      </ScrollView>
    </>
  );
}

// Shabads the dashboard attached kirtan to, with a filter by source (Sri Guru Granth Sahib, Amrit Keertan, Dasam Bani, ...).
// The filter shows only the sources that have Shabads; Dasam Bani is always its own choice.
function KirtanShabads() {
  const t = useTheme();
  const { state, retry } = useKirtanList();
  const [source, setSource] = useState<string | null>(null);
  const [shown, setShown] = useState(KIRTAN_SHOWN);
  if (state.kind === 'done' && !state.list.shabads.length) return null;
  const list = state.kind === 'done' ? filterKirtan(state.list.shabads, source) : [];
  const pick = (s: string | null) => { setSource(s); setShown(KIRTAN_SHOWN); };
  return (
    <View>
      <SectionTitle title={S.withKirtan} />
      <Text style={[type.small, { color: t.sub, marginBottom: 8 }]}>{S.withKirtanHelp}</Text>
      {state.kind === 'loading' ? <ActivityIndicator color={t.icon} style={{ marginTop: 8 }} /> : null}
      {state.kind === 'error' ? <Message art="offline" text={S.kirtanListError} retry={retry} /> : null}
      {state.kind === 'done' ? (
        <>
          {state.list.sources.length && needsDropdown(state.list.sources.length + 1) ? (
            <Dropdown
              style={{ marginBottom: 6 }}
              label={S.withKirtan}
              value={source ?? ''}
              choices={[{ value: '', label: `${S.allSources} (${state.list.shabads.length})` }, ...state.list.sources.map((x) => ({ value: x.code, label: `${x.label} (${x.count})` }))]}
              onChange={(code) => pick(code || null)}
            />
          ) : state.list.sources.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 6 }} accessibilityRole="radiogroup">
              <Pill label={`${S.allSources} (${state.list.shabads.length})`} active={!source} onPress={() => pick(null)} />
              {state.list.sources.map((x) => <Pill key={x.code} label={`${x.label} (${x.count})`} active={source === x.code} onPress={() => pick(x.code)} />)}
            </View>
          ) : null}
          {list.slice(0, shown).map((r) => (
            <ShabadRow key={r.id} r={r} onPress={() => open(r)} right={<Text style={[type.small, { color: t.sub, paddingLeft: 8 }]}>{[r.sourceLabel, S.tracksCount(r.tracks)].filter(Boolean).join('\n')}</Text>} />
          ))}
          {!list.length ? <Message text={S.noKirtanList} /> : null}
          {list.length > shown ? <Button title={S.showMoreKirtan} tone="ghost" onPress={() => setShown((n) => n + KIRTAN_SHOWN * 2)} style={{ marginTop: 10 }} /> : null}
        </>
      ) : null}
    </View>
  );
}

function Results({ found, more, retry }: { found: Found; more: () => void; retry: () => void }) {
  const t = useTheme();
  if (found.kind === 'idle') return null;
  if (found.kind === 'loading') return <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 12 }}><ActivityIndicator color={t.icon} /><Text style={[type.body, { color: t.sub }]}>{S.searching}</Text></View>;
  if (found.kind === 'error') return <Message art={found.offline ? 'offline' : 'search'} text={found.offline ? S.needsNet : S.noHits} retry={retry} />;
  if (!found.hits.length) return <Message art="search" text={S.noHits} />;
  return (
    <View>
      <Text style={[type.small, { color: t.sub }]} accessibilityLiveRegion="polite">{found.fromPhone ? S.offlineHits : S.results(found.total)}</Text>
      {found.hits.map((h, i) => <ShabadRow key={`${h.id}:${i}`} r={h} line={h.line} onPress={() => open(h)} />)}
      {found.page < found.pages && !found.fromPhone ? (
        found.more === 'loading' ? <ActivityIndicator color={t.icon} style={{ marginTop: 12 }} /> : <Button title={found.more === 'error' ? S.retry : S.more} tone="ghost" onPress={more} style={{ marginTop: 10 }} />
      ) : null}
    </View>
  );
}
