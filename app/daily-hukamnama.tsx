import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDisplay } from '@/display/context';
import { FixedText } from '@/display/Text';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, column, usePolish, fonts, GText, GURMUKHI_LINE, hasGurmukhi, MIN_TOUCH, P, Pill, radius, Screen, SectionTitle, type, typo, useMotionOff, useTheme } from '@/ui';
import { scrollAnimated } from '@/a11y';
import { ScrollTop } from '@/scrollTop';
import { useMiniPlayerSpace } from '@/listen/placement';
import { StateNote } from '@/page/parts';
import { Icon } from '@/art/Icon';
import { EmptyOffline } from '@/art/objects';
import { ArchCrown, Divider } from '@/art/ornament';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { kirtanAt, parseKirtanLines } from '@/library/kirtansync';
import { lineStarts, roughLine } from '@/library/roughFollow';
import { DEFAULT_WPM, MAX_WPM, MIN_WPM, WPM_STEP, clampWpm, lineAt, paceSchedule, totalMs, tr as barTr } from '@/paath/logic';
import {
  LANGS, LANG_NAMES, aidsFor, archiveRows, cleanPrefs, dayLabel, followLines, indiaDate, isDate, karaokeMode, isStale, lineIndex, previousDate, recordingTitle, reminderTime, scrollForLine, timingsId, titleDate, tr, USER_SCROLL_PAUSE_MS,
  type ArchiveItem, type HukamDay, type Lang,
} from '@/dailyhukamnama/logic';
import { useAppLang } from '@/onboarding/store';
import { NoServer, NotYet, loadArchive, openDay, type DayResult } from '@/dailyhukamnama/api';
import { ASK_AGAIN_MS, fileReady, type Ready } from '@/dailyhukamnama/audioReady';
import { loadCurrent } from '@/dailyhukamnama/current';
import { calendarLine } from '@/review/sangrand';
import { openLink } from '@/links/open';
import { tidyMeaning } from '@/reader/closing';
import { HukamLoading, HukamNotYet } from '@/dailyhukamnama/States';
import { useApp } from '@/store';
import { useSaveItem } from '@/favourites/FavSheet';
import { dropSaved, hukamKey, justUnsaved, keepSaved, snapshotOfDay } from '@/favourites/savedHukam';
import { useChrome } from '@/chrome/useChrome';
import { chromeText } from '@/words/words';
import { useShownLang } from '@/words/useShownLang';
import { pageLocale } from '@/chrome/dates';
import { setHukamReminder } from '@/notifications';
import { HukamAlert } from '@/alerts/HukamAlert';
import { isDeadHere } from '@/links/useWebDead';

// Today's Hukamnama (feat_daily_hukamnama, off by default): the Hukamnama of Sachkhand Sri Harmandir Sahib for a date,
// with its Ang, Play (the Hukamnama Audio) and Katha (the Katha Audio), both streamed from SGPC's own links with SGPC
// named; the text from BaniDB in Gurmukhi with Punjabi, English or Hindi; and the archive of earlier days.
// Karaoke: lines light in time when the day has grade A or B line timings and its audio plays here. While the audio
// plays without timings, the line moves with it, estimated from how far it has played (src/library/roughFollow.ts).
// The sung or followed line is kept in the middle of the screen (scrollForLine), and a hand scroll pauses that for a moment.
// Otherwise Follow along lights one line at a time at a reading pace. If the audio fails, the text stays.
const PREFS_KEY = 'sangat-saathi:daily-hukamnama:v1';
const TICK_MS = 200;
const meaningFace = { fontFamily: fonts.body, fontSize: 17, lineHeight: GURMUKHI_LINE(17) };

