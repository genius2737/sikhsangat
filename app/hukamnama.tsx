import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Reader } from '@/Reader';
import type { Verse } from '@/api/banidb';
import { getHukamnamaOn } from '@/api/banidb';
import { dateOfKey, dropSaved, hukamKey, justUnsaved, keepSaved, loadSaved } from '@/favourites/savedHukam';
import { loadCurrent, type Current } from '@/dailyhukamnama/current';
import { dayLabel, indiaDate, isStale, tr } from '@/dailyhukamnama/logic';
import { useAppLang } from '@/onboarding/store';
import { useApp } from '@/store';
import { ListGroup, ListItem, type, typo, useTheme } from '@/ui';
import { ArchCrown } from '@/art/ornament';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { HukamAlert } from '@/alerts/HukamAlert';
import { router } from 'expo-router';
import { useContent } from '@/content';
import { FLAG } from '@/review/logic';
import { calendarLine, monthLabel, sangrandDates, sangrandNow } from '@/review/sangrand';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';
import { pageLocale } from '@/chrome/dates';
import { FeatureGate } from '@/page/WayOn';

// Behind feat_hukamnama, like its tiles: an address, a saved item or a reminder cannot open it while it is off.
// The Sehaj Paath recording that reads these Angs, in the player; SGPC's own audio of the day is on Today's Hukamnama, so
// nothing is said here about there being none.
const HUKAM_PLACE = { granth: 'G', quiet: true };

export default function HukamnamaGated() {
  return <FeatureGate flag="hukamnama" title="Hukamnama"><Hukamnama /></FeatureGate>;
}

function Hukamnama() {
  const t = useTheme();
  const ct = useChrome();
  const words = useChromeLang();
  const { on } = useContent();
  const { isFav } = useApp();
  // ?date=YYYY-MM-DD opens the saved Hukamnama of that day; without it, today's.
  const { date } = useLocalSearchParams<{ date?: string }>();
  const savedDate = typeof date === 'string' ? dateOfKey(hukamKey(date)) : null;
  // Sangrand (feat_sangrand, waiting for review: backend/review.js): the month's pauri of Barah Maha, on its own screen.
  const month = on(FLAG.sangrand) && !savedDate ? sangrandNow() : null;
  const sangrand = month ? (
    <ListGroup>
      <ListItem label={ct(month.isToday ? 'Today is the Sangrand of {name}' : 'Sangrand of {name}', { name: monthLabel(month.month, 'nanakshahi', ct, words) })} detail={ct("The month's pauri of Barah Maha Majh. {dates}", { dates: sangrandDates(month, ct, dateLocale(words)) })} onPress={() => router.push('/sangrand' as never)} />
    </ListGroup>
  ) : null;
  const lang = useAppLang();
  const serverOn = on('daily_hukamnama');
  const [now, setNow] = useState<Current | null>(null);
  const [kept, setKept] = useState<{ date: string; ang: number | null; verses: Verse[]; recovered?: boolean } | null>(null);
  const [shown, setShown] = useState<Verse[] | null>(null);
  // The same resolver as Today's Hukamnama, so both screens show the same shabad, date and time; a saved one comes from its own copy.
  // The copy on the phone opens at once (loadCurrent); when another day's then comes from the network, the page opens again on it.
  const [again, setAgain] = useState(0);
  const fresh = useRef<Current | null>(null); // that answer itself, so the page opened again shows it without asking a second time
  const load = useCallback(async (): Promise<Verse[]> => {
    let verses: Verse[];
    if (savedDate) {
      const s = await loadSaved(AsyncStorage, savedDate, getHukamnamaOn);
      setKept(s);
      verses = s.verses;
    } else {
      const came = fresh.current;
      fresh.current = null;
      const c: Current = came ?? await loadCurrent(serverOn, (f) => { if (f.day.date !== c.day.date) { fresh.current = f; setAgain((n) => n + 1); } setNow(f); });
      setNow(c);
      verses = c.verses ?? c.day.lines.map((l) => ({ id: String(l.id), gurmukhi: l.gurmukhi, english: l.english, translit: l.translit, punjabi: l.punjabi, hindi: l.hindi, hindiTranslit: l.translitHi, ang: l.ang ?? undefined }));
    }
    setShown(verses);
    return verses;
  }, [serverOn, savedDate]);
  const day = savedDate ? undefined : now?.day;
  const onDate = savedDate ?? day?.date;
  const ang = savedDate ? kept?.ang : day?.ang;
  // Saving keeps the shabad itself, under the date of the Hukamnama.
  const saveKey = hukamKey(onDate ?? indiaDate());
  const isSaved = isFav(saveKey);
  // Unsaved here (Saved tapped again, or Remove in the folder sheet): its kept copy goes too. Saved again on a saved
  // day's own page, the copy it was opened from is kept again.
  const lastSave = useRef<{ key: string; saved: boolean } | null>(null);
  useEffect(() => {
    const snap = day && shown ? { date: day.date, ang: day.ang, verses: shown } : savedDate && kept ? kept : null;
    if (isSaved && snap) keepSaved(AsyncStorage, snap).catch(() => {});
    else if (onDate && justUnsaved(lastSave.current, saveKey, isSaved)) dropSaved(AsyncStorage, onDate).catch(() => {});
    lastSave.current = onDate && snap ? { key: saveKey, saved: isSaved } : null;
  }, [isSaved, day, shown, kept, savedDate, onDate, saveKey]);
  const centred = { color: t.sub, textAlign: 'center', marginTop: 4 } as const;
  // The date, Ang, time of issue and source crown the page, as a heading would at the top of a manuscript leaf.
  const header = onDate && (day || kept) ? (
    <View style={{ marginBottom: 24, alignItems: 'center' }}>
      <ArchCrown style={{ maxWidth: 320 }} />
      <Text style={[typo('label', tr('ang', lang)), { color: t.ink, textAlign: 'center' }]}>{[dayLabel(onDate, pageLocale(lang)), ang ? `${tr('ang', lang)} ${ang}` : null, day?.time ? `${day.time} IST` : null].filter(Boolean).join(' · ')}</Text>
      <Text style={[typo('small', calendarLine(new Date(onDate + 'T12:00:00'), ct, words)), centred]}>{calendarLine(new Date(onDate + 'T12:00:00'), ct, words)}</Text>
      <Text style={[typo('small', tr('place', lang)), centred]}>{tr('place', lang)}</Text>
      {savedDate ? <Text style={[typo('small', ct('Saved Hukamnama')), centred]}>{ct(kept?.recovered ? 'Saved Hukamnama: BaniDB’s text for the date you saved.' : 'Saved Hukamnama')}</Text> : null}
      {day && isStale(day.date) ? <Text style={[typo('small', tr(now?.fromCache ? 'offline' : 'older', lang)), centred]} accessibilityLiveRegion="polite">{tr(now?.fromCache ? 'offline' : 'older', lang)}</Text> : null}
    </View>
  ) : null;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: ct('Hukamnama') }} />
      {/* Send feedback (feat_feedback, off by default): the link renders nothing while it is off. */}
      <Reader noSections place={HUKAM_PLACE} key={savedDate ?? `${serverOn}:${again}`} id={hukamKey(onDate ?? indiaDate())} saveKey={saveKey} load={load} header={<>{header}{sangrand}{savedDate ? null : <View style={{ marginBottom: 24 }}><HukamAlert /></View>}</>} footer={<FeedbackLink screen="hukamnama" />} />
    </View>
  );
}
