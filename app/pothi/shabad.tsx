// One Shabad: Gurmukhi (larivaar or padched), roman, English and Punjabi from BaniDB with the translator credited,
// text size, night mode, screen kept on, copy and share as text, and the kirtan bar. With ?list=<id> it can open the
// next Shabad in that list.
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, Text, View, type LayoutChangeEvent } from 'react-native';
import { Modal } from '@/page/Modal';
import { shareWords } from '@/share';
import { KeyboardArea, TextBox } from '@/keyboard/Keyboard';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeKeepAwake } from '@/safeKeepAwake';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, GURMUKHI_LINE, MIN_TOUCH, fonts, radius, typo, useA11yPass, useMotionOff, type IconName, type Palette } from '@/ui';
import { StateNote } from '@/page/parts';
import { Icon } from '@/art/Icon';
import { EmptyOffline } from '@/art/objects';
import { scrollAnimated, iconTextColor } from '@/a11y';
import { useContent } from '@/content';
import { useFavFolders, useSaveItem } from '@/favourites/FavSheet';
import { useFavWords } from '@/favourites/useFavWords';
import {
  FAV_ID, MAX_LISTS, SIZE_STEP, SPEEDS, addToList, aidsOfLine, clampSize, createList, inList, lineAt, listById, listFull, listsFull, newListId, pushRecent,
  refOf, removeFromList, shareText, stepInList, type PothiLine, type PothiShabad, type Prefs,
} from '@/pothi/logic';
import { loadShabad, update } from '@/pothi/storage';
import { usePothiLists, useSavedShabads } from '@/pothi/saved';
import { savedItem } from '@/favourites/savedShabads';
import { KirtanBar, usePlayAlong } from '@/pothi/PlayAlong';
import { COLUMN, PothiOff, useReadingTheme } from '@/pothi/components';
import { raagTextIn } from '@/pothi/translations';
import { listName, usePothiWords } from '@/pothi/usePothiWords';
import { pressedState } from '@/a11y';
import { joinClosingMarks, keepMark, tidyMeaning } from '@/reader/closing';
import { useLines } from '@/display/lines';
import { LanguageChips, LanguageChooser } from '@/reading/LanguageChooser';
import { useReading } from '@/reading/useReading';
import { MINI_PLAYER_GAP, MINI_PLAYER_HEIGHT, useMiniPlayerPlacement } from '@/listen/placement';
import { ReaderAudioBar, useReaderAudio, useReaderPlay } from '@/library/ReaderAudio';
import { Recordings } from '@/readaudio/Recordings';
import { DarkContext, useDark } from '@/store';
import { usePageNight } from '@/howto/Button';
import { StackBack } from '@/StackBack';
import { PageButtons } from '@/chrome/SettingsButton';


const USER_SCROLL_PAUSE_MS = 5000;
const NO_PLACE = {};
type Box = { y: number; h: number };

function Awake() { useSafeKeepAwake('pothi-shabad'); return null; }

export default function ShabadScreen() {
  const { on } = useContent();
  const { id: idParam = '', list: listParam = '' } = useLocalSearchParams<{ id: string; list?: string }>();
  const id = Number(idParam);
  if (!on('pothi')) return <PothiOff />;
  // A new id is a new screen state (scroll, highlight, picked track).
  return <Reading key={id} id={id} listId={String(listParam || '')} />;
}

