import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, ScrollView, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { ArchCrown } from '@/art/ornament';
import { Fold } from '@/reader/Fold';
import { AngSlider } from '@/sggs/AngSlider';
import { useVyakhyaSaved } from '@/vyakhya/store';
import { router, Stack, useLocalSearchParams, useNavigation } from 'expo-router';
import { StackBack } from '@/StackBack';
import { Reader } from '@/Reader';
import type { SearchHit } from '@/api/banidb';
import { useApp } from '@/store';
import { savePosition } from '@/readerState';
import { isAngSaved, loadAng, markNoteSeen, prefetchAng, setLastAng, useSggsState } from '@/sggsState';
import { LAST_ANG, angBack, angMove, angParam, lineParam, menuUnder } from '@/sggs/ang';
import { StateNote } from '@/page/parts';
import { dateLocale, useChrome, useChromeLang, useHeaderTitle } from '@/chrome/useChrome';
import { localDate } from '@/chrome/dates';
import { AngField, AngNavigator } from '@/sggs/AngNavigator';
import { FirstLetterSearch } from '@/sggs/Search';
import { SUBJECTS } from '@/sggs/subjects';
import { Dropdown } from '@/dropdown/Dropdown';
import { ShabadSearch } from '@/sggs/ShabadSearch';
import { RespectNote } from '@/sggs/RespectNote';
import { Button, GText, ListGroup, ListItem, Pill, Row, SectionTitle, radius, typo, useTheme, column } from '@/ui';
import { angTopic } from '@/vyakhya/logic';
import { RAGAS } from '@/kirtanlibrary/logic';
import { said } from '@/discover/logic';
import { VyakhyaPanel } from '@/vyakhya/Panel';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { useContent } from '@/content';
import { useSehajTracks } from '@/sehajpaath/lazyTracks';
import { useSehajHave } from '@/sehajpaath/have';
import { onServer } from '@/sehajpaath/logic';
import { TITLE as SEHAJ_TITLE } from '@/sehajpaath/logic';
import { FeatureGate } from '@/page/WayOn';
import { useTextScale } from '@/display/lines';
import { LARGE_TEXT } from '@/display/logic';

// "Last read today" or "Last read 3 Dec" in the app language (the date in the phone's own form while it is English).
const lastRead = (ms: number, ct: ReturnType<typeof useChrome>, lang: string) => {
  const d = new Date(ms);
  return d.toDateString() === new Date().toDateString()
    ? ct('Last read today')
    : ct('Last read {date}', { date: localDate(d, dateLocale(lang), { day: 'numeric', month: 'short' }) });
};

// Guru Granth Sahib by Ang. Opens on an index (continue, jump, search, bookmarks) unless a link names an Ang: /sggs?ang=700.
// Behind feat_sggs, like its tiles: an address, a saved item or a reminder cannot open it while it is off.
export default function SggsGated() {
  return <FeatureGate flag="sggs" title="Guru Granth Sahib"><Sggs /></FeatureGate>;
}

