import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, Card, P, Pill, Screen, SectionTitle, type, typo, useTheme } from '@/ui';
import { API_URL, useContent } from '@/content';
import { LANGS, LANG_NAMES, dayLabel, isStale, type HukamDay, type Lang } from '@/dailyhukamnama/logic';
import { loadCurrent } from '@/dailyhukamnama/current';
import { useStale } from '@/dailyhukamnama/useStale';
import { CARD_H, CARD_W, WALL_H, WALL_W, cardFileName, verseCardSvg, wallpaperSvg } from '@/sharecard/logic';
import { shareCard } from '@/sharecard/share';
import { tell } from '@/ask';
import { pageLocale } from '@/chrome/dates';
import { ensurePermission, formatTime, setFeatureDaily, type Permission } from '@/notifications';
import { DEFAULT_PREFS, PREFS_KEY, REMINDER_ID, cleanPrefs, pickPangti, toCardVerse, tr, type Prefs, type Reminder } from '@/dailyquote/logic';
import { effectiveQuotePref, quoteMeaning } from '@/dailyquote/meaning';
import { AidLines } from '@/reading/AidLines';
import { tidyMeaning } from '@/reader/closing';
import { LanguageChooser } from '@/reading/LanguageChooser';
import { useReading } from '@/reading/useReading';
import { isSavedQuote, quoteKey, toSaved } from '@/dailyquote/saved';
import { useSavedQuotes } from '@/dailyquote/savedStore';
import { fullShabad } from '@/dailyquote/alone';
import { PageLanguage } from '@/listen/PageLanguage';
import { usePangtiRule } from '@/dailyquote/useRule';
import { useApp } from '@/store';
import { useChromeLang } from '@/chrome/useChrome';

// Pangti of the day (feat_daily_quote): one line of today's Hukamnama as a card or a phone wallpaper, saved or shared
// as a picture, with an optional daily reminder. Gurbani text is BaniDB's, unchanged. The day comes from loadCurrent
// (src/dailyhukamnama/current.ts), the same resolver as the Hukamnama page, so all of them show one day: our
// server's record while Today's Hukamnama is on, or BaniDB's today, whichever is newer. An earlier day keeps its date.
// A line is offered only when it may stand alone (src/dailyquote/alone.ts), for the card, the wallpaper and the screen the
// reminder opens alike, and Read the full shabad is always under it.
// The letters and meanings chosen on the page (feat_quote_meaning_toggle, src/reading), Saved quotes (feat_saved_quotes) and the Pangti's own meaning choice in
// Settings (feat_meaning_by_section): src/dailyquote/meaning.ts and saved.ts. All three off: the screen is as before.