function Reading({ id, listId }: { id: number; listId: string }) {
  const { S, lang } = usePothiWords();
  const insets = useSafeAreaInsets();
  // Another recording's floating mini player stands under this page's buttons, not over them (as in src/Reader.tsx).
  const under = useMiniPlayerPlacement().visible ? insets.bottom + MINI_PLAYER_HEIGHT + MINI_PLAYER_GAP : Math.max(insets.bottom, 6);
  const st = usePothiLists();
  // The letters and meanings are the app's one choice (src/reading); the pothi keeps its own size, night, speed and larivaar.
  const [shabad, setShabad] = useState<PothiShabad | null>(null);
  const aids = useMemo(() => shabad?.lines.map((l) => ({ ...aidsOfLine(l), id: l.id, gurmukhi: l.gurmukhi, ang: l.ang ?? undefined, line: l.line ?? undefined, english: l.english, translit: l.roman })) ?? null, [shabad]);
  const reading = useReading(aids);
  const p = { ...st.prefs, gurmukhi: reading.letters.gurmukhi, roman: reading.letters.roman, letters: reading.letters.devanagari, english: reading.meanings.en, punjabi: reading.meanings.pa, hindi: reading.meanings.hi };
  const t = useReadingTheme(p.night), appDark = useDark();
  usePageNight(p.night, t.bg); // the line above the page (How this works) goes dark with it
  const iconText = iconTextColor(useA11yPass(), t.icon); // the pothi's theme: night reading has its own
  const [fromPhone, setFromPhone] = useState(false);
  const [err, setErr] = useState<'' | 'load' | 'missing'>('');
  const [attempt, setAttempt] = useState(0);
  const [about, setAbout] = useState(false);
  // Display choices and the Shabad's actions wait behind the bar's Text and More, so the Shabad has the page.
  const [panel, setPanel] = useState<'text' | 'more' | null>(null);
  useEffect(() => {
    if (!panel) return;
    if (Platform.OS === 'web') {
      const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setPanel(null); };
      window.addEventListener('keydown', key);
      return () => window.removeEventListener('keydown', key);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setPanel(null); return true; });
    return () => sub.remove();
  }, [panel]);
  const [picker, setPicker] = useState(false);
  const [toast, setToast] = useState('');
  const [hl, setHl] = useState(-1); // highlighted line without timings (tap or auto-scroll)
  const [auto, setAuto] = useState(false);
  const pa = usePlayAlong(shabad);
  // With no kirtan of this shabad, the Sehaj Paath recording that reads its Ang plays here, as in every reader.
  const place = useMemo(() => ({ granth: shabad?.source ?? null }), [shabad]); // a search may open a shabad of another Granth here
  // With a kirtan (or before the server has said) it is not asked for: its bar is not on the page then, and the floating
  // mini player must stay the way to stop it.
  const paath = useReaderAudio(pa.track || !pa.known ? NO_PLACE : place, aids);
  const ctl = useReaderPlay(paath, () => { userAt.current = 0; setAuto(false); });
  const [barOpen, setBarOpen] = useState(false);
  const byPaath = !pa.track && paath.mine && paath.focus >= 0;

  const ref = useRef<ScrollView>(null);
  const y = useRef(0);
  const view = useRef({ h: 0, content: 0 });
  const boxes = useRef<(Box | undefined)[]>([]);
  const textTop = useRef(0);
  const ownUntil = useRef(0);
  const userAt = useRef(0);
  const still = useMotionOff();

  useEffect(() => {
    let live = true;
    setShabad(null); setErr('');
    // A link without a Shabad number asks nothing; 'not found' is said only for that and for BaniDB's own 404.
    if (!(Number.isInteger(id) && id > 0)) { setErr('missing'); return; }
    loadShabad(id).then(
      (r) => { if (!live) return; setShabad(r.shabad); setFromPhone(r.fromPhone); update((s) => pushRecent(s, refOf(r.shabad))); },
      (e) => { if (live) setErr((e as { status?: number } | null)?.status === 404 ? 'missing' : 'load'); },
    );
    return () => { live = false; };
  }, [id, attempt]);

  const setPref = <K extends keyof Prefs>(k: K, v: Prefs[K]) => update((s) => ({ ...s, prefs: { ...s.prefs, [k]: v } }));
  const say = (m: string) => { setToast(m); setTimeout(() => setToast(''), 1600); };
  const scrollOwn = (to: number, animated = false) => {
    ownUntil.current = Date.now() + (animated ? 800 : 250);
    ref.current?.scrollTo({ y: to, animated: scrollAnimated(still, animated) });
    y.current = to;
  };
  // Lines are laid out inside the text block; this is where a line sits in the scroll view.
  const abs = (b: Box | undefined) => (b ? { y: b.y + textTop.current, h: b.h } : undefined);

  // Timings, while they play, decide the highlight; otherwise the person's tap or the auto-scroll does.
  const following = pa.mine && pa.synced;
  const sung = following ? pa.focus : byPaath ? paath.focus : -1;
  const lit = sung >= 0 || following ? sung : hl;

  useEffect(() => { if (pa.playing && pa.synced) setAuto(false); }, [pa.playing, pa.synced]);
  useEffect(() => {
    if (!auto) return;
    const speed = SPEEDS[p.speed];
    const h = setInterval(() => {
      const max = view.current.content - view.current.h;
      scrollOwn(Math.min(y.current + speed, Math.max(0, max)));
      setHl(lineAt(boxes.current.map(abs), y.current, view.current.h));
      if (max > 0 && y.current >= max) setAuto(false);
    }, 40);
    return () => clearInterval(h);
  }, [auto, p.speed]);

  // Keep the sung line in view, unless the reader scrolled by hand in the last few seconds.
  useEffect(() => {
    if (sung < 0 || Date.now() - userAt.current < USER_SCROLL_PAUSE_MS) return;
    const b = abs(boxes.current[sung]), h = view.current.h;
    if (!b || !h) return;
    if (b.y >= y.current + h * 0.08 && b.y + Math.min(b.h, h * 0.4) <= y.current + h * 0.7) return;
    scrollOwn(Math.max(0, Math.min(b.y - h * 0.25, view.current.content - h)), true);
  }, [sung]);

  const layoutRef = useRef((_i: number, _e: LayoutChangeEvent) => {});
  layoutRef.current = (i, e) => { const { y: top, height } = e.nativeEvent.layout; boxes.current[i] = { y: top, h: height }; };
  const onLineLayout = useCallback((i: number, e: LayoutChangeEvent) => layoutRef.current(i, e), []);
  const tapRef = useRef((_i: number) => {});
  tapRef.current = (i) => {
    setHl(i);
    const b = abs(boxes.current[i]);
    if (auto && b) scrollOwn(Math.max(0, b.y - view.current.h * 0.3), true);
  };
  const onTap = useCallback((i: number) => tapRef.current(i), []);

  const ref0 = shabad ? refOf(shabad) : null;
  // The raag in the app language; one BaniDB names outside the 31 raags keeps its own Gurmukhi in Punjabi.
  const raag = shabad ? (raagTextIn(lang, shabad.raag) !== shabad.raag ? raagTextIn(lang, shabad.raag) : (lang === 'pa' && shabad.raagGurmukhi) || shabad.raag) : '';
  const shared = (s: PothiShabad) => shareText(s, p, S, raag);
  // The heart is the app's own Saved list; with feat_fav_folders it opens the folder picker.
  const favFolders = useFavFolders();
  const save = useSaveItem();
  const SAVE = useFavWords();
  const savedShabads = useSavedShabads();
  const fav = !!shabad && savedShabads.has(shabad.id);
  const list = listId ? listById(st, listId) : null;
  const next = list && shabad ? stepInList(st, list.id, shabad.id, 1) : null;
  const prev = list && shabad ? stepInList(st, list.id, shabad.id, -1) : null;
  const openIn = (to: number, inListId = listId) => router.replace({ pathname: '/pothi/shabad', params: inListId ? { id: String(to), list: inListId } : { id: String(to) } });

  const copy = async () => { if (!shabad) return; try { await Clipboard.setStringAsync(shared(shabad)); say(S.copied); } catch {} };
  const share = () => { if (shabad) shareWords({ message: shared(shabad) }); };

  return (
    <View style={{ flex: 1, backgroundColor: t.reader }}>
      <Stack.Screen options={{ title: ref0 ? (shabad?.ang ? S.ang(shabad.ang) : S.title) : err ? S.title : '', headerStyle: { backgroundColor: t.bg }, headerTintColor: t.ink,
        // Night reading has its own colours, so the two buttons of the bar take them too: they were dark on dark.
        headerLeft: ({ canGoBack }) => (canGoBack ? <StackBack color={t.ink} /> : null), headerRight: () => <PageButtons color={t.ink} /> }} />
      {p.night ? <StatusBar style="light" /> : null}
      {p.awake ? <Awake /> : null}
      {err ? (
        <StateNote kind="error" art={EmptyOffline} body={err === 'missing' ? S.missing : S.loadError} action={err === 'missing' ? S.title : S.retry} onAction={err === 'missing' ? () => router.replace('/pothi') : () => setAttempt((n) => n + 1)} style={COLUMN} />
      ) : null}
      {!shabad && !err ? <StateNote kind="loading" body={S.loading} /> : null}
      {shabad ? (
        <ScrollView
          ref={ref}
          scrollEventThrottle={100}
          onLayout={(e) => { view.current.h = e.nativeEvent.layout.height; }}
          onContentSizeChange={(_, h) => { view.current.content = h; }}
          onScroll={(e) => { y.current = e.nativeEvent.contentOffset.y; if (Date.now() > ownUntil.current) userAt.current = Date.now(); }}
          onScrollBeginDrag={() => { userAt.current = Date.now(); setPanel(null); }}
          contentContainerStyle={[COLUMN, { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 56 }]}
        >
          <Text style={[typo('small', S.about), { color: t.sub, textAlign: 'center' }]}>{[shabad.ang ? S.ang(shabad.ang) : '', joinClosingMarks(raag), shabad.writer].filter(Boolean).join(' · ')}{fromPhone ? ` · ${S.fromPhone}` : ''}</Text>
          <Pressable onPress={() => setAbout(!about)} accessibilityRole="button" accessibilityState={{ expanded: about }} aria-expanded={about} style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Text style={[typo('label', S.about), { color: iconText }]}>{S.about}</Text>
            <Icon name={about ? 'chevron-up' : 'chevron-down'} size={16} color={t.icon} />
          </Pressable>
          {about ? (
            <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.line, paddingVertical: 12, marginBottom: 16, gap: 6 }}>
              <Text style={[typo('body', S.about), { color: t.ink }]} selectable>{S.shabadNo(shabad.id)}</Text>
              <Text style={[typo('small', S.larivaarHelp), { color: t.sub }]}>{S.larivaarHelp}</Text>
              <Text style={[typo('small', S.respect), { color: t.sub }]}>{S.respect}</Text>
            </View>
          ) : null}
          {/* It takes the app's colours: at night they were the day's grey on the dark page. */}
          <DarkContext.Provider value={p.night || appDark}><Recordings place={place} plays={pa.tracks.length + paath.tracks.length} known={pa.known && paath.known} /></DarkContext.Provider>
          <LanguageChooser have={reading.have} navy={p.night} />
          {!following && pa.track ? <Text style={[typo('small', S.tapLine), { color: t.sub, marginBottom: 8 }]}>{S.tapLine}</Text> : null}
          <View onLayout={(e) => { textTop.current = e.nativeEvent.layout.y; }}>
            {shabad.lines.map((l, i) => (
              <LineRow key={l.id} l={l} i={i} lit={i === lit} t={t} size={p.size} larivaar={p.larivaar} gurmukhi={p.gurmukhi} letters={p.letters} roman={p.roman} english={p.english} punjabi={p.punjabi} hindi={p.hindi} onLayoutAt={onLineLayout} onTap={onTap} />
            ))}
          </View>
          {p.hindi && !shabad.lines.some((l) => l.hindi || l.hindiLetters) ? <Text accessibilityLiveRegion="polite" style={[typo('small', S.hindiNone), { color: t.sub, marginTop: 12 }]}>{S.hindiNone}</Text> : null}
          {!list && (shabad.previous || shabad.next) ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 16, gap: 8 }}>
              {shabad.previous ? <Button title={S.prevShabad} tone="ghost" icon="chevron-back" onPress={() => openIn(shabad.previous!)} /> : <View />}
              {shabad.next ? <Button title={S.nextShabad} tone="ghost" icon="chevron-forward" onPress={() => openIn(shabad.next!)} /> : null}
            </View>
          ) : null}
        </ScrollView>
      ) : null}

      {toast ? (
        <View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: 'absolute', alignSelf: 'center', bottom: Math.max(insets.bottom, 10) + 90, paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.control, backgroundColor: t.navy }}>
          <Text style={[typo('label', toast), { color: t.onNavy }]}>{toast}</Text>
        </View>
      ) : null}

      <DarkContext.Provider value={p.night || appDark}>{/* its box of recordings was white at night */}<KirtanBar pa={pa} t={t} onPlay={() => { userAt.current = 0; }} /></DarkContext.Provider>
      {!pa.track && pa.known && paath.track ? <ReaderAudioBar audio={paath} ctl={ctl} open={barOpen} max={260} scale={1} onOpen={setBarOpen} /> : null}
      {shabad && panel ? (
        <ScrollView style={{ flexGrow: 0, flexShrink: 0, maxHeight: '55%', borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg }} contentContainerStyle={[COLUMN, { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16 }]}>
          {panel === 'text' ? (
            <>
              <Chip t={t} label="A−" a11y={S.smaller} onPress={() => setPref('size', clampSize(p.size - SIZE_STEP))} />
              <Chip t={t} label="A+" a11y={S.larger} onPress={() => setPref('size', clampSize(p.size + SIZE_STEP))} />
              <Chip t={t} label={p.larivaar ? S.larivaar : S.padched} a11y={`${p.larivaar ? S.larivaar : S.padched}. ${S.larivaarHelp}`} active={p.larivaar} onPress={() => setPref('larivaar', !p.larivaar)} />
              <Chip t={t} label={S.night} icon="moon" active={p.night} onPress={() => setPref('night', !p.night)} />
              <Chip t={t} label={S.awake} icon="sunny" active={p.awake} onPress={() => setPref('awake', !p.awake)} />
              <Chip t={t} label={S.speed(S.speeds[p.speed])} icon="speedometer" a11y={S.speedTap(S.speeds[p.speed])} onPress={() => setPref('speed', (p.speed + 1) % SPEEDS.length)} />
              <LanguageChips navy={p.night} />
            </>
          ) : (
            <>
              <Chip t={t} label={S.addToList} icon="add-circle-outline" onPress={() => { setPanel(null); setPicker(true); }} />
              <Chip t={t} label={S.copy} icon="copy-outline" onPress={copy} />
              <Chip t={t} label={S.share} icon="share-outline" onPress={share} />
            </>
          )}
        </ScrollView>
      ) : null}
      {shabad ? (
        <View style={{ paddingTop: 6, paddingBottom: under, backgroundColor: t.bg, borderTopWidth: 1, borderTopColor: t.line }}>
          <View style={[COLUMN, { paddingHorizontal: 8, gap: 4 }]}>
            {list ? (
              <View style={{ flexDirection: 'row', gap: 4 }}>
                <BarButton t={t} icon="chevron-back" label={S.prevInList(listName(list, S))} disabled={!prev} onPress={() => prev && openIn(prev.id)} />
                <BarButton t={t} icon="chevron-forward" label={next ? S.nextInList(listName(list, S)) : S.endOfList} disabled={!next} onPress={() => next && openIn(next.id)} />
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {!following ? <BarButton t={t} icon={auto ? 'pause' : 'arrow-down'} label={auto ? S.stopScroll : S.autoScroll} active={auto} onPress={() => setAuto(!auto)} /> : null}
              <BarButton t={t} icon="text" label={S.textButton} a11y={S.textButtonLabel} active={panel === 'text'} expanded={panel === 'text'} onPress={() => setPanel(panel === 'text' ? null : 'text')} />
              <BarButton t={t} icon={fav ? 'heart' : 'heart-outline'} label={fav ? SAVE.saved : SAVE.save} a11y={favFolders ? (fav ? SAVE.saved : SAVE.save) : fav ? S.unfavourite : S.favourite} active={fav} onPress={() => { if (ref0) (favFolders ? save(savedItem(ref0)) : savedShabads.toggle(ref0)); }} />
              <BarButton t={t} icon="list" label={S.moreButton} a11y={S.moreButtonLabel} active={panel === 'more'} expanded={panel === 'more'} onPress={() => setPanel(panel === 'more' ? null : 'more')} />
            </View>
          </View>
        </View>
      ) : null}
      {shabad ? <ListPicker visible={picker} onClose={() => setPicker(false)} shabad={shabad} t={t} /> : null}
    </View>
  );
}

