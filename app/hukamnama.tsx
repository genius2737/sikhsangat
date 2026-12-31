import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Reader, type ReaderFollow } from '@/Reader';
import type { Verse } from '@/api/banidb';
import { dropSaved, hukamKey, justUnsaved, keepSaved } from '@/favourites/savedHukam';
import { NotYet, loadArchive } from '@/dailyhukamnama/api';
import { openDate, openToday, type Opened } from '@/dailyhukamnama/current';
import { askedDay, dayLabel, indiaDate, isStale, nextDate, previousDate, reminderTime, titleDate, tr, type ArchiveItem } from '@/dailyhukamnama/logic';
import { DayAudioRow, EarlierDays } from '@/dailyhukamnama/parts';
import { HukamLoading, HukamNotYet } from '@/dailyhukamnama/States';
import { useDayAudio } from '@/dailyhukamnama/useDayAudio';
import { useStale } from '@/dailyhukamnama/useStale';
import { useAppLang } from '@/onboarding/store';
import { useApp } from '@/store';
import { Button, column, ListGroup, ListItem, Pill, Screen, typo, usePolish, useTheme } from '@/ui';
import { EmptyOffline } from '@/art/objects';
import { loadMessage } from '@/offline/logic';
import { ArchCrown } from '@/art/ornament';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { HukamAlert } from '@/alerts/HukamAlert';
import { API_URL, useContent } from '@/content';
import { FLAG } from '@/review/logic';
import { calendarLine, monthLabel, sangrandDates, sangrandNow } from '@/review/sangrand';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';
import { chromeText } from '@/words/words';
import { pageLocale } from '@/chrome/dates';
import { FeatureGate } from '@/page/WayOn';
import { StateNote } from '@/page/parts';
import { usePaathPrefs } from '@/paath/hooks';
import { lineMs, WPM_STEP, MAX_WPM, MIN_WPM } from '@/paath/logic';
import { setHukamReminder } from '@/notifications';
import { shareWords } from '@/share';

// Hukamnama: the one page for the Hukamnama of Sachkhand Sri Harmandir Sahib, today's or an earlier day's (?date=YYYY-MM-DD).
// Top to bottom: the date and where it was taken; Play and Katha; the letters and meanings; the shabad in the shared reader
// (its bar has Save, text size, Find and Follow along); then the alert, the Sangrand and the earlier days.
// Two switches, and it opens with either: feat_hukamnama (the shabad from BaniDB) and feat_daily_hukamnama (the server's
// record: the two recordings from SGPC, the time of issue, lines that follow the audio, and the earlier days). With one
// off, only its own parts are missing. /daily-hukamnama, the address of the page this one took in, comes here too.

// The Sehaj Paath recording that reads these Angs is offered in the reader's bar; the day's own audio is SGPC's, above.
const HUKAM_PLACE = { granth: 'G', quiet: true };

export default function HukamnamaGated() {
  return <FeatureGate flag="hukamnama" or="daily_hukamnama" title="Hukamnama"><Hukamnama /></FeatureGate>;
}

