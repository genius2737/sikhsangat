import { tr as quoteTr } from '@/dailyquote/logic';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Platform, Text, useWindowDimensions, View } from 'react-native';
import { Dropdown } from '@/dropdown/Dropdown';
import { tell } from '@/ask';
import { router, Stack } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, Card, P, Pill, radius, Screen, SectionTitle, type, typo, useTheme } from '@/ui';
import { API_URL, useContent } from '@/content';
import { useEvents, useNow } from '@/calendar/hooks';
import { TextBox } from '@/keyboard/Keyboard';
import { LANGS, LANG_NAMES, type Lang } from '@/dailyhukamnama/logic';
import { fullShabad } from '@/dailyquote/alone';
import { usePangtiRule } from '@/dailyquote/useRule';
import { loadCard, type Loaded } from '@/statuscards/source';
import { canShareHere, saveCard, shareCard } from '@/statuscards/output';
import {
  CARD_H, CARD_W, DEFAULT_PREFS, LAYOUTS, MAX_NAME, NAME_KEY, SOURCES, THEMES, cardFile, cardSvg, cleanName, cleanPhoto, cleanPrefs, labelFor,
  meaningFits, occasions, photoUri, tr, whenWords, type Prefs,
} from '@/statuscards/logic';
import { useChromeLang } from '@/chrome/useChrome';

// Status share cards (feat_status_cards): one Gurbani line from BaniDB, with its Ang, as a plain picture for a status or a
// message. Cards for today, the next Gurpurab and Shaheedi day of the Calendar, Shukrana, Sukh and Dukh Bhanjan. The person
// may add their name and a photo they pick; the photo is not kept. Share opens the share sheet, Save writes the picture.
// BaniDB lacks some meanings in Punjabi or Hindi: the English one then stands on the card, and the page says so.
const inLang = (s: string, lang: Lang) => lang === 'en' || (lang === 'pa' ? /[\u0A00-\u0A7F]/ : /[\u0900-\u097F]/).test(s);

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
  const [pick, setPick] = useState('today');
  const [variant, setVariant] = useState(0);
  const [loaded, setLoaded] = useState<Loaded>(null);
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
  const list = useMemo(() => occasions(events, now), [events, day]); // eslint-disable-line react-hooks/exhaustive-deps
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
  const content = loaded ? { ...loaded.content, meaning: prefs.meaning ? loaded.content.meaning : '' } : null;
  // Always a way to the whole shabad or bani the line is from (src/dailyquote/alone.ts), also when no line was offered.
  const src = SOURCES[current.kind];
  const bani = src.type === 'bani' ? { id: src.id, name: src.name } : null;
  const whole = fullShabad({ bani, ang: loaded?.content.ang ?? null }, on, !!API_URL);
  const readWhole = whole ? <Button title={tr(bani ? 'fullBani' : 'fullShabad', lang)} icon="book" tone="ghost" onPress={() => router.push(whole as never)} /> : null;
  const svg = content ? cardSvg(content, prefs.theme, prefs.layout, { name: prefs.name, photo }) : '';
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

      <Dropdown label={tr('occasion', lang)} value={current.key} onChange={(k) => { setPick(k); setVariant(0); }}
        choices={list.map((o) => ({ value: o.key, label: labelFor(o, lang), detail: o.days !== null ? whenWords(o.days, lang) : undefined }))} />

      {state === 'loading' ? <ActivityIndicator style={{ marginTop: 32 }} color={t.icon} accessibilityLabel={tr('loading', lang)} /> : null}
      {state === 'failed' ? (
        <Card style={{ marginTop: 16 }}>
          <Text style={[typo('body', tr('failed', lang)), { color: t.ink }]}>{tr('failed', lang)}</Text>
          <View style={{ flexDirection: 'row', marginTop: 12 }}><Button title={tr('retry', lang)} icon="refresh" onPress={load} /></View>
        </Card>
      ) : null}
      {state === 'ready' && !loaded ? <Card style={{ marginTop: 16 }}><P>{tr('empty', lang)}</P>{readWhole ? <View style={{ flexDirection: 'row', marginTop: 12 }}>{readWhole}</View> : null}</Card> : null}

      {content ? (
        <>
          <View style={{ marginTop: 16, alignItems: 'center' }} accessible accessibilityLabel={`${content.gurmukhi}. ${content.ang ? `${content.angWord} ${content.ang}.` : ''} ${content.source}`}>
            <SvgXml xml={svg} width={shown} height={Math.round((shown * CARD_H) / CARD_W)} />
          </View>
          {loaded?.older ? <Text style={[typo('small', tr('dayNote', lang)), { color: t.ink, marginTop: 8 }]} accessibilityLiveRegion="polite">{tr('dayNote', lang)}</Text> : null}
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
            {canShareHere() ? <Button title={tr('share', lang)} icon="share-outline" onPress={() => run('share')} disabled={busy} /> : null}
            <Button title={tr(Platform.OS === 'web' ? 'save' : 'saveFolder', lang)} icon="download" tone="ghost" onPress={() => run('save')} disabled={busy} />
            {/* With one line to offer there is no other to show, and the button would do nothing. */}
            {(loaded?.of ?? 0) > 1 ? <Button title={tr('another', lang)} icon="refresh" tone="ghost" onPress={() => setVariant(variant + 1)} disabled={busy} /> : null}
          </View>
          {meaningFits(content, prefs.layout, !!photo) ? null : <Text style={[typo('small', tr('meaningLong', lang)), { color: t.ink, marginTop: 10 }]} accessibilityLiveRegion="polite">{tr('meaningLong', lang)}</Text>}
          {content.meaning && !inLang(content.meaning, lang) ? <Text style={[typo('small', quoteTr('meaningMissing', lang)), { color: t.ink, marginTop: 10 }]} accessibilityLiveRegion="polite">{quoteTr('meaningMissing', lang)}</Text> : null}
          {readWhole ? <View style={{ flexDirection: 'row', marginTop: 10 }}>{readWhole}</View> : null}
          {note ? <Text style={[typo('small', note), { color: t.ink, marginTop: 10 }]} accessibilityLiveRegion="polite">{note}</Text> : null}
          <Text style={[typo('small', tr('care', lang)), { color: t.sub, marginTop: 4 }]}>{tr('care', lang)}</Text>
        </>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
        <Dropdown style={{ flex: 1, minWidth: 150 }} label={tr('colour', lang)} value={prefs.theme} choices={THEMES.map((th) => ({ value: th.id, label: th.name[lang] }))} onChange={(theme) => setPrefs({ ...prefs, theme })} />
        <Dropdown style={{ flex: 1, minWidth: 150 }} label={tr('layout', lang)} value={prefs.layout} choices={LAYOUTS.map((l) => ({ value: l.id, label: l.name[lang] }))} onChange={(layout) => setPrefs({ ...prefs, layout })} />
        <Dropdown style={{ flex: 1, minWidth: 150 }} label={tr('language', lang)} value={lang} choices={LANGS.map((l) => ({ value: l, label: LANG_NAMES[l] }))} onChange={(l) => setPrefs({ ...prefs, lang: l, own: true })} />
        <Pill label={tr('meaning', lang)} active={prefs.meaning} onPress={() => setPrefs({ ...prefs, meaning: !prefs.meaning })} />
      </View>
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
    </Screen>
  );
}