// One line. Memoised so that moving the highlight re-renders two lines, not the whole Shabad.
const LineRow = memo(function LineRow({ l, i, lit, t, size, larivaar, gurmukhi, letters, roman, english, punjabi, hindi, onLayoutAt, onTap }: {
  l: PothiLine; i: number; lit: boolean; t: Palette; size: number; larivaar: boolean; gurmukhi: boolean; letters: boolean; roman: boolean; english: boolean; punjabi: boolean; hindi: boolean;
  onLayoutAt: (i: number, e: LayoutChangeEvent) => void; onTap: (i: number) => void;
}) {
  const sub = Math.max(14, size * 0.6);
  const { S } = usePothiWords();
  return (
    <Pressable
      onPress={() => onTap(i)}
      onLayout={(e) => onLayoutAt(i, e)}
      accessibilityHint={S.tapLine}
      accessibilityState={{ selected: lit }} {...pressedState(lit)}
      style={{ marginBottom: 18, paddingVertical: 5, paddingHorizontal: 11, marginHorizontal: -12, borderRadius: radius.chip, borderWidth: 1, borderColor: lit ? t.gold : 'transparent', backgroundColor: lit ? t.sand : 'transparent' }}
    >
      {gurmukhi || !((roman && l.roman) || (letters && l.hindiLetters)) ? <Text style={{ color: t.ink, fontFamily: fonts.gurmukhiBold, fontSize: size, lineHeight: GURMUKHI_LINE(size) }}>{larivaar ? l.larivaar : keepMark(joinClosingMarks(l.gurmukhi))}</Text> : null}
      {roman && l.roman ? <Text style={{ color: lit ? t.ink : t.sub, fontFamily: fonts.medium, fontSize: sub, lineHeight: Math.round(sub * 1.5), marginTop: 4 }}>{l.roman}</Text> : null}
      {(letters || (hindi && !l.hindi)) && l.hindiLetters ? <Text style={{ color: lit ? t.ink : t.sub, fontFamily: fonts.devanagari, fontSize: sub, lineHeight: GURMUKHI_LINE(sub), marginTop: 4 }}>{l.hindiLetters}</Text> : null}
      {punjabi && l.punjabi ? <Text style={{ color: t.ink, fontFamily: fonts.gurmukhi, fontSize: sub, lineHeight: GURMUKHI_LINE(sub), marginTop: 4 }}>{tidyMeaning(l.punjabi)}</Text> : null}
      {hindi && l.hindi ? <Text style={{ color: lit ? t.ink : t.sub, fontFamily: fonts.devanagari, fontSize: sub, lineHeight: GURMUKHI_LINE(sub), marginTop: 4 }}>{tidyMeaning(l.hindi)}</Text> : null}
      {english && l.english ? <Text style={{ color: lit ? t.ink : t.sub, fontFamily: fonts.body, fontSize: sub, lineHeight: Math.round(sub * 1.55), marginTop: 4 }}>{tidyMeaning(l.english)}</Text> : null}
    </Pressable>
  );
});

