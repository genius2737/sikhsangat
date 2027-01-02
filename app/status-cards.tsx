import { tr as quoteTr } from '@/dailyquote/logic';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Platform, Text, useWindowDimensions, View } from 'react-native';
import { Dropdown } from '@/dropdown/Dropdown';
import { tell } from '@/ask';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, Card, P, radius, Screen, SectionTitle, type, typo, useTheme } from '@/ui';
import { API_URL, useContent } from '@/content';
import { useEvents, useNow } from '@/calendar/hooks';
import { TextBox } from '@/keyboard/Keyboard';
import { askedDay, LANGS, LANG_NAMES, type Lang } from '@/dailyhukamnama/logic';
import { fullShabad } from '@/dailyquote/alone';
import { usePangtiRule } from '@/dailyquote/useRule';
import { loadCard, type Loaded } from '@/statuscards/source';
import { forgetMeaning } from '@/statuscards/handoff';
import { canShareHere, saveCard, shareCard } from '@/statuscards/output';
import {
  CARD_W, DEFAULT_PREFS, OWN, LAYOUTS, MAX_NAME, NAME_KEY, SOURCES, THEMES, cardFile, angsOf, cardSvg, cleanName, cleanPhoto, cleanPrefs, dayOccasion, fits, heightOf, labelFor,
  mayNotStandAlone, meaningFits, meaningsOf, occasions, photoUri, tr, whenWords, type MeaningPick, type Prefs,
} from '@/statuscards/logic';
import { ChooseLines } from '@/statuscards/ChooseLines';
import { useChromeLang } from '@/chrome/useChrome';

// Status share cards (feat_status_cards): one to four Gurbani lines from BaniDB, with their Ang, as a plain picture for a status
// or a message. It opens with the closing lines of today's Hukamnama (src/statuscards/closing.ts); ?date= opens an earlier day's
// and ?own=1 the line pressed on a page of Gurbani. Any other lines can be chosen. Cards for today, the next Gurpurab and Shaheedi day of the Calendar, Shukrana, Sukh and Dukh Bhanjan. The person
// may add their name and a photo they pick; the photo is not kept. Share opens the share sheet, Save writes the picture.
// BaniDB lacks some meanings in Punjabi or Hindi: the English one then stands on the card, and the page says so.