function usePrefs() {
  const app = useAppLang();
  // Only a tapped chip is saved; without one the screen follows the app language.
  const [picked, setLangState] = useState<Lang | null>(null);
  useEffect(() => { AsyncStorage.getItem(PREFS_KEY).then((s) => { if (s) setLangState(cleanPrefs(s).lang); }).catch(() => {}); }, []);
  // A chip whose words are not read in yet (src/words/words.ts): the page turns when they are here.
  const lang = useShownLang(picked ?? app, true).lang ?? app;
  const setLang = useCallback((l: Lang) => { setLangState(l); AsyncStorage.setItem(PREFS_KEY, JSON.stringify({ lang: l })).catch(() => {}); }, []);
  return { lang, setLang };
}

// Follow along: a clock that lights the non-heading lines one by one at `wpm` words a minute.
function useFollow(day: HukamDay | null) {
  const [wpm, setWpmState] = useState(DEFAULT_WPM);
  const [running, setRunning] = useState(false);
  const [ms, setMs] = useState(-1);
  const steps = useMemo(() => (day ? followLines(day.lines) : []), [day]);
  const texts = useMemo(() => steps.map((s) => s.l.gurmukhi), [steps]);
  const schedule = useMemo(() => paceSchedule(texts, wpm), [texts, wpm]);
  const end = useMemo(() => totalMs(schedule, texts, wpm, false), [schedule, texts, wpm]);
  const since = useRef(0);
  useEffect(() => { setRunning(false); setMs(-1); }, [day?.date]);
  useEffect(() => {
    if (!running) return;
    const h = setInterval(() => {
      const t = Date.now() - since.current;
      if (t >= end) { setRunning(false); setMs(-1); } else setMs(t);
    }, TICK_MS);
    return () => clearInterval(h);
  }, [running, end]);
  const stop = useCallback(() => { setRunning(false); setMs(-1); }, []);
  const toggle = () => { if (running) { setRunning(false); setMs(-1); } else { since.current = Date.now(); setMs(0); setRunning(true); } };
  const setWpm = (n: number) => { const next = clampWpm(n); if (running && ms >= 0) since.current = Date.now() - Math.round(ms * (wpm / next)); setWpmState(next); };
  const k = running && ms >= 0 ? lineAt(schedule, ms) : -1;
  return { running, toggle, stop, wpm, setWpm, active: k >= 0 && steps[k] ? steps[k].i : -1 };
}

