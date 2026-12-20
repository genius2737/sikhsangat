import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, Card, P, Pill, Screen, SectionTitle, type, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { LANGS, LANG_NAMES, indiaDate, type HukamDay, type Lang } from '@/dailyhukamnama/logic';
import { loadDay } from '@/dailyhukamnama/api';
import { getHukamnamaWithMeta } from '@/api/banidb';
import { CARD_H, CARD_W, WALL_H, WALL_W, cardFileName, verseCardSvg, wallpaperSvg } from '@/sharecard/logic';
import { shareCard } from '@/sharecard/share';
import { formatTime, setFeatureDaily, type Permission } from '@/notifications';
import { DEFAULT_PREFS, REMINDER_ID, cleanPrefs, dayFromBaniDB, pickPangti, toCardVerse, tr, type Prefs, type Reminder } from '@/dailyquote/logic';

// Pangti of the day (feat_daily_quote): one line of today's Hukamnama as a card or a phone wallpaper, saved or shared
// as a picture, with an optional daily reminder. Gurbani text is BaniDB's, unchanged. The day comes from our server's
// Today's Hukamnama record when that feature is on, and otherwise straight from BaniDB, so it works on its own.
const PREFS_KEY = 'sangat-saathi:daily-quote:v1';

export default function DailyQuote() {
  const t = useTheme();
  const { on } = useContent();
  const enabled = on('daily_quote');
  const serverDay = on('daily_hukamnama');
  const [prefs, setPrefsState] = useState<Prefs>(DEFAULT_PREFS);
  const [kind, setKind] = useState<'card' | 'wallpaper'>('card');
  const [day, setDay] = useState<HukamDay | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [problem, setProblem] = useState<'' | 'failed'>('');
  const [loading, setLoading] = useState(true);
  const [perm, setPerm] = useState<Permission>('granted');
  const lang = prefs.lang;

  useEffect(() => { AsyncStorage.getItem(PREFS_KEY).then((s) => setPrefsState(cleanPrefs(s))).catch(() => {}); }, []);
  const setPrefs = useCallback((p: Prefs) => { setPrefsState(p); AsyncStorage.setItem(PREFS_KEY, JSON.stringify(p)).catch(() => {}); }, []);

  const load = useCallback(() => {
    if (!enabled) return;
    setLoading(true); setProblem('');
    const today = indiaDate();
    const fromBaniDB = () => getHukamnamaWithMeta().then((m) => {
      // A saved copy without a date cannot be placed in time: it is not shown as today's.
      if (m.fromCache && !m.date) throw new Error('saved copy has no date');
      const d = dayFromBaniDB(m, today);
      if (!d) throw new Error('no lines');
      return { day: d, fromCache: m.fromCache && d.date < today };
    });
    // Our server first when Today's Hukamnama is on (same day as that screen); BaniDB when it has nothing, or when the
    // server's answer is an older saved copy (the newer of the two days is shown).
    const fromServer = () => loadDay('today').then((r) => (r.fromCache && r.day.date < today
      ? fromBaniDB().then((b) => (b.day.date > r.day.date ? b : r), () => r) : r));
    (serverDay ? fromServer().catch(fromBaniDB) : fromBaniDB())
      .then((r) => { setDay(r.day); setFromCache(r.fromCache); })
      .catch(() => { setDay(null); setProblem('failed'); })
      .finally(() => setLoading(false));
  }, [enabled, serverDay]);
  useEffect(load, [load]);

  const title = tr('title', lang);
  if (!enabled) return <Screen><Stack.Screen options={{ title }} /><Card><P>{tr('off', lang)}</P></Card></Screen>;

  const pangti = pickPangti(day, lang);
  const make = async () => {
    if (!pangti) return;
    const v = toCardVerse(pangti);
    try {
      if (kind === 'wallpaper') await shareCard(wallpaperSvg(v), cardFileName('wallpaper'), WALL_W, WALL_H);
      else await shareCard(verseCardSvg(v), cardFileName('verse'), CARD_W, CARD_H);
    } catch { Alert.alert(tr('imageFailed', lang)); }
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
      <SectionTitle title={tr('language', lang)} />
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {LANGS.map((l: Lang) => <Pill key={l} label={LANG_NAMES[l]} active={l === lang} onPress={() => setPrefs({ ...prefs, lang: l })} accessibilityLabel={LANG_NAMES[l]} />)}
      </View>

      {loading && !day ? <ActivityIndicator style={{ marginTop: 40 }} color={t.icon} accessibilityLabel={tr('loading', lang)} /> : null}

      {problem && !day ? (
        <Card style={{ marginTop: 16 }}>
          <Text style={[typo('body', tr(problem, lang)), { color: t.ink }]}>{tr(problem, lang)}</Text>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
            <Button title={tr('retry', lang)} icon="refresh" onPress={load} />
          </View>
        </Card>
      ) : null}

      {day && !pangti ? <Card style={{ marginTop: 16 }}><P>{tr('empty', lang)}</P></Card> : null}

      {pangti ? (
        <>
          <Card tone="navy" style={{ padding: 20, marginTop: 16 }}>
            <Text style={[typo('title', pangti.gurmukhi), { color: t.onNavy }]} accessibilityLanguage="pa">{pangti.gurmukhi}</Text>
            {pangti.meaning ? <Text style={[typo('body', pangti.meaning), { color: t.onNavySub, marginTop: 12 }]}>{pangti.meaning}</Text> : null}
            <Text style={[type.small, { color: t.onNavySub, marginTop: 10 }]}>
              {[pangti.ang ? `${tr('ang', lang)} ${pangti.ang}` : null, pangti.date !== indiaDate() ? pangti.date : null].filter(Boolean).join(' · ')}
            </Text>
            {fromCache ? <Text style={[type.small, { color: t.onNavySub, marginTop: 6 }]}>{tr('offline', lang)}</Text> : null}
          </Card>

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
            <Pill label={tr('card', lang)} active={kind === 'card'} onPress={() => setKind('card')} />
            <Pill label={tr('wallpaper', lang)} active={kind === 'wallpaper'} onPress={() => setKind('wallpaper')} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            {/* One button: the website downloads the picture; a phone opens the share sheet, which also saves it. */}
            <Button title={tr(Platform.OS === 'web' ? 'save' : 'saveShare', lang)} icon={Platform.OS === 'web' ? 'download' : 'share-outline'} onPress={make} />
          </View>
          <Text style={[type.small, { color: t.ink, marginTop: 12 }]}>{tr('source', lang)}</Text>
        </>
      ) : null}

      <SectionTitle title={tr('reminder', lang)} />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Pill label={prefs.reminder.enabled ? `${tr('reminder', lang)}: ${formatTime(prefs.reminder.hour, prefs.reminder.minute)}` : tr('reminder', lang)}
            active={prefs.reminder.enabled} icon="notifications" onPress={() => setReminder({ ...prefs.reminder, enabled: !prefs.reminder.enabled })}
            accessibilityLabel={`${tr('reminder', lang)} ${formatTime(prefs.reminder.hour, prefs.reminder.minute)}`} />
          <Button title="−15" tone="ghost" onPress={() => shift(-15)} accessibilityLabel={tr('earlier', lang)} />
          <Button title="+15" tone="ghost" onPress={() => shift(15)} accessibilityLabel={tr('later', lang)} />
        </View>
        {perm !== 'granted' ? <Text style={[type.small, { color: t.ink, marginTop: 10 }]}>{tr('blocked', lang)}</Text> : null}
      </Card>
    </Screen>
  );
}
