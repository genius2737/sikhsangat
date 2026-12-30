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
import { Button, GText, GURMUKHI_LINE, ListGroup, ListItem, MIN_TOUCH, Pill, SectionTitle, fonts, radius, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useMiniPlayerSpace } from '@/listen/placement';
import { FAV_ID, MIN_LETTERS, MIN_WORDS_CHARS, RAAGS, addLetter, angOf, cleanWords, dropLetter, letterQuery, clearRecent, restoreRecent, scriptRuns, filterKirtan, listById, raagById, wordsMode, wordsQuery, type ShabadRef } from '@/pothi/logic';
import { useAng, useKirtanList, useSearch, type Found } from '@/pothi/hooks';
import { update } from '@/pothi/storage';
import { usePothiLists } from '@/pothi/saved';
import { COLUMN, Message, PothiOff, ShabadRow, Tabs } from '@/pothi/components';
import { PA } from '@/pothi/strings';
import { raagIn, sourceIn } from '@/pothi/translations';
import { beside, usePothiWords } from '@/pothi/usePothiWords';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { joinClosingMarks } from '@/reader/closing';
import { useUndo } from '@/page/Undo';
import { LanguageChooser } from '@/reading/LanguageChooser';

type Mode = 'letters' | 'words' | 'ang' | 'raag';
const open = (r: ShabadRef) => router.push({ pathname: '/pothi/shabad', params: { id: String(r.id) } });
const RECENT_SHOWN = 5;
const KIRTAN_SHOWN = 10; // more appear with each "Show more"