function Chip({ t, label, a11y, active, icon, onPress }: { t: Palette; label: string; a11y?: string; active?: boolean; icon?: IconName; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      accessibilityState={{ selected: !!active }} {...pressedState(active)}
      style={({ pressed }) => ({ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: active ? t.primary : t.card, borderWidth: 1, borderColor: active ? t.primary : t.line, opacity: pressed ? 0.85 : 1 })}
    >
      {icon ? <Icon name={icon} size={16} color={active ? t.onPrimary : t.icon} /> : null}
      <Text style={[typo('label', label), { color: active ? t.onPrimary : t.ink }]}>{label}</Text>
    </Pressable>
  );
}

function BarButton({ t, icon, label, a11y, active, expanded, disabled, onPress }: { t: Palette; icon: IconName; label: string; a11y?: string; active?: boolean; expanded?: boolean; disabled?: boolean; onPress: () => void }) {
  const lines = useLines();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      accessibilityState={{ selected: !!active, disabled: !!disabled, expanded }} aria-expanded={expanded} {...(expanded === undefined ? pressedState(active) : {})}
      style={({ pressed }) => ({ flex: 1, minHeight: 52, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 1, gap: 2, backgroundColor: active ? t.sand : 'transparent', opacity: disabled ? 0.4 : pressed ? 0.6 : 1 })}
    >
      <Icon name={icon} size={20} color={active ? t.ink : t.icon} />
      <Text style={[typo('small', label), { color: t.ink, textAlign: 'center' }]} numberOfLines={lines(1)}>{label}</Text>
    </Pressable>
  );
}