export default function DailyHukamnama() {
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  const enabled = on('daily_hukamnama');
  const polish = usePolish();
  const { state: appState, isFav } = useApp();
  const [reminded, setReminded] = useState<boolean | null>(null); // false: asked, and reminders cannot be shown here
  const { date: param } = useLocalSearchParams<{ date?: string }>();
  const want = typeof param === 'string' && isDate(param) ? param : 'today';
  const { lang, setLang } = usePrefs();
  const [day, setDay] = useState<HukamDay | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [problem, setProblem] = useState<'' | 'noserver' | 'notyet' | 'error'>('');
  const [loading, setLoading] = useState(true);
  const [archive, setArchive] = useState<{ items: ArchiveItem[]; asOf: string }>({ items: [], asOf: '' });

  const ask = useRef(0); // an answer for a day that is no longer the one asked for is dropped
  const load = useCallback(() => {
    if (!enabled) return;
    const mine = ++ask.current;
    const live = () => mine === ask.current;
    const show = (r: DayResult) => { if (live()) { setDay(r.day); setFromCache(r.fromCache); setProblem(''); } };
    setLoading(true); setProblem('');
    // The day on screen goes when another is asked for, so no shabad ever stands under another day's date.
    setDay((d) => (d && (want === 'today' ? !isStale(d.date) : d.date === want) ? d : null));
    // The copy on the phone opens at once; the server's answer, when it says something else, takes its place.
    (want === 'today' ? loadCurrent(true, show) : openDay(want, show))
      .then(show)
      .catch((e) => { if (live()) { setDay(null); setProblem(e instanceof NoServer ? 'noserver' : e instanceof NotYet ? 'notyet' : 'error'); } })
      .finally(() => { if (live()) setLoading(false); });
    loadArchive().then(setArchive).catch(() => {});
  }, [enabled, want]);
  useEffect(load, [load]);

  // ---------- Save: the same item and words as the Hukamnama screen (hukamnama:<date>, Save / Saved) ----------
  // The shabad itself is kept with the date, so the saved day opens that shabad later, not today's.
  const saveItem = useSaveItem();
  const saveKey = day ? hukamKey(day.date) : '';
  const isSaved = !!day && isFav(saveKey);
  const lastSave = useRef<{ key: string; saved: boolean } | null>(null);
  useEffect(() => {
    const snap = isSaved && day ? snapshotOfDay(day) : null;
    if (snap) keepSaved(AsyncStorage, snap).catch(() => {});
    // Unsaved here: its kept copy goes too.
    else if (day && justUnsaved(lastSave.current, saveKey, isSaved)) dropSaved(AsyncStorage, day.date).catch(() => {});
    lastSave.current = day ? { key: saveKey, saved: isSaved } : null;
  }, [isSaved, day, saveKey]);

  // ---------- audio: the shared player streams SGPC's link; nothing is downloaded ----------
  const listen = useListen();
  const keyOf = (kind: 'hukamnama' | 'katha') => `daily-hukamnama:${kind}:${day?.date}`;
  const playing = (kind: 'hukamnama' | 'katha') => listen.item?.key === keyOf(kind);
  const play = (kind: 'hukamnama' | 'katha') => {
    if (!day) return;
    const url = kind === 'hukamnama' ? day.audio.hukamnama : day.audio.katha;
    if (!url) return;
    if (playing(kind)) return listen.toggle();
    listen.play({
      key: keyOf(kind), id: `${kind}:${day.date}`, kind: 'hukamnama', home: `/daily-hukamnama?date=${day.date}`, url, license: day.credit.audio, credit: day.credit.audio, page: day.credit.page,
      title: recordingTitle(kind, day, lang, pageLocale(lang)),
      artist: 'SGPC, Sri Harmandir Sahib', theme: '', note: '',
    });
  };
  // Katha is not offered while its file is known to be missing: SGPC's page names it hours before the katha is there. Today's is asked
  // again every few minutes while the page is open.
  const kathaUrl = day?.audio.katha ?? null;
  const [katha, setKatha] = useState<{ url: string; ready: Ready } | null>(null);
  const kathaDay = day?.date;
  useEffect(() => {
    if (!kathaUrl) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const ask = async () => {
      const ready = await fileReady(kathaUrl, Platform.OS === 'web' ? { newAudio: () => new window.Audio() } : { fetchFn: fetch });
      if (!live) return;
      setKatha({ url: kathaUrl, ready });
      if (ready === 'no' && kathaDay === indiaDate()) timer = setTimeout(ask, ASK_AGAIN_MS);
    };
    ask();
    return () => { live = false; clearTimeout(timer); };
  }, [kathaUrl, kathaDay]);
  const kathaReady = !!kathaUrl && (playing('katha') || (katha?.url === kathaUrl && katha.ready !== 'no'));
  const kathaNo = kathaUrl ? !kathaReady && katha?.url === kathaUrl : !!day?.audio.hukamnama && kathaDay === indiaDate();
  const failed = (playing('hukamnama') || playing('katha')) && listen.phase === 'error';

  // ---------- karaoke ----------
  const timings = useMemo(() => (day && day.timings ? parseKirtanLines(day.timings, timingsId(day.date)) : null), [day]);
  const index = useMemo(() => (day ? lineIndex(day.lines) : new Map<number, number>()), [day]);
  const mode = karaokeMode(!!timings, playing('hukamnama') && !failed, listen.duration);
  const follow = useFollow(day);
  // Without timings, every line (the heading too, which is read aloud) gets its share of the recording by its letters.
  const starts = useMemo(() => (day ? lineStarts(day.lines.map((l) => l.gurmukhi)) : null), [day]);
  // The audio leads once it plays: the reading-pace clock stops, so two guides never disagree.
  const stopFollow = follow.stop;
  useEffect(() => { if (mode !== 'follow') stopFollow(); }, [mode, stopFollow]);
  let active = -1, lit = false;
  if (mode === 'timed' && timings) {
    const v = kirtanAt(timings, listen.currentTime);
    const occ = v.current >= 0 ? timings.sequence[v.current] : null;
    active = occ ? index.get(occ.lineId) ?? -1 : -1;
    lit = v.lit;
  } else if (mode === 'rough' && starts) {
    active = roughLine(starts, listen.currentTime, listen.duration); // an estimate: a wash, never the gold "being read" edge
  } else if (follow.active >= 0) { active = follow.active; lit = true; }

  // ---------- the page follows the line, as the bani reader does (src/Reader.tsx) ----------
  const still = useMotionOff();
  const space = useMiniPlayerSpace();
  const scroller = useRef<ScrollView>(null);
  const view = useRef({ y: 0, h: 0, content: 0 });
  const listY = useRef(0);
  const lineBoxes = useRef(new Map<number, { y: number; h: number }>()); // by BaniDB line id, inside the list
  const ownUntil = useRef(0); // the page's own scroll is not taken for a hand scroll
  const userAt = useRef(0);
  const resume = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [caughtUp, setCaughtUp] = useState(0);
  const byHand = () => {
    userAt.current = Date.now();
    if (resume.current) clearTimeout(resume.current);
    resume.current = setTimeout(() => setCaughtUp((n) => n + 1), USER_SCROLL_PAUSE_MS + 50);
  };
  useEffect(() => () => { if (resume.current) clearTimeout(resume.current); }, []);
  const scrollOwn = useCallback((y: number, animated: boolean) => {
    ownUntil.current = Date.now() + (animated ? 800 : 250);
    scroller.current?.scrollTo({ y, animated: scrollAnimated(still, animated) });
  }, [still]);
  const toTop = useCallback(() => scrollOwn(0, false), [scrollOwn]);
  // Another day opened (the archive is at the foot of the page): start at its top, as a page newly opened.
  useEffect(() => { userAt.current = 0; toTop(); }, [want]);
  const activeId = active >= 0 ? day?.lines[active]?.id : undefined;
  useEffect(() => {
    if (activeId == null || Date.now() - userAt.current < USER_SCROLL_PAUSE_MS) return;
    const b = lineBoxes.current.get(activeId);
    // The mini player covers the foot of the page, so the middle is that of what can be seen.
    const to = scrollForLine(b && { y: listY.current + b.y, h: b.h }, { ...view.current, h: view.current.h - space });
    if (to != null) scrollOwn(to, true);
  }, [activeId, caughtUp, scrollOwn, space]);

  // Settings > Display: the Gurbani size, translation size and line spacing. While it is off the page is as it was.
  const display = useDisplay();
  const verse = display.enabled ? appState.settings.fontSize : 23;
  const spaced = (line: number) => ({ lineHeight: Math.ceil(line * display.lineSpacing) });
  const sized = (s: { fontSize?: number; lineHeight?: number }) => {
    const k = display.translationSize;
    return { fontSize: (s.fontSize ?? 16) * k, ...spaced((s.lineHeight ?? 25) * k) };
  };

  // Dates in the page's own language (its chips), not the app's or the phone's.
  const locale = pageLocale(lang);
  const pageWords = (en: string, v?: Record<string, string | number>) => chromeText(lang, en, v);
  // An earlier day is titled by its own date, also while it is still loading.
  const earlier = titleDate(day?.date ?? (want === 'today' ? null : want));
  const title = earlier ? dayLabel(earlier, locale, { year: true }) : tr('title', lang);
  if (!enabled) return <Screen style={column}><Stack.Screen options={{ title }} /><P style={{ textAlign: 'center' }}>{tr('off', lang)}</P></Screen>;

  const isToday = !day || day.date === indiaDate();
  const missing = problem === 'notyet' && !day && want !== 'today';
  const problemText = problem === 'noserver' ? 'needsServer' : problem === 'notyet' ? 'notYet' : 'loadFailed';
  const playLabel = (kind: 'hukamnama' | 'katha') => {
    const base = kind === 'hukamnama' ? tr('play', lang) : tr('katha', lang);
    return playing(kind) && listen.phase === 'playing' ? `${tr('pause', lang)}` : base;
  };
  // A centred line under the date or the buttons, in the face of its script.
  const note = (text: string, color = t.sub) => <Text style={[typo('small', text), { color, textAlign: 'center', marginTop: 8 }]}>{text}</Text>;

  return (
    <ScrollView
      ref={scroller}
      scrollEventThrottle={100}
      onLayout={(e) => { view.current.h = e.nativeEvent.layout.height; }}
      onContentSizeChange={(_, h) => { view.current.content = h; }}
      onScroll={(e) => { view.current.y = e.nativeEvent.contentOffset.y; if (Date.now() > ownUntil.current) byHand(); }}
      onScrollBeginDrag={byHand}
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={[column, { padding: 20, paddingBottom: 48 + space }]}
    >
      <ScrollTop.Provider value={toTop}>
      <Stack.Screen options={{ title }} />
      {loading && !day ? (polish ? <HukamLoading lang={lang} /> : <StateNote kind="loading" body={ct('Loading…')} />) : null}

      {problem === 'notyet' && !day && polish && !missing ? (
        <HukamNotYet
          lang={lang}
          reminded={reminded}
          time={reminderTime(appState.settings.reminderHour, appState.settings.reminderMinute)}
          onYesterday={() => router.setParams({ date: previousDate(indiaDate()) })}
          onRemind={() => { const r = appState.settings; setHukamReminder(true, r.reminderHour, r.reminderMinute).then(setReminded).catch(() => setReminded(false)); }}
        />
      ) : null}

      {problem === 'notyet' && !day && !missing ? <HukamAlert /> : null}

      {/* An earlier day the server has no record of: said as such, with the way back to today's. */}
      {missing ? <StateNote kind="error" body={tr('gapDay', lang, { from: dayLabel(want, locale, { year: true }) })} action={tr('backToToday', lang)} onAction={() => router.setParams({ date: '' })} /> : null}

      {problem && !day && !missing && !(polish && problem === 'notyet') ? (
        <StateNote kind="error" art={EmptyOffline} body={tr(problemText, lang)} action={problem === 'noserver' ? tr('openBanidb', lang) : tr('retry', lang)} onAction={problem === 'noserver' ? () => router.push('/hukamnama') : load} />
      ) : null}

      {day ? (
        <>
          {/* The head of the page: the arch, the date, where it was taken, then the two recordings. */}
          <ArchCrown style={{ maxWidth: 360, alignSelf: 'center' }} />
          <Text accessibilityRole="header" style={[typo('title', dayLabel(day.date, locale)), { color: t.ink, textAlign: 'center', marginTop: 4 }]}>{dayLabel(day.date, locale)}</Text>
          {note(calendarLine(new Date(day.date + 'T12:00:00'), pageWords, lang))}
          {note(tr('place', lang))}
          <Text style={[typo('label', tr('ang', lang)), { color: t.ink, textAlign: 'center', marginTop: 4 }]}>
            {[day.ang ? `${tr('ang', lang)} ${day.ang}` : null, day.time ? `${day.time} IST` : null].filter(Boolean).join(' · ')}
          </Text>
          {fromCache && (want !== 'today' || isStale(day.date)) ? note(tr('offline', lang)) : want === 'today' && isStale(day.date) ? note(tr('older', lang)) : null}
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 16 }}>
            {day.audio.hukamnama ? <Button title={playLabel('hukamnama')} tone="accent" icon={playing('hukamnama') && listen.phase === 'playing' ? 'pause' : 'play'} onPress={() => play('hukamnama')} accessibilityLabel={tr('hukamAudioLabel', lang, { label: playLabel('hukamnama') })} /> : null}
            {kathaReady ? <Button title={playLabel('katha')} tone="ghost" icon={playing('katha') && listen.phase === 'playing' ? 'pause' : 'mic-outline'} onPress={() => play('katha')} accessibilityLabel={tr('kathaAudioLabel', lang, { label: playLabel('katha') })} /> : null}
            {/* Saving again (Saved) unsaves it, or opens the folder sheet with Remove while Favourites folders are on. */}
            <Button title={barTr(isSaved ? 'barSaved' : 'barSave', lang)} tone="ghost" icon={isSaved ? 'heart' : 'heart-outline'} onPress={() => saveItem({ key: saveKey, title: '' })}
              accessibilityLabel={tr('saveLabel', lang, { label: barTr(isSaved ? 'barSaved' : 'barSave', lang), date: dayLabel(day.date, locale) })} />
          </View>
          {(playing('hukamnama') || playing('katha')) && (listen.phase === 'loading' || listen.phase === 'buffering') ? note(tr('loadingAudio', lang)) : null}
          {failed ? <Text style={[typo('bodyStrong', tr('audioFailed', lang)), { color: t.danger, textAlign: 'center', marginTop: 8 }]} accessibilityLiveRegion="polite">{tr('audioFailed', lang)}</Text> : null}
          {kathaNo ? note(tr(isToday ? 'kathaLater' : 'kathaMissing', lang)) : null}
          {!day.audio.hukamnama ? note(tr('noAudio', lang)) : null}
          {/* On the website, SGPC's page cannot be shown inside the app, so the credit has no link there (owner, 20 Dec 2026). */}
          {isDeadHere(day.credit.page) ? (
            <Text style={[typo('small', tr('credit', lang)), { color: t.sub, textAlign: 'center', marginTop: 4 }]}>{tr('credit', lang)}</Text>
          ) : (
          <Pressable onPress={() => openLink(day.credit.page)} accessibilityRole="link" style={{ minHeight: MIN_TOUCH, justifyContent: 'center', marginTop: 4 }}>
            <Text style={[typo('small', tr('credit', lang)), { color: t.sub, textAlign: 'center' }]}>{tr('credit', lang)} · <Text style={{ textDecorationLine: 'underline' }}>{tr('openSgpc', lang)}</Text></Text>
          </Pressable>
          )}

          {want === 'today' ? <View style={{ marginBottom: 8 }}><HukamAlert /></View> : null}

          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }} accessibilityRole="radiogroup">
            {LANGS.map((l) => <Pill key={l} label={LANG_NAMES[l]} active={lang === l} icon={lang === l ? 'checkmark' : undefined} onPress={() => setLang(l)} />)}
          </View>

          <View style={{ marginTop: 16, paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.line }}>
            {mode === 'timed' ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: MIN_TOUCH }}>
                <Icon name="musical-notes" size={20} color={t.icon} />
                <Text style={[typo('label', tr('karaoke', lang)), { color: t.ink, flexShrink: 1 }]}>{tr('karaoke', lang)}</Text>
              </View>
            ) : mode === 'rough' ? (
              <View style={{ gap: 4, alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: MIN_TOUCH }}>
                  <Icon name="volume-high" size={20} color={t.icon} />
                  <Text style={[typo('label', tr('rough', lang)), { color: t.ink, flexShrink: 1 }]}>{tr('rough', lang)}</Text>
                </View>
                <Text style={[typo('small', tr('roughHint', lang)), { color: t.sub, textAlign: 'center' }]}>{tr('roughHint', lang)}</Text>
              </View>
            ) : (
              <View style={{ gap: 8 }}>
                <View style={{ alignItems: 'center' }}>
                  <Pill label={follow.running ? tr('stop', lang) : `${tr('follow', lang)}: ${tr('start', lang)}`} icon={follow.running ? 'stop' : 'play'} active={follow.running} onPress={follow.toggle} />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <Pill label={tr('slower', lang)} icon="remove" onPress={() => follow.setWpm(follow.wpm - WPM_STEP)} disabled={follow.wpm <= MIN_WPM} />
                  <Text style={[typo('label', tr('wpm', lang)), { color: t.ink }]}>{follow.wpm} {tr('wpm', lang)}</Text>
                  <Pill label={tr('faster', lang)} icon="add" onPress={() => follow.setWpm(follow.wpm + WPM_STEP)} disabled={follow.wpm >= MAX_WPM} />
                </View>
                <Text style={[typo('small', tr('followHint', lang)), { color: t.sub, textAlign: 'center' }]}>{tr('followHint', lang)}</Text>
              </View>
            )}
          </View>

          {/* The reading: lines on the page; the one being sung or followed gets a wash, and a gold edge while it is lit. */}
          {/* FixedText: these lines follow the Gurbani and translation sizes (Settings > Display), not the App text size. */}
          <FixedText>
          <View style={{ marginTop: 20, gap: 4 }} onLayout={(e) => { listY.current = e.nativeEvent.layout.y; }}>
            {day.lines.map((l, i) => {
              const a = aidsFor(l, lang);
              const on = i === active;
              const centre = l.heading ? ({ textAlign: 'center' } as const) : null;
              const small = typo('small', a.translit), body = [typo('body', a.meaning), hasGurmukhi(a.meaning) && meaningFace];
              return (
                <View key={l.id} onLayout={(e) => { const { y, height } = e.nativeEvent.layout; lineBoxes.current.set(l.id, { y, h: height }); }} style={{ paddingVertical: 10, paddingHorizontal: 8, borderRadius: radius.chip, borderWidth: 1, borderColor: on && lit ? t.accent : 'transparent', backgroundColor: on ? (lit ? t.sand : t.mint) : 'transparent' }}
                  accessibilityLabel={on ? ct('Now: {line}', { line: l.gurmukhi }) : undefined}>
                  <GText size={l.heading ? verse * 0.8 : verse} muted={l.heading} style={[centre, spaced(GURMUKHI_LINE(l.heading ? verse * 0.8 : verse))]}>{l.gurmukhi}</GText>
                  {a.translit ? <Text style={[small, sized(small), { color: t.sub, marginTop: 2, fontStyle: lang === 'en' ? 'italic' : 'normal' }]}>{a.translit}</Text> : null}
                  {a.meaning ? <Text style={[body, sized(StyleSheet.flatten(body)), { color: t.sub, marginTop: 4 }]}>{a.meaningLang === 'en' ? a.meaning : tidyMeaning(a.meaning)}</Text> : null}
                </View>
              );
            })}
          </View>
          </FixedText>
          {note(tr('textCredit', lang))}
        </>
      ) : null}

      {archive.items.length ? (
        <View>
          <Divider />
          <SectionTitle title={tr('archive', lang)} />
          {!isToday || want !== 'today' ? <View style={{ alignSelf: 'flex-start' }}><Pill label={tr('backToToday', lang)} icon="sunny-outline" onPress={() => router.setParams({ date: '' })} /></View> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {/* A day the server has no record of is said to be missing, never jumped over (archiveRows). */}
            {archiveRows(archive.items, archive.asOf).map((row) => {
              if (!('item' in row)) {
                const said = tr(row.days > 1 ? 'gapDays' : 'gapDay', lang, { from: dayLabel(row.from, locale, { year: true }), to: dayLabel(row.to, locale, { year: true }) });
                return <Text key={row.from} style={[typo('small', said), { color: t.sub, width: '100%', paddingVertical: 4 }]}>{said}</Text>;
              }
              const x = row.item;
              return <Pill key={x.date} label={`${dayLabel(x.date, locale, { year: true })}${x.ang ? ` · ${tr('angLabel', lang, { n: x.ang })}` : ''}`} active={day?.date === x.date} icon={x.karaoke ? 'musical-notes-outline' : x.audio ? 'volume-medium-outline' : undefined}
                onPress={() => router.setParams({ date: x.date })} accessibilityLabel={`${dayLabel(x.date, locale)}${x.ang ? `, ${tr('angLabel', lang, { n: x.ang })}` : ''}`} />;
            })}
          </View>
        </View>
      ) : null}
      </ScrollTop.Provider>
    </ScrollView>
  );
}