export default function Pothi() {
  const t = useTheme();
  const { S, lang } = usePothiWords();
  const { on } = useContent();
  const extra = useMiniPlayerSpace();
  const st = usePothiLists();
  const [mode, setMode] = useState<Mode>('letters');
  const [letters, setLetters] = useState('');
  const [anywhere, setAnywhere] = useState(false);
  const [words, setWords] = useState('');
  const [english, setEnglish] = useState(false);
  const [angText, setAngText] = useState('');
  const [ang, setAng] = useState<number | null>(null);
  const [raag, setRaag] = useState<number | null>(null);
  const [allRecent, setAllRecent] = useState(false);
  const undo = useUndo(S.undo);
  // Go always answers: with an empty box it says what to type (L16).
  const [askedAng, setAskedAng] = useState(false);
  const openAng = () => { setAskedAng(true); setAng(angOf(angText)); };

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
      <ScrollView style={{ flex: 1, backgroundColor: t.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={[COLUMN, { padding: 20, paddingTop: 8, paddingBottom: 48 + extra }]}>
        {lang === 'en' ? <GText size={28} bold style={{ textAlign: 'center' }}>{PA.title}</GText> : null}
        <Text style={[typo('body', S.intro), { color: t.sub, textAlign: 'center' }]}>{S.intro}</Text>
        <View style={{ height: 12 }} />
        <ListGroup>
          <ListItem icon="heart" label={S.favourites} detail={lang === 'en' ? `${PA.favourites} · ${S.shabads(fav?.items.length ?? 0)}` : S.shabads(fav?.items.length ?? 0)} onPress={() => router.push({ pathname: '/pothi/list', params: { id: FAV_ID } })} />
          <ListItem icon="albums" label={S.myGutka} detail={lang === 'en' ? `${PA.myGutka} · ${S.myGutkaDetail}` : S.myGutkaDetail} onPress={() => router.push('/pothi/gutka')} />
        </ListGroup>

        <SectionTitle title={S.findTitle} />
        <Tabs<Mode> value={mode} onChange={setMode} options={[['letters', S.tabLetters], ['words', S.byWords], ['ang', S.byAng], ['raag', S.byRaag]]} />
        {chosenRaag && (mode === 'letters' || mode === 'words') ? (
          <View style={{ flexDirection: 'row', marginTop: 10 }}><Pill label={`${S.inRaag(raagIn(lang, chosenRaag))}  ×`} active accessibilityLabel={S.inRaagTap(raagIn(lang, chosenRaag))} onPress={() => setRaag(null)} /></View>
        ) : null}

        {mode === 'letters' ? (
          <View style={{ marginTop: 12, gap: 10 }}>
            {three ? <LangSwitcher value={pad} onChange={(lang) => setKb({ ...kb, lang })} /> : null}
            <Text style={[typo('small', S.lettersBox), { color: t.sub }]}>{scriptRuns(pad === 'en' ? S.lettersHelpEn : pad === 'hi' ? S.lettersHelpHi : S.lettersHelp).map((x, i) => <Text key={i} style={x.hi ? { fontFamily: fonts.devanagari } : x.pa ? { fontFamily: fonts.gurmukhi } : null}>{x.text}</Text>)}</Text>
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
              <View accessibilityLiveRegion="polite" accessibilityLabel={lq.count ? S.lettersTyped([...lq.q].join(' ')) : S.noLetters} style={{ minHeight: 60, borderBottomWidth: 2, borderBottomColor: t.gold, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 26, lineHeight: GURMUKHI_LINE(26), letterSpacing: 6, color: lq.count ? t.ink : t.sub }}>{lq.count ? [...lq.q].join(' ') : '…'}</Text>
              </View>
            )}
            {roman ? <Text style={[typo('small', S.lettersRoman), { color: t.sub }]}>{S.lettersRoman}</Text> : (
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
            <Text style={[typo('small', S.wordsHelp), { color: t.sub }]}>{S.wordsHelp}</Text>
            <TextBox
              value={words}
              onChangeText={setWords}
              placeholder={S.wordsPlaceholder}
              placeholderTextColor={t.sub}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              accessibilityLabel={S.byWords}
              style={{ minHeight: 52, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 16, color: t.ink, fontFamily: typo('body', words || S.wordsPlaceholder).fontFamily, fontSize: 18 }}
            />
            <LangHint />
            {wordsMode(wq, false) !== 'gurmukhi' ? <View style={{ flexDirection: 'row' }}><Pill label={S.wordsEnglish} active={english} onPress={() => setEnglish(!english)} /></View> : null}
            <Results found={search.found} more={search.more} retry={search.retry} />
          </View>
        ) : null}

        {mode === 'ang' ? (
          <View style={{ marginTop: 12, gap: 10 }}>
            <Text style={[typo('small', S.angHelp), { color: t.sub }]}>{S.angHelp}</Text>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <TextBox
                value={angText}
                onChangeText={setAngText}
                onSubmitEditing={openAng}
                keyboardType="number-pad"
                returnKeyType="go"
                maxLength={4}
                placeholder={S.angPlaceholder}
                placeholderTextColor={t.sub}
                accessibilityLabel={S.angPlaceholder}
                style={{ flex: 1, minWidth: 0, minHeight: 52, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 16, color: t.ink, fontFamily: angText || lang === 'en' ? fonts.medium : typo('body', S.angPlaceholder).fontFamily, fontSize: 18 }}
              />
              <Button title={S.go} onPress={openAng} />
            </View>
            {!angOf(angText) && (angText || askedAng) ? <Message text={S.angBad} /> : null}
            {ang ? (
              <>
                <Text accessibilityRole="header" style={[typo('heading', S.byAng), { color: t.ink, textAlign: 'center' }]}>{S.ang(ang)}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
                  <Button title={S.prevAng} tone="ghost" icon="chevron-back" disabled={ang <= 1} onPress={() => goAng(ang - 1)} />
                  <Button title={S.nextAng} tone="ghost" icon="chevron-forward" disabled={ang >= 1430} onPress={() => goAng(ang + 1)} />
                </View>
              </>
            ) : null}
            {angLoad.state.kind === 'loading' ? <ActivityIndicator color={t.icon} style={{ marginTop: 12 }} /> : null}
            {angLoad.state.kind === 'error' ? <Message art="offline" text={S.needsNet} retry={angLoad.retry} /> : null}
            {angLoad.state.kind === 'done' ? angLoad.state.shabads.map((r) => <ShabadRow key={r.id} r={r} onPress={() => open(r)} />) : null}
          </View>
        ) : null}

        {mode === 'raag' ? (
          <View style={{ marginTop: 12 }}>
            <Text style={[typo('small', S.raagHelp), { color: t.sub, marginBottom: 8 }]}>{S.raagHelp}</Text>
            <Dropdown
              label={S.byRaag}
              placeholder={S.byRaag}
              value={raag ?? 0}
              choices={[{ value: 0, label: S.raagAll }, ...RAAGS.map((r) => ({ value: r.id, label: raagIn(lang, r), detail: S.raagAngs(r.from, r.to), keywords: `${r.gurmukhi} ${r.english}` }))]}
              onChange={(id) => setRaag(id || null)}
            />
            {chosenRaag ? (
              <View style={{ marginTop: 12, padding: 12, borderRadius: radius.chip, backgroundColor: t.sand }}>
                {lang === 'pa' ? null : <Text style={[typo('bodyStrong', raagIn(lang, chosenRaag)), { color: t.ink }]}>{raagIn(lang, chosenRaag)}</Text>}
                <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 16, lineHeight: GURMUKHI_LINE(16), color: t.ink }}>{joinClosingMarks(chosenRaag.gurmukhi)}</Text>
                <Text style={[typo('small', S.byAng), { color: t.ink }]}>{S.raagAngs(chosenRaag.from, chosenRaag.to)}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 10 }}>
                  <Button title={S.ang(chosenRaag.from)} icon="book" onPress={() => { goAng(chosenRaag.from); setMode('ang'); }} />
                  <Button title={S.byLetters} tone="ghost" icon="search" onPress={() => setMode('letters')} />
                </View>
              </View>
            ) : null}
          </View>
        ) : null}

        <KirtanShabads />

        <SectionTitle title={beside(lang, S.recent, PA.recent)} action={st.recent.length ? S.clearRecent : undefined} onAction={() => { const old = st.recent; update(clearRecent); undo.offer(S.recentCleared, () => update((s) => restoreRecent(s, old))); }} />
        {undo.bar}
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
  const { S, lang } = usePothiWords();
  const { state, retry } = useKirtanList();
  const [source, setSource] = useState<string | null>(null);
  const [shown, setShown] = useState(KIRTAN_SHOWN);
  if (state.kind === 'done' && !state.list.shabads.length) return null;
  const list = state.kind === 'done' ? filterKirtan(state.list.shabads, source) : [];
  const pick = (s: string | null) => { setSource(s); setShown(KIRTAN_SHOWN); };
  return (
    <View>
      <SectionTitle title={S.withKirtan} />
      <Text style={[typo('small', S.withKirtanHelp), { color: t.sub, marginBottom: 8 }]}>{S.withKirtanHelp}</Text>
      {state.kind === 'loading' ? <ActivityIndicator color={t.icon} style={{ marginTop: 8 }} /> : null}
      {state.kind === 'error' ? <Message art="offline" text={S.kirtanListError} retry={retry} /> : null}
      {state.kind === 'done' ? (
        <>
          {state.list.sources.length && needsDropdown(state.list.sources.length + 1) ? (
            <Dropdown
              style={{ marginBottom: 6 }}
              label={S.withKirtan}
              value={source ?? ''}
              choices={[{ value: '', label: `${S.allSources} (${state.list.shabads.length})` }, ...state.list.sources.map((x) => ({ value: x.code, label: `${sourceIn(lang, x.code, x.label)} (${x.count})` }))]}
              onChange={(code) => pick(code || null)}
            />
          ) : state.list.sources.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 6 }} accessibilityRole="radiogroup">
              <Pill label={`${S.allSources} (${state.list.shabads.length})`} active={!source} onPress={() => pick(null)} />
              {state.list.sources.map((x) => <Pill key={x.code} label={`${sourceIn(lang, x.code, x.label)} (${x.count})`} active={source === x.code} onPress={() => pick(x.code)} />)}
            </View>
          ) : null}
          {list.slice(0, shown).map((r) => (
            <ShabadRow key={r.id} r={r} onPress={() => open(r)} detail={[sourceIn(lang, r.source, r.sourceLabel), S.tracksCount(r.tracks)].filter(Boolean).join(' · ')} />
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
  const { S } = usePothiWords();
  if (found.kind === 'idle') return null;
  if (found.kind === 'loading') return <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 12 }}><ActivityIndicator color={t.icon} /><Text style={[typo('body', S.searching), { color: t.sub }]}>{S.searching}</Text></View>;
  if (found.kind === 'error') return <Message art={found.offline ? 'offline' : 'search'} text={found.offline ? S.needsNet : S.noHits} retry={retry} />;
  if (!found.hits.length) return <Message art="search" text={S.noHits} />;
  return (
    <View>
      <Text style={[typo('small', S.offlineHits), { color: t.sub }]} accessibilityLiveRegion="polite">{found.fromPhone ? S.offlineHits : S.results(found.total)}</Text>
      <LanguageChooser style={{ marginTop: 8 }} />
      {found.hits.map((h, i) => <ShabadRow key={`${h.id}:${i}`} r={h} line={h.line} aids={h.aids} onPress={() => open(h)} />)}
      {found.page < found.pages && !found.fromPhone ? (
        found.more === 'loading' ? <ActivityIndicator color={t.icon} style={{ marginTop: 12 }} /> : <Button title={found.more === 'error' ? S.retry : S.more} tone="ghost" onPress={more} style={{ marginTop: 10 }} />
      ) : null}
    </View>
  );
}