export default function StatusCards() {
  const t = useTheme();
  const { on } = useContent();
  const enabled = on('status_cards');
  const events = useEvents();
  const { width } = useWindowDimensions();
  // The app language until a language is chosen here (docs/DESIGN-RULES.md, Language); a colour or a name saved does not fix it.
  const app = useChromeLang();
  const [kept, setPrefsState] = useState<Prefs | null>(null);
  const prefs = useMemo<Prefs>(() => (kept?.own ? kept : { ...(kept ?? DEFAULT_PREFS), lang: app }), [kept, app]);
  const asked = useLocalSearchParams<{ date?: string; own?: string }>();
  const date = askedDay(asked.date), own = asked.own === '1';
  const [pick, setPick] = useState('');
  const [variant, setVariant] = useState(0);
  const [loaded, setLoaded] = useState<Loaded>(null);
  const [picked, setPicked] = useState(false);
  const [chosen, setChosen] = useState<{ id: string; at: number[] } | null>(null); // the person's own lines, of the text they are from
  const [choosing, setChoosing] = useState(false);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [photo, setPhoto] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const ask = useRef(0);
  const rule = usePangtiRule();
  const lang: Lang = prefs.lang;

  useEffect(() => { AsyncStorage.getItem(NAME_KEY).then((s) => { if (s) setPrefsState(cleanPrefs(s)); }).catch(() => {}); }, []);
  const setPrefs = useCallback((p: Prefs) => { setPrefsState(p); AsyncStorage.setItem(NAME_KEY, JSON.stringify(p)).catch(() => {}); }, []);

  const now = useNow(); // read again when the page is seen again and at midnight, so "tomorrow" becomes "today"
  const day = now.toDateString();
  const list = useMemo(() => [...(own ? [OWN] : []), ...(date ? [dayOccasion(date)] : []), ...occasions(events, now)], [events, day, own, date]); // eslint-disable-line react-hooks/exhaustive-deps
  const current = list.find((o) => o.key === pick) ?? list[0];
  const serverDay = on('daily_hukamnama');

  const load = useCallback(() => {
    if (!enabled) return;
    const mine = ++ask.current;
    setState('loading'); setNote('');
    loadCard(current, lang, variant, serverDay, rule, (r) => { if (mine === ask.current) { setLoaded(r); setState('ready'); } })
      .then((r) => { if (mine === ask.current) { setLoaded(r); setState('ready'); } })
      .catch(() => { if (mine === ask.current) { setLoaded(null); setState('failed'); } });
  }, [enabled, current, lang, variant, serverDay, rule, day]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(load, [load]);

  if (!enabled) return <Screen><Stack.Screen options={{ title: tr('title', lang) }} /><Card><P>{tr('off', lang)}</P></Card></Screen>;

  // The card as the person sees it and as it will be shared: the same picture.
  const at = loaded ? (chosen?.id === loaded.id ? chosen.at : loaded.start) : [];
  const lines = loaded ? at.map((i) => loaded.lines[i]) : [];
  // A line brought from a page of Gurbani comes with the meaning chosen there, until another is chosen here.
  const meaning = (!picked && loaded?.meaning) || prefs.meaning;
  const said = meaningsOf(lines, meaning);
  const content = loaded ? { ...loaded.words, lines: lines.map((l) => l.gurmukhi), meaning: said.text, ang: angsOf(lines) } : null;
  const atStart = !!loaded && at.join() === loaded.start.join();
  // Always a way to the whole shabad or bani the line is from (src/dailyquote/alone.ts), also when no line was offered.
  const src = SOURCES[current.kind];
  const bani = src.type === 'bani' ? { id: src.id, name: src.name } : null;
  const back = current.kind === 'own'; // its text is the page before this one
  const day0 = current.date ? { pathname: '/hukamnama', params: { date: current.date } } : null;
  const whole = back ? null : day0 ?? fullShabad({ bani, ang: lines[0]?.ang ?? null }, on, !!API_URL);
  const readWhole = whole ? <Button title={tr(bani ? 'fullBani' : 'fullShabad', lang)} icon="book" tone="ghost" onPress={() => router.push(whole as never)} /> : null;
  // What keeps these lines from being a picture, said in place of the picture; the list of lines says it too.
  const stop = !loaded || !content ? '' : mayNotStandAlone(loaded.lines, at, rule) ? tr('notAlone', lang)
    : fits(content.lines, prefs.layout, !!photo) ? '' : tr(photo && fits(content.lines, prefs.layout, false) ? 'tooLongPhoto' : 'tooLong', lang);
  const svg = content && !stop ? cardSvg(content, prefs.theme, prefs.layout, { name: prefs.name, photo }) : '';
  const shown = Math.min(width - 40, 420);

  const choosePhoto = async () => {
    setNote('');
    try {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.35, base64: true });
      if (r.canceled) return;
      const a = r.assets[0];
      const uri = a?.base64 ? cleanPhoto(photoUri(a.base64, a.mimeType)) : null;
      if (uri) setPhoto(uri); else setNote(tr('photoBad', lang));
    } catch { setNote(tr('photoBad', lang)); }
  };

  const run = async (what: 'share' | 'save') => {
    if (!svg || busy) return;
    setBusy(true); setNote('');
    try {
      const name = cardFile(current.kind);
      if (what === 'share') await shareCard(svg, name, tr('title', lang));
      else if ((await saveCard(svg, name)) === 'saved') setNote(tr('saved', lang));
    } catch (e) {
      // A person closing the share sheet is not a failure.
      if (!/cancel|dismiss|abort/i.test(String((e as Error)?.message ?? e))) tell(tr(what === 'save' ? 'saveFailed' : 'imageFailed', lang));
    } finally { setBusy(false); }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: tr('title', lang) }} />
      <P>{tr('intro', lang)}</P>

      <Dropdown style={{ marginTop: 12 }} label={tr('occasion', lang)} value={current.key} onChange={(k) => { setPick(k); setVariant(0); setChosen(null); }}
        choices={list.map((o) => ({ value: o.key, label: labelFor(o, lang), detail: o.days !== null ? whenWords(o.days, lang) : undefined }))} />

      {state === 'loading' ? <ActivityIndicator style={{ marginTop: 32 }} color={t.icon} accessibilityLabel={tr('loading', lang)} /> : null}
      {state === 'failed' ? (
        <Card style={{ marginTop: 16 }}>
          <Text style={[typo('body', tr('failed', lang)), { color: t.ink }]}>{tr('failed', lang)}</Text>
          <View style={{ flexDirection: 'row', marginTop: 12 }}><Button title={tr('retry', lang)} icon="refresh" onPress={load} /></View>
        </Card>
      ) : null}
      {state === 'ready' && !loaded ? <Card style={{ marginTop: 16 }}><P>{tr(current.kind === 'own' ? 'noLines' : 'empty', lang)}</P>{readWhole ? <View style={{ flexDirection: 'row', marginTop: 12 }}>{readWhole}</View> : null}</Card> : null}

      {content && loaded ? (
        <>
          {stop ? <Card style={{ marginTop: 16 }}><Text style={[typo('body', stop), { color: t.ink }]} accessibilityLiveRegion="polite">{stop}</Text></Card> : (
            <View style={{ marginTop: 16, alignItems: 'center' }} accessible accessibilityLabel={`${content.lines.join(' ')} ${content.ang ? `${content.angWord} ${content.ang}.` : ''} ${content.source}`}>
              {/* The edge is of this page only: a paper card on the paper page had none. */}
              <View style={{ borderWidth: 1, borderColor: t.line }}><SvgXml xml={svg} width={shown - 2} height={Math.round(((shown - 2) * heightOf(svg)) / CARD_W)} /></View>
            </View>
          )}
          {loaded.older ? <Text style={[typo('small', tr('dayNote', lang)), { color: t.ink, marginTop: 8 }]} accessibilityLiveRegion="polite">{tr('dayNote', lang)}</Text> : null}
          {loaded.closing && atStart ? <Text style={[typo('small', tr('closing', lang)), { color: t.sub, marginTop: 8 }]}>{tr('closing', lang)}</Text> : null}
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            {canShareHere() ? <Button title={tr('share', lang)} icon="share-outline" onPress={() => run('share')} disabled={busy || !svg} /> : null}
            <Button title={tr(Platform.OS === 'web' ? 'save' : 'saveFolder', lang)} icon="download" tone={canShareHere() ? 'ghost' : undefined} onPress={() => run('save')} disabled={busy || !svg} />
            <Button title={tr('choose', lang)} icon="list" tone="ghost" onPress={() => { setNote(''); setChoosing(true); }} />
            {/* With one line to offer there is no other to show, and the button would do nothing. */}
            {loaded.of > 1 ? <Button title={tr('another', lang)} icon="refresh" tone="ghost" onPress={() => { setChosen(null); setVariant(variant + 1); }} disabled={busy} /> : null}
          </View>
          {note ? <Text style={[typo('small', note), { color: t.ink, marginTop: 10 }]} accessibilityLiveRegion="polite">{note}</Text> : null}
          {stop || meaningFits(content, prefs.layout, !!photo) ? null : <Text style={[typo('small', tr('meaningLong', lang)), { color: t.ink, marginTop: 10 }]} accessibilityLiveRegion="polite">{tr('meaningLong', lang)}</Text>}
          {meaning !== 'none' && said.text.length && said.lang !== meaning ? <Text style={[typo('small', quoteTr('meaningMissing', lang)), { color: t.ink, marginTop: 10 }]} accessibilityLiveRegion="polite">{quoteTr('meaningMissing', lang)}</Text> : null}
          {choosing ? <ChooseLines lines={loaded.lines} chosen={at} lang={lang} note={stop} onChange={(x) => setChosen({ id: loaded.id, at: x })} onBack={loaded.closing && !atStart ? () => setChosen(null) : undefined} onClose={() => setChoosing(false)} /> : null}
        </>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
        <Dropdown style={{ flex: 1, minWidth: 150 }} label={tr('meaning', lang)} value={meaning} choices={(['none', ...LANGS] as MeaningPick[]).map((m) => ({ value: m, label: m === 'none' ? tr('noMeaning', lang) : LANG_NAMES[m] }))} onChange={(m) => { setPicked(true); forgetMeaning(); setPrefs({ ...prefs, meaning: m }); }} />
        <Dropdown style={{ flex: 1, minWidth: 150 }} label={tr('colour', lang)} value={prefs.theme} choices={THEMES.map((th) => ({ value: th.id, label: th.name[lang] }))} onChange={(theme) => setPrefs({ ...prefs, theme })} />
        <Dropdown style={{ flex: 1, minWidth: 150 }} label={tr('layout', lang)} value={prefs.layout} choices={LAYOUTS.map((l) => ({ value: l.id, label: l.name[lang] }))} onChange={(layout) => setPrefs({ ...prefs, layout })} />
        <Dropdown style={{ flex: 1, minWidth: 150 }} label={tr('language', lang)} value={lang} choices={LANGS.map((l) => ({ value: l, label: LANG_NAMES[l] }))} onChange={(l) => setPrefs({ ...prefs, lang: l, own: true })} />
      </View>
      {content && readWhole ? <View style={{ flexDirection: 'row', marginTop: 10 }}>{readWhole}</View> : null}
      <SectionTitle title={tr('yourName', lang)} />
      <TextBox
        value={prefs.name}
        onChangeText={(v) => setPrefs({ ...prefs, name: v.slice(0, MAX_NAME) })}
        onBlur={() => setPrefs({ ...prefs, name: cleanName(prefs.name) })}
        accessibilityLabel={tr('yourName', lang)}
        placeholder={tr('namePlaceholder', lang)}
        placeholderTextColor={t.sub}
        maxLength={MAX_NAME}
        autoCorrect={false}
        style={{ minHeight: 48, borderWidth: 1, borderColor: t.line, borderRadius: radius.field, paddingHorizontal: 14, color: t.ink, fontFamily: typo('body', prefs.name || tr('namePlaceholder', lang)).fontFamily, fontSize: 18 }}
      />

      <SectionTitle title={tr('photo', lang)} />
      <Card>
        {photo ? <Image source={{ uri: photo }} style={{ width: 96, height: 96, borderRadius: radius.round, marginBottom: 12 }} accessibilityIgnoresInvertColors accessibilityLabel={tr('photo', lang)} /> : null}
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <Button title={tr('photoPick', lang)} icon="image" tone="ghost" onPress={choosePhoto} />
          {photo ? <Button title={tr('photoRemove', lang)} tone="ghost" onPress={() => setPhoto(null)} /> : null}
        </View>
        <Text style={[typo('small', tr('photoNote', lang)), { color: t.ink, marginTop: 10 }]}>{tr('photoNote', lang)}</Text>
      </Card>
      <Text style={[typo('small', tr('care', lang)), { color: t.sub, marginTop: 12 }]}>{tr('care', lang)}</Text>
    </Screen>
  );
}