function Hukamnama() {
  const t = useTheme();
  const ct = useChrome();
  const words = useChromeLang();
  const polish = usePolish();
  const { on } = useContent();
  const { state: appState, isFav } = useApp();
  const lang = useAppLang();
  const locale = pageLocale(lang);
  const pageWords = (en: string, v?: Record<string, string | number>) => chromeText(lang, en, v);
  const { date } = useLocalSearchParams<{ date?: string }>();
  const want = askedDay(date); // an earlier day; null: today's
  const serverOn = on('daily_hukamnama');
  const withServer = serverOn && !!API_URL;

  // ---------- the day ----------
  const [now, setNow] = useState<Opened | null>(null);
  const [reminded, setReminded] = useState<boolean | null>(null); // false: asked, and reminders cannot be shown here
  const [problem, setProblem] = useState<'' | 'notyet' | 'slow' | 'error'>('');
  // The copy on the phone opens at once; when another day's then comes from the network, the page opens again on it.
  const [again, setAgain] = useState(0);
  const fresh = useRef<Opened | null>(null); // that answer itself, so the page opened again shows it without asking a second time
  const asked = useRef(0); // an answer for a day that is no longer the one asked for is dropped
  const wasSaved = useRef(false);
  wasSaved.current = !!want && isFav(hukamKey(want));
  const load = useCallback(async (): Promise<Verse[]> => {
    const mine = ++asked.current;
    const live = () => mine === asked.current;
    let first = fresh.current;
    fresh.current = null;
    let early: Opened | null = null; // it came before the first copy was on the page
    const later = (f: Opened) => {
      if (!live()) return;
      if (!first) { early = f; return; }
      if (f.day.date !== first.day.date) { fresh.current = f; setAgain((n) => n + 1); }
      setNow(f);
    };
    try {
      first ??= want ? await openDate(want, serverOn, wasSaved.current, later) : await openToday(serverOn, later);
    } catch (e) {
      if (live()) { setNow(null); setProblem(e instanceof NotYet ? 'notyet' : (e as { code?: string } | null)?.code === 'slow' ? 'slow' : 'error'); }
      throw e;
    }
    if (live()) { setNow(first); setProblem(''); }
    if (early) later(early);
    return first.verses;
  }, [serverOn, want]);
  // The day on screen goes when another is asked for, so no shabad ever stands under another day's date.
  const shown = now && (want ? now.day.date === want : true) ? now : null;
  const day = shown?.day ?? null;
  const onDate = want ?? day?.date ?? indiaDate();
  useEffect(() => { setNow(null); setProblem(''); return () => { asked.current++; }; }, [want, serverOn]);
  const retry = () => { setProblem(''); setAgain((n) => n + 1); };
  // Yesterday's still on the page the next morning: today's is asked for behind it and opens when it is there.
  useStale(want ? null : day?.date ?? null, !!problem && !shown, () => {
    if (problem && !shown) { retry(); return; }
    const mine = asked.current, had = day?.date ?? '';
    const take = (f: Opened) => { if (mine === asked.current && f.day.date > had) { fresh.current = f; setNow(f); setAgain((n) => n + 1); } };
    openToday(serverOn, take).then(take, () => {});
  });

  const [archive, setArchive] = useState<{ items: ArchiveItem[]; asOf: string }>({ items: [], asOf: '' });
  useEffect(() => { if (withServer) loadArchive().then(setArchive).catch(() => {}); else setArchive({ items: [], asOf: '' }); }, [withServer, want]);
  // From today's, an earlier day opens over it, so Back comes to today's again; from day to day it stays one page.
  const openDay = (d: string) => (want || !d ? router.setParams({ date: d }) : router.push({ pathname: '/hukamnama', params: { date: d } }));

  // ---------- Save (the reader's bar) keeps the shabad itself, under the date of the Hukamnama ----------
  const saveKey = hukamKey(onDate);
  const isSaved = isFav(saveKey);
  // Unsaved here (Saved tapped again, or Remove in the folder sheet): its kept copy goes too. Saved again on a saved
  // day's own page, the copy it was opened from is kept again.
  const lastSave = useRef<{ key: string; saved: boolean } | null>(null);
  useEffect(() => {
    const snap = shown ? { date: shown.day.date, ang: shown.day.ang, verses: shown.verses, recovered: shown.recovered } : null;
    if (isSaved && snap) keepSaved(AsyncStorage, snap).catch(() => {});
    else if (snap && justUnsaved(lastSave.current, saveKey, isSaved)) dropSaved(AsyncStorage, onDate).catch(() => {});
    lastSave.current = snap ? { key: saveKey, saved: isSaved } : null;
  }, [isSaved, shown, onDate, saveKey]);

  // ---------- the recordings, and the line they have reached ----------
  const audio = useDayAudio(serverOn ? day : null, lang);
  const heads = useMemo(() => new Set(day?.lines.filter((l) => l.heading).map((l) => String(l.id))), [day]);
  // Follow along at a reading pace, with Paath audio off (with it on, the reader's bar has the same already).
  const { wpm, setWpm } = usePaathPrefs();
  const follow: ReaderFollow | undefined = serverOn ? {
    start: tr('follow', lang), stop: tr('stop', lang), note: tr('followHint', lang), next: pageWords('Next line'), paceLabel: tr('wpm', lang),
    pace: wpm, paces: [wpm - WPM_STEP, wpm, wpm + WPM_STEP].filter((n) => n >= MIN_WPM && n <= MAX_WPM), paceName: String, setPace: setWpm, lineMs,
  } : undefined;

  // ---------- the parts ----------
  // Sangrand (feat_sangrand, waiting for review: backend/review.js): the month's pauri of Barah Maha, on its own screen.
  // On the day itself it stands above the shabad, on other days below it.
  const month = on(FLAG.sangrand) && !want ? sangrandNow() : null;
  const sangrand = month ? (
    <View style={{ alignSelf: 'stretch', marginTop: 16 }}>
      <ListGroup>
        <ListItem label={ct(month.isToday ? 'Today is the Sangrand of {name}' : 'Sangrand of {name}', { name: monthLabel(month.month, 'nanakshahi', ct, words) })} detail={ct("The month's pauri of Barah Maha Majh. {dates}", { dates: sangrandDates(month, ct, dateLocale(words)) })} onPress={() => router.push('/sangrand' as never)} />
      </ListGroup>
    </View>
  ) : null;
  // Make a picture (feat_status_cards): the closing lines of the day on screen, ready to save or send, and any others by choice.
  const picture = day && on('status_cards') ? (
    <View style={{ marginTop: 12, alignItems: 'center' }}>
      <Button title={ct('Make a picture')} icon="image" tone="ghost" onPress={() => router.push((isStale(day.date) ? { pathname: '/status-cards', params: { date: day.date } } : '/status-cards') as never)} />
    </View>
  ) : null;
  const earlier = <EarlierDays archive={archive} shown={day?.date ?? null} lang={lang} onOpen={openDay} onToday={want && !day ? () => openDay('') : undefined} />; // with a day on the page, its heading has the way back to today's
  // Pangti of the day (feat_daily_quote): one line of today's Hukamnama as a picture. It has no tile of its own while this page is on.
  const pangti = want || !day || isStale(day.date) || !on('daily_quote') ? null : (
    <View style={{ alignSelf: 'stretch', marginTop: 16 }}>
      <ListGroup>
        <ListItem icon="image" label={ct('Pangti of the day')} detail={ct('One line each day, also as a phone wallpaper')} onPress={() => router.push('/daily-quote')} />
      </ListGroup>
    </View>
  );
  const alert = want ? null : <View style={{ marginTop: 16 }}><HukamAlert /></View>;
  // An earlier day is titled by its own date, also while it is still loading.
  const old = titleDate(day?.date ?? want);
  const title = old ? dayLabel(old, locale, { year: true }) : tr('title', lang);
  const head = <Stack.Screen options={{ title }} />;
  const note = (text: string, live = false) => <Text style={[typo('small', text), { color: t.sub, textAlign: 'center', marginTop: 4 }]} accessibilityLiveRegion={live ? 'polite' : undefined}>{text}</Text>;

  if (problem && !shown) {
    const missing = problem === 'notyet' && !!want;
    return (
      <Screen>
        {head}
        {problem === 'notyet' && !want && polish ? (
          <HukamNotYet
            lang={lang}
            reminded={reminded}
            time={reminderTime(appState.settings.reminderHour, appState.settings.reminderMinute)}
            onYesterday={() => openDay(previousDate(indiaDate()))}
            onRemind={() => { const r = appState.settings; setHukamReminder(true, r.reminderHour, r.reminderMinute).then(setReminded).catch(() => setReminded(false)); }}
          />
        ) : missing ? <StateNote kind="error" body={tr('gapDay', lang, { from: dayLabel(want, locale, { year: true }) })} />
          : problem === 'slow' ? <StateNote kind="error" art={EmptyOffline} body={ct(loadMessage({ code: 'slow' }, false))} action={ct('Try again')} onAction={retry} /> // no answer in time, said apart from no connection, as the reader does
          : <StateNote kind="error" art={EmptyOffline} body={tr(problem === 'notyet' ? 'notYet' : 'loadFailed', lang)} action={tr('retry', lang)} onAction={retry} />}
        {alert}
        {earlier}
      </Screen>
    );
  }

  // The date, the place, the Ang and the time of issue crown the page, as a heading would at the top of a manuscript leaf.
  const after = want ? nextDate(want) : null;
  const header = day ? (
    <View style={{ marginBottom: 24, alignItems: 'center' }}>
      <ArchCrown style={{ maxWidth: 320 }} />
      <Text accessibilityRole="header" style={[typo('title', dayLabel(day.date, locale)), { color: t.ink, textAlign: 'center', marginTop: 4 }]}>{dayLabel(day.date, locale)}</Text>
      {note(tr('place', lang))}
      <Text style={[typo('label', tr('ang', lang)), { color: t.ink, textAlign: 'center', marginTop: 4 }]}>{[day.ang ? `${tr('ang', lang)} ${day.ang}` : null, day.time ? `${day.time} IST` : null].filter(Boolean).join(' · ')}</Text>
      {want && isSaved ? note(ct(shown?.recovered ? 'Saved Hukamnama: BaniDB’s text for the date you saved.' : 'Saved Hukamnama')) : null}
      {!want && isStale(day.date) ? note(tr(shown?.fromCache ? 'offline' : 'older', lang), true) : null}
      {withServer ? <DayAudioRow day={day} audio={audio} lang={lang} /> : null}
      {picture}
      {/* The day before, and the day after an earlier one: the whole list is under the shabad. */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 12 }}>
        <Pill label={dayLabel(previousDate(day.date), locale, {})} icon="chevron-back" accessibilityLabel={ct('Hukamnama of {date}', { date: dayLabel(previousDate(day.date), locale) })} onPress={() => openDay(previousDate(day.date))} />
        {after ? <Pill label={dayLabel(after, locale, {})} icon="chevron-forward" accessibilityLabel={ct('Hukamnama of {date}', { date: dayLabel(after, locale) })} onPress={() => openDay(after)} /> : null}
        {want ? <Pill label={tr('backToToday', lang)} icon="sunny-outline" onPress={() => openDay('')} /> : null}
      </View>
      {month?.isToday ? sangrand : null}
    </View>
  ) : null;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {head}
      <Reader noSections fromTop place={HUKAM_PLACE} key={`${want ?? 'today'}:${serverOn}:${again}`} id={saveKey} saveKey={saveKey} load={load}
        lead={audio.lead} follow={follow} heading={(v) => heads.has(v.id)} header={header}
        pictureOf={title}
        loading={polish ? <View style={[column, { paddingHorizontal: 24 }]}><HukamLoading lang={lang} /></View> : undefined}
        onShare={(words) => { shareWords({ title, message: [title, day?.ang ? tr('angLabel', lang, { n: day.ang }) : '', words, tr('place', lang), 'BaniDB (banidb.com)'].filter(Boolean).join('\n\n') }); }}
        footer={<>{day ? note(calendarLine(new Date(day.date + 'T12:00:00'), pageWords, lang)) : null}{pangti}{alert}{month && !month.isToday ? sangrand : null}{earlier}<FeedbackLink screen="hukamnama" /></>} />
    </View>
  );
}