function Sggs() {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const header = useHeaderTitle();
  const { state } = useApp();
  const { on } = useContent();
  const { state: ss, ready } = useSggsState();
  const { saved: vy } = useVyakhyaSaved();
  const params = useLocalSearchParams<{ ang?: string | string[]; line?: string | string[] }>();
  // A link with the parameter twice gives an array; angParam takes the first (parseAng alone expects text).
  const linkedAng = angParam(params.ang);
  // A Search result names its line too: the Ang opens at that line, as a result found on this screen does.
  const linkedLine = linkedAng ? lineParam(params.line) : null;
  // The address says which Ang is open (M10), so it can be shared, reloaded and gone back from.
  const ang = linkedAng;
  const navigation = useNavigation();
  const under = () => { const s = navigation.getState?.(); return s ? (s.routes as { name: string; params?: unknown }[])[s.index - 1] : undefined; };
  const showMenu = () => router.setParams({ ang: undefined, line: undefined });
  const setAng = (n: number | null) => {
    if (n == null) { if (menuUnder(under())) router.back(); else showMenu(); return; }
    if (angMove(ang) === 'push') router.push({ pathname: '/sggs', params: { ang: String(n) } });
    else router.setParams({ ang: String(n), line: undefined });
  };
  const goBack = () => { if (ang != null && angBack(under()) === 'angs') showMenu(); else router.back(); };
  const backRef = useRef(goBack);
  backRef.current = goBack;
  // The recordings of Sehaj Paath that are on the server, for the row on the index.
  const { have } = useSehajHave(on('sehaj'));
  const recordings = onServer(useSehajTracks(on('sehaj')), have);
  const large = useTextScale() >= LARGE_TEXT; // there the Index button keeps only its icon
  const [placing, setPlacing] = useState(!!linkedLine);
  const [subject, setSubject] = useState<string | null>(null);
  const opening = useRef(false);

  // The line's position is saved first, and the Reader resumes there. A line not on that Ang changes nothing.
  const placeAt = async (a: number, id: string) => {
    try {
      const verses = await loadAng(a);
      const i = verses.findIndex((v) => v.id === id);
      if (i >= 0) savePosition('ang:' + a, { verse: i, ratio: 0, y: 0, of: verses.length, seen: '' });
    } catch {} // the Reader shows the error and a Retry button
  };
  useEffect(() => {
    if (!linkedAng || !linkedLine) return;
    let live = true;
    setPlacing(true);
    placeAt(linkedAng, linkedLine).finally(() => { if (live) setPlacing(false); });
    return () => { live = false; };
  }, [linkedAng, linkedLine]); // eslint-disable-line react-hooks/exhaustive-deps

  // Android's Back does what the arrow does: to the Ang menu, or to the screen the Ang was opened from. Set up once per
  // reading, not again for each Ang: Android asks the newest handler first, so one added again on Next or the slider
  // came before the Reader's own (reading options, Sections pane) and Back left for the index with them still open.
  const reading = ang != null;
  useEffect(() => {
    if (!reading) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (!navigation.isFocused()) return false; backRef.current(); return true; });
    return () => sub.remove();
  }, [reading]);

  // A search result opens its Ang at that line: the line's position is saved first, and the Reader resumes there.
  // A hit with no Ang (some search results have none) does nothing.
  const openHit = async (h: { id: SearchHit['id']; ang: SearchHit['ang'] | null }) => {
    if (h.ang == null || opening.current) return;
    opening.current = true;
    await placeAt(h.ang, h.id);
    opening.current = false;
    setAng(h.ang);
  };

  const note = <RespectNote visible={ready && !ss.noteSeen} onClose={markNoteSeen} />;

  // Until the linked line's place is saved: the Reader would otherwise open at the old place and stay there.
  if (ang != null && placing && ang === linkedAng) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        <Stack.Screen options={{ title: ct('Ang {n}', { n: ang }), headerLeft: () => <StackBack onPress={() => backRef.current()} /> }} />
        {note}
        <StateNote kind="loading" body={ct('Loading…')} />
      </View>
    );
  }

  if (ang != null) {
    const where = ct(isAngSaved(ss, ang) ? 'Ang {n} of {total} · saved for offline' : 'Ang {n} of {total}', { n: ang, total: LAST_ANG });
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        <Stack.Screen options={{ title: ct('Ang {n}', { n: ang }), headerLeft: () => <StackBack onPress={() => backRef.current()} /> }} />
        {note}
        <AngNavigator
          ang={ang}
          onGo={setAng}
          right={<Pill label={large ? '' : ct('Index')} icon="list" accessibilityLabel={ct('Search and index')} onPress={() => setAng(null)} />}
        />
        <Reader
          id={'ang:' + ang}
          place={{ granth: 'G', ang }} // its recordings: the Sehaj Paath of this Ang in the player, official pages above the text
          load={() => loadAng(ang).then((v) => { setLastAng(ang); prefetchAng(ang + 1); return v; })}
          header={
            <>
              <Text style={[typo('small', where), { color: t.sub, textAlign: 'center', marginBottom: 16 }]}>{where}</Text>
              {on('vyakhya') ? (
                <Fold key={ang} label={ct('Vyakhya')} startOpen={vy.mode === 'vyakhya'}>
                  {/* Vyakhya (feat_vyakhya, off by default): Path only / Path with vyakhya for this Ang. */}
                  <VyakhyaPanel topic={angTopic(ang)} ang={ang} inReader />
                </Fold>
              ) : null}
            </>
          }
          footer={
            <>
              {ang < LAST_ANG ? <Button title={ct('Next: Ang {n}', { n: ang + 1 })} tone="accent" icon="arrow-forward" style={{ marginTop: 24 }} onPress={() => setAng(ang + 1)} /> : null}
              <FeedbackLink screen="ang" />
            </>
          }
          panel={<AngSlider value={ang} onChange={(n) => n !== ang && setAng(n)} />}
        />
      </View>
    );
  }

  const bookmarks = state.favorites
    .filter((k) => /^ang:\d+$/.test(k))
    .map((k) => Number(k.slice(4)))
    .sort((a, b) => a - b);
  const readBy = ct('Read by Ang, 1 to {last}.', { last: LAST_ANG });
  const begin = ready && ss.lastAng ? ct('Continue from Ang {n}', { n: ss.lastAng }) : ct('Begin at Ang 1');
  const last = ready && ss.lastAng && ss.lastAt ? lastRead(ss.lastAt, ct, lang) : '';
  const withWord = subject ? ct('Lines with the word {word}, in the order of the Angs. Press a line to open it.', { word: subject }) : '';
  const bookmarkHint = ct('Tap Save while reading an Ang and you will find it here.');

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ ...column, padding: 20, paddingTop: 8, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: header('Guru Granth Sahib') }} />
      {note}
      <ArchCrown style={{ maxWidth: 360, alignSelf: 'center' }} />
      <GText size={26} bold style={{ textAlign: 'center' }}>ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ</GText>
      <Text style={[typo('body', readBy), { color: t.sub, textAlign: 'center', marginBottom: 14 }]}>{readBy}</Text>

      {/* One thing to do now: go back to where you were, or begin. */}
      <Pressable
        onPress={() => setAng(ready && ss.lastAng ? ss.lastAng : 1)}
        accessibilityRole="button"
        accessibilityLabel={begin}
        style={({ pressed }) => ({ minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.card, backgroundColor: t.sand, opacity: pressed ? 0.8 : 1 })}
      >
        <View style={{ flex: 1 }}>
          <Text style={[typo('title', begin), { color: t.ink }]}>{begin}</Text>
          {last ? <Text style={[typo('small', last), { color: t.ink }]}>{last}</Text> : null}
        </View>
        <Icon name="arrow-forward" size={24} color={t.ink} />
      </Pressable>

      {on('sehaj') && recordings.length ? (
        <View style={{ marginTop: 16 }}>
          <ListGroup>
            <ListItem icon="headset" label={SEHAJ_TITLE} onPress={() => router.push('/sehaj-paath')} />
          </ListGroup>
        </View>
      ) : null}

      {/* feat_search_firstletter (off by default): one box for first letters, a word or an Ang number replaces the two below. */}
      {on('search_firstletter') ? (
        <>
          <SectionTitle title={ct('Find a shabad')} />
          <ShabadSearch onOpen={openHit} onAng={setAng} />
        </>
      ) : (
        <>
          <SectionTitle title={ct('Go to an Ang')} />
          <AngField onGo={setAng} />

          <SectionTitle title={ct('Search by first letters')} />
          <FirstLetterSearch onOpen={openHit} />
        </>
      )}

      {/* Shabads by subject (src/sggs/subjects.ts): the lines that have the subject's word, from BaniDB's search. */}
      <SectionTitle title={ct('Shabads by subject')} />
      <Dropdown label={ct('Subject')} value={subject} placeholder={ct('Choose a subject')} onChange={setSubject}
        choices={SUBJECTS.map((x) => ({ value: x.word, label: x.name[lang], detail: x.word }))} />
      {subject ? (
        <View style={{ marginTop: 8 }}>
          <Text style={[typo('small', withWord), { color: t.sub }]}>{withWord}</Text>
          <ShabadSearch key={subject} word={subject} onOpen={openHit} onAng={setAng} />
        </View>
      ) : null}

      {/* The 31 raags in the order of Guru Granth Sahib Ji, each with its Angs (BaniDB's own list): one tap opens the first of them. */}
      <Fold label={ct('Raags and their Angs')} style={{ marginTop: 24 }}>
        <ListGroup>
          {RAGAS.map((r) => (
            <ListItem key={r.id} label={said(r, lang)} detail={ct('Ang {from} to {to}', { from: r.start, to: r.end })} onPress={() => setAng(r.start)} />
          ))}
        </ListGroup>
      </Fold>

      <SectionTitle title={ct('Saved Angs')} />
      {bookmarks.length ? (
        <Row>{bookmarks.map((n) => <Pill key={n} label={ct('Ang {n}', { n })} icon="bookmark" onPress={() => setAng(n)} />)}</Row>
      ) : (
        <Text style={[typo('small', bookmarkHint), { color: t.sub }]}>{bookmarkHint}</Text>
      )}

      <FeedbackLink screen="sggs" />
    </ScrollView>
  );
}
