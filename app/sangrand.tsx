import React, { useCallback, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Reader } from '@/Reader';
import { getBani } from '@/api/banidb';
import { Button, column, GText, Screen, type, typo, useTheme } from '@/ui';
import { dateLocale, useChrome, useChromeLang, useHeaderTitle } from '@/chrome/useChrome';
import { dateIn } from '@/chrome/dates';
import { ArchCrown } from '@/art/ornament';
import { API_URL, useContent } from '@/content';
import { SaveButton } from '@/favourites/FavSheet';
import { saveLink, saveListen } from '@/favourites/recordings';
import type { ListenItem } from '@/listen/logic';
import { useListen } from '@/listen/PlayerProvider';
import SilentChoice from '@/listen/SilentChoice';
import { useToday } from '@/simran/hooks';
import { useEmbedTurn } from '@/inpage/hooks';
import OfficialEmbed from '@/listen/OfficialEmbed';
import { isAllowedEmbed } from '@/links/embed';
import { ReviewGate, useSection } from '@/review/components';
import { BARAH_MAHA_BANI, FLAG, pauriOfMonth, pauriRange } from '@/review/logic';
import { monthLabel, monthLabelGurmukhi, sangrandDates, sangrandNow } from '@/review/sangrand';

// Sangrand Hukamnama (feat_sangrand, waiting for review: backend/review.js), opened from the Hukamnama screen. On each
// Sangrand the sangat reads the pauri of Barah Maha Majh (Guru Arjan Dev Ji, Ang 133-136) for the month that begins; this
// screen shows that pauri for the current Bikrami month (src/calendar/astro.ts), with the text from BaniDB in the
// shared reader (Hindi meaning and Hindi script where BaniDB has them).
// Audio (owner v5, part 2.3): the dashboard can set a hosted file or an allowed official player for the reading; the
// server sends it only once a permission or licence note is recorded (backend/review.js, sangrandAudio). Without one,
// the text alone is shown, as before. The text always stays.
const SANGRAND_PLACE = { baniId: BARAH_MAHA_BANI, granth: 'G', part: true }; // the whole bani's recordings, over one month of it
const SANGRAND_TEXT = {
  listen: 'Listen to the reading',
  pause: 'Pause',
  failed: 'The audio is not playing right now. The reading is below.',
};

export default function Sangrand() {
  const t = useTheme();
  const ct = useChrome();
  const words = useChromeLang();
  const title = useHeaderTitle();
  const { shown } = useSection(FLAG.sangrand);
  const today = useToday(); // a page left open overnight turns to the new month on the Sangrand itself
  const now = useMemo(() => sangrandNow(), [today]); // eslint-disable-line react-hooks/exhaustive-deps
  const load = useCallback(async () => {
    const verses = await getBani(BARAH_MAHA_BANI);
    const r = pauriRange(verses.map((v) => v.gurmukhi), pauriOfMonth(now.month));
    if (!r) throw new Error('The month could not be found in Barah Maha');
    return verses.slice(r[0], r[1] + 1);
  }, [now.month]);
  // The head of the reading: which month begins, in both scripts, and what is read. The month is named with its
  // calendar, as on the Hukamnama card that opens this screen ("Poh (Nanakshahi)"), since the Bikrami month starts later.
  const centre = { textAlign: 'center' } as const;
  const name = monthLabel(now.month, 'nanakshahi', ct, words);
  const headline = now.isToday ? ct('Today is the Sangrand of {name}', { name }) : ct('{name} began on {date}', { name, date: dateIn(now.sangrand, dateLocale(words), { year: true }) });
  const dates = sangrandDates(now, ct, dateLocale(words));
  const source = ct('Barah Maha Majh, Guru Arjan Dev Ji (Ang 133 to 136): the pauri for this month.');
  const header = (
    <View style={{ marginBottom: 20, alignItems: 'center' }}>
      <ArchCrown style={{ maxWidth: 320, alignSelf: 'center' }} />
      <Text accessibilityRole="header" style={[typo('title', headline), centre, { color: t.ink, marginTop: 4 }]}>{headline}</Text>
      <GText size={20} style={[centre, { marginTop: 4 }]}>{`${monthLabelGurmukhi(now.month, 'nanakshahi')} ਦੀ ਸੰਗਰਾਂਦ`}</GText>
      <Text style={[typo('body', ct("The month's reading, as read in the gurdwara on Sangrand.")), centre, { color: t.ink, marginTop: 8 }]}>{ct("The month's reading, as read in the gurdwara on Sangrand.")}</Text>
      <Text style={[typo('small', dates), centre, { color: t.sub, marginTop: 6 }]}>{dates}</Text>
      <Text style={[typo('small', source), centre, { color: t.sub, marginTop: 6 }]}>{source}</Text>
      <SangrandAudio monthKey={now.sangrandKey} />
    </View>
  );
  const gate = (child: React.ReactNode) => <ReviewGate flag={FLAG.sangrand} name="Sangrand">{child}</ReviewGate>;
  // Switched off: the gate's own message, with the page's margins.
  if (!shown) return <Screen style={column}><Stack.Screen options={{ title: title('Sangrand') }} />{gate(null)}</Screen>;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: title('Sangrand') }} />
      {gate(<View style={{ flex: 1 }}><Reader key={now.sangrandKey} place={SANGRAND_PLACE} id={'sangrand:' + now.sangrandKey} load={load} header={header} /></View>)}
    </View>
  );
}

function SangrandAudio({ monthKey }: { monthKey: string }) {
  const t = useTheme();
  const ct = useChrome();
  const { content } = useContent();
  const listen = useListen();
  const { round, pressed } = useEmbedTurn(); // one sound at a time
  const [failed, setFailed] = useState(false);
  const url = String(content.config.sangrand_audio_url || '');
  const title = String(content.config.sangrand_audio_title || '') || ct('Sangrand reading');
  if (!url) return null;
  if (failed) return <Text style={[typo('small', ct(SANGRAND_TEXT.failed)), { color: t.sub, marginTop: 10 }]}>{ct(SANGRAND_TEXT.failed)}</Text>;
  if (isAllowedEmbed(url)) return <View style={{ marginTop: 12, alignSelf: 'stretch' }}><View style={{ alignSelf: 'flex-end' }}><SaveButton item={saveLink(url, title)} /></View><OfficialEmbed key={round} onPressed={pressed} url={url} title={title} onFailed={() => setFailed(true)} /></View>;
  if (!/^https:\/\//i.test(url)) return null;
  const key = `vyakhya:sangrand-${monthKey}`;
  const mine = listen.item?.key === key;
  const playing = mine && listen.phase !== 'paused' && listen.phase !== 'error';
  const item: ListenItem = { key, id: `sangrand-${monthKey}`, kind: 'sangrand', url, title, artist: '', theme: '', note: '', license: '', credit: title };
  return (
    <View style={{ marginTop: 12, alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Button
        title={playing ? ct('Pause') : ct('Listen to the reading')}
        icon={playing ? 'pause' : 'play'}
        onPress={() => (mine ? listen.toggle() : listen.play(item))}
      />
      <SaveButton item={saveListen(item, API_URL)} />
      </View>
      {mine ? <SilentChoice style={{ marginTop: 12 }} /> : null}
      {mine && listen.phase === 'error' && listen.silent.step !== 'failed' ? <Text style={[typo('small', ct(SANGRAND_TEXT.failed)), { color: t.sub, marginTop: 6 }]}>{ct(SANGRAND_TEXT.failed)}</Text> : null}
    </View>
  );
}