export default function DailyQuote() {
  const t = useTheme();
  const { on } = useContent();
  const enabled = on('daily_quote');
  const serverDay = on('daily_hukamnama');
  const pills = on('quote_meaning_toggle');
  const savedOn = on('saved_quotes');
  const { state } = useApp();
  const pref = effectiveQuotePref(state.settings.quoteMeaning, on('meaning_by_section'));
  const saved = useSavedQuotes();
  const rule = usePangtiRule();
  // The app language until a language is chosen here (docs/DESIGN-RULES.md, Language); a reminder saved does not fix it.
  const app = useChromeLang();
  const [kept, setPrefsState] = useState<Prefs | null>(null);
  const prefs = useMemo<Prefs>(() => (kept?.own ? kept : { ...(kept ?? DEFAULT_PREFS), lang: app }), [kept, app]);
  const [kind, setKind] = useState<'card' | 'wallpaper'>('card');
  const [day, setDay] = useState<HukamDay | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [problem, setProblem] = useState<'' | 'failed'>('');
  const [loading, setLoading] = useState(true);
  const [perm, setPerm] = useState<Permission>('granted');
  const lang = prefs.lang;

  useEffect(() => {
    AsyncStorage.getItem(PREFS_KEY).then((s) => {
      const p = s ? cleanPrefs(s) : null;
      if (p) setPrefsState(p);
      if (p?.reminder.enabled && Platform.OS !== 'web') ensurePermission(false).then(setPerm); // on here, but the phone may no longer allow it
    }).catch(() => {});
  }, []);
  const setPrefs = useCallback((p: Prefs) => { setPrefsState(p); AsyncStorage.setItem(PREFS_KEY, JSON.stringify(p)).catch(() => {}); }, []);

  const load = useCallback(() => {
    if (!enabled) return;
    setLoading(true); setProblem('');
    const show = (r: { day: HukamDay; fromCache: boolean }) => { setDay(r.day); setFromCache(r.fromCache); };
    loadCurrent(serverDay, show)
      .then(show)
      .catch(() => { setProblem('failed'); }) // an earlier day already on the page stays there
      .finally(() => setLoading(false));
  }, [enabled, serverDay]);
  useEffect(load, [load]);
  useStale(day?.date ?? null, !!problem && !day, load);

  const picked = useMemo(() => pickPangti(day, lang, pref, rule), [day, lang, pref, rule]);
  const reading = useReading(useMemo(() => (picked ? [picked.aids] : null), [picked]));
  const title = tr('title', lang);
  if (!enabled) return <Screen><Stack.Screen options={{ title }} /><Card><P>{tr('off', lang)}</P></Card></Screen>;

  const pangti = picked;
  // The letters and meanings every Gurbani page shares, unless Settings holds a choice of the Pangti's own.
  const shared = pills && pref === 'same';
  const whole = day ? fullShabad({ ang: day.ang }, on, !!API_URL) : null;
  const readWhole = whole ? <Button title={tr('fullShabad', lang)} icon="book" tone="ghost" onPress={() => router.push(whole as never)} /> : null;
  const missing = pangti && !shared ? quoteMeaning(pangti.meanings, pref, lang).chosenMissing : false;
  const isSaved = pangti ? isSavedQuote(saved.list, quoteKey(pangti)) : false;
  const make = async () => {
    if (!pangti) return;
    // The picture has room for one meaning: the first of those on the page.
    const first = reading.order.find((k) => reading.meanings[k] && pangti.meanings[k]);
    const v = toCardVerse(shared ? { ...pangti, meaning: first ? pangti.meanings[first] : '' } : pangti, lang);
    try {
      if (kind === 'wallpaper') await shareCard(wallpaperSvg(v), cardFileName('wallpaper'), WALL_W, WALL_H);
      else await shareCard(verseCardSvg(v), cardFileName('verse'), CARD_W, CARD_H);
    } catch { tell(tr('imageFailed', lang)); }
  };

  const setReminder = async (r: Reminder) => {
    setPrefs({ ...prefs, reminder: r });
    const res = await setFeatureDaily(REMINDER_ID, r, tr('reminderTitle', lang), tr('reminderBody', lang), '/daily-quote', true);
    setPerm(res);
    if (r.enabled && res !== 'granted') setPrefs({ ...prefs, reminder: { ...r, enabled: false } });
  };
  const shift = (mins: number) => {
    const total = (prefs.reminder.hour * 60 + prefs.reminder.minute + mins + 1440) % 1440;
    setReminder({ ...prefs.reminder, hour: Math.floor(total / 60), minute: total % 60 });
  };

  return (
    <Screen>
      <Stack.Screen options={{ title }} />
      {/* While the letters and meanings are chosen on the page, this is only the language of its words, so it is at the end. */}
      {pills ? null : <SectionTitle title={tr('language', lang)} />}
      {pills ? null : (<View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {LANGS.map((l: Lang) => <Pill key={l} label={LANG_NAMES[l]} active={l === lang} onPress={() => setPrefs({ ...prefs, lang: l, own: true })} accessibilityLabel={LANG_NAMES[l]} />)}
        </View>)}

      {loading && !day ? <ActivityIndicator style={{ marginTop: 40 }} color={t.icon} accessibilityLabel={tr('loading', lang)} /> : null}

      {problem && !day ? (
        <Card style={{ marginTop: 16 }}>
          <Text style={[typo('body', tr(problem, lang)), { color: t.ink }]}>{tr(problem, lang)}</Text>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
            <Button title={tr('retry', lang)} icon="refresh" onPress={load} />
          </View>
        </Card>
      ) : null}

      {day && !pangti ? (
        <Card style={{ marginTop: 16 }}>
          <P>{tr(day.lines.some((l) => !l.heading) ? 'held' : 'empty', lang)}</P>
          {readWhole ? <View style={{ flexDirection: 'row', marginTop: 14 }}>{readWhole}</View> : null}
        </Card>
      ) : null}

      {pangti ? (
        <>
          <Card tone="navy" style={{ padding: 20, marginTop: 16 }}>
            <Text style={[typo('title', pangti.gurmukhi), { color: t.onNavy }]} accessibilityLanguage="pa">{pangti.gurmukhi}</Text>
            {shared ? <AidLines line={pangti.aids} reading={reading} raw navy /> : pangti.meaning ? <Text style={[typo('body', pangti.meaning), { color: t.onNavySub, marginTop: 12 }]}>{tidyMeaning(pangti.meaning)}</Text> : null}
            <Text style={[typo('small', tr('ang', lang)), { color: t.onNavySub, marginTop: 10 }]}>
              {[pangti.ang ? `${tr('ang', lang)} ${pangti.ang}` : null, isStale(pangti.date) ? dayLabel(pangti.date, pageLocale(lang)) : null].filter(Boolean).join(' · ')}
            </Text>
            {/* An earlier day is never passed off as today's: it says so, and why when the phone is offline. */}
            {isStale(pangti.date) ? <Text style={[typo('small', tr(fromCache ? 'offline' : 'older', lang)), { color: t.onNavySub, marginTop: 6 }]} accessibilityLiveRegion="polite">{tr(fromCache ? 'offline' : 'older', lang)}</Text> : null}
          </Card>
          {readWhole ? <View style={{ flexDirection: 'row', marginTop: 12 }}>{readWhole}</View> : null}

          {shared ? <LanguageChooser have={reading.have} style={{ marginTop: 16, marginBottom: 0 }} /> : null}
          {missing ? <Text style={[typo('small', tr('meaningMissing', lang)), { color: t.ink, marginTop: 6 }]} accessibilityLiveRegion="polite">{tr('meaningMissing', lang)}</Text> : null}

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
            <Pill label={tr('card', lang)} active={kind === 'card'} onPress={() => setKind('card')} />
            <Pill label={tr('wallpaper', lang)} active={kind === 'wallpaper'} onPress={() => setKind('wallpaper')} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            {/* One button: the website downloads the picture; a phone opens the share sheet, which also saves it. */}
            <Button title={tr(Platform.OS === 'web' ? 'save' : 'saveShare', lang)} icon={Platform.OS === 'web' ? 'download' : 'share-outline'} onPress={make} />
            {/* Saved quotes: kept on this phone, listed on the Saved screen; pressed again it is taken out. */}
            {savedOn ? <Button title={tr(isSaved ? 'savedQuote' : 'saveQuote', lang)} icon={isSaved ? 'heart' : 'heart-outline'} tone="ghost" onPress={() => saved.toggle(toSaved(pangti))} /> : null}
          </View>
          <Text style={[typo('small', tr('source', lang)), { color: t.ink, marginTop: 12 }]}>{tr('source', lang)}</Text>
        </>
      ) : null}

      <SectionTitle title={tr('reminder', lang)} />
      {/* A web page cannot remind anyone while it is closed, so the website offers no switch that would do nothing. */}
      {Platform.OS === 'web' ? <Card><P>{tr('reminderPhone', lang)}</P></Card> : (
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Pill label={prefs.reminder.enabled ? `${tr('reminder', lang)}: ${formatTime(prefs.reminder.hour, prefs.reminder.minute)}` : tr('reminder', lang)}
            active={prefs.reminder.enabled} icon="notifications" onPress={() => setReminder({ ...prefs.reminder, enabled: !prefs.reminder.enabled })}
            accessibilityLabel={`${tr('reminder', lang)} ${formatTime(prefs.reminder.hour, prefs.reminder.minute)}`} />
          <Button title="−15" tone="ghost" onPress={() => shift(-15)} accessibilityLabel={tr('earlier', lang)} />
          <Button title="+15" tone="ghost" onPress={() => shift(15)} accessibilityLabel={tr('later', lang)} />
        </View>
        {perm !== 'granted' ? <Text style={[typo('small', tr('blocked', lang)), { color: t.ink, marginTop: 10 }]}>{tr('blocked', lang)}</Text> : null}
      </Card>
      )}
      {pills ? <PageLanguage lang={lang} setLang={(l) => setPrefs({ ...prefs, lang: l, own: true })} /> : null}
    </Screen>
  );
}