// Add to (or take out of) any list, or make a new one on the spot.
function ListPicker({ visible, onClose, shabad, t }: { visible: boolean; onClose: () => void; shabad: PothiShabad; t: Palette }) {
  const { S } = usePothiWords();
  const st = usePothiLists();
  const saved = useSavedShabads();
  const [name, setName] = useState('');
  const [said, say] = useState(''); // in this sheet: the page's own note would stand behind it
  useEffect(() => { if (!visible) say(''); }, [visible]);
  const r = refOf(shabad);
  const toggle = (listId: string, listName: string) => {
    const has = inList(st, listId, r.id);
    if (!has && listFull(st, listId)) return say(S.listFull);
    if (listId === FAV_ID) saved.toggle(r);
    else update((s) => (has ? removeFromList(s, listId, r.id) : addToList(s, listId, r)));
    say(has ? S.removed(listName) : S.added(listName));
  };
  const make = () => {
    const n = name.trim();
    if (!n) return;
    if (listsFull(st)) return say(S.listsFull(MAX_LISTS));
    update((s) => { const id = newListId(s, Date.now()); const c = createList(s, n, id); return c ? addToList(c, id, r) : null; });
    setName('');
    say(S.added(n));
  };
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {/* A Modal draws above the app, so it holds its own in-app keyboard (feat_keyboard). */}
      <KeyboardArea>
      <View style={{ flex: 1, backgroundColor: 'rgba(12,23,24,0.55)', justifyContent: 'flex-end' }}>
        <View accessibilityViewIsModal style={[COLUMN, { backgroundColor: t.bg, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, padding: 20, maxHeight: '80%' }]}>
          <Text accessibilityRole="header" style={[typo('title', S.pickList), { color: t.ink, marginBottom: 6 }]}>{S.pickList}</Text>
          <Text style={[typo('small', S.savedOffline), { color: t.sub, marginBottom: 10 }]}>{S.savedOffline}</Text>
          <ScrollView keyboardShouldPersistTaps="handled">
            {st.lists.map((l) => {
              const has = inList(st, l.id, r.id);
              return (
                <Pressable key={l.id} onPress={() => toggle(l.id, listName(l, S))} accessibilityRole="checkbox" accessibilityState={{ checked: has }} aria-checked={has}
                  style={({ pressed }) => ({ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: t.line, opacity: pressed ? 0.7 : 1 })}>
                  <Icon name={has ? 'checkbox' : 'square-outline'} size={24} color={t.icon} />
                  <Text style={[typo('bodyStrong', listName(l, S)), { color: t.ink, flex: 1 }]}>{listName(l, S)}</Text>
                  <Text style={[typo('small', S.savedOffline), { color: t.sub }]}>{S.shabads(l.items.length)}</Text>
                </Pressable>
              );
            })}
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 14 }}>
              <TextBox value={name} onChangeText={setName} onSubmitEditing={make} placeholder={S.newListHint} placeholderTextColor={t.sub} maxLength={40} accessibilityLabel={S.newListName}
                style={{ flex: 1, minHeight: 48, borderRadius: radius.field, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, color: t.ink, fontFamily: typo('body', name || S.newListHint).fontFamily, fontSize: 16 }} />
              <Button title={S.newList} icon="add" onPress={make} disabled={!name.trim()} />
            </View>
          </ScrollView>
          <View accessibilityLiveRegion="polite">{said ? <Text style={[typo('small', said), { color: t.ink, marginTop: 12 }]}>{said}</Text> : null}</View>
          <Button title={S.done} onPress={onClose} style={{ marginTop: 16 }} />
        </View>
      </View>
      </KeyboardArea>
    </Modal>
  );
}
