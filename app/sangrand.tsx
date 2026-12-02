import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Reader } from '@/Reader';
import { getBani } from '@/api/banidb';
import { Button, P, fonts, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import OfficialEmbed from '@/listen/OfficialEmbed';
import { isAllowedEmbed } from '@/links/embed';
import { ReviewGate } from '@/review/components';
import { BARAH_MAHA_BANI, FLAG, pauriOfMonth, pauriRange } from '@/review/logic';
import { sangrandNow } from '@/review/sangrand';

// Sangrand Hukamnama (feat_sangrand, waiting for review: backend/review.js), opened from the Hukamnama screen. On each
// Sangrand the sangat reads the pauri of Barah Maha Majh (Guru Arjan Dev Ji, Ang 133-136) for the month that begins; this
// screen shows that pauri for the current Bikrami month (src/calendar/astro.ts), with the text from BaniDB in the
// shared reader (Hindi meaning and Hindi script where BaniDB has them).
// Audio (owner v5, part 2.3): the dashboard can set a hosted file or an allowed official player for the reading; the
// server sends it only once a permission or licence note is recorded (backend/review.js, sangrandAudio). Without one,
// the text alone is shown, as before. The text always stays.
const SANGRAND_TEXT = {
  listen: 'Listen to the reading',
  pause: 'Pause',
  failed: 'The audio is not playing right now. The reading is below.',
};
const longDate = (y: number, m: number, d: number) => new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

export default function Sangrand() {
  const t = useTheme();
  const now = useMemo(() => sangrandNow(), []);
  const load = useCallback(async () => {
    const verses = await getBani(BARAH_MAHA_BANI);
    const r = pauriRange(verses.map((v) => v.gurmukhi), pauriOfMonth(now.month));
    if (!r) throw new Error('The month could not be found in Barah Maha');
    return verses.slice(r[0], r[1] + 1);
  }, [now.month]);
  const header = (
    <View style={{ marginBottom: 20 }}>
      <Text style={[type.overline, { color: t.sub }]}>{`SANGRAND · ${now.name.toUpperCase()}`}</Text>
      <Text style={[type.title, { color: t.ink, marginTop: 6 }]}>{now.isToday ? `Today is the Sangrand of ${now.name}` : `${now.name} began on ${longDate(now.sangrand.y, now.sangrand.m, now.sangrand.d)}`}</Text>
      <Text style={[type.body, { color: t.ink, fontFamily: fonts.gurmukhi, marginTop: 4 }]}>{`${now.gurmukhi} ਦੀ ਸੰਗਰਾਂਦ`}</Text>
      <Text style={[type.small, { color: t.sub, marginTop: 6 }]}>Barah Maha Majh, Guru Arjan Dev Ji (Ang 133 to 136): the pauri for this month. Text from BaniDB.</Text>
      <SangrandAudio monthKey={now.sangrandKey} />
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: 'Sangrand' }} />
      <SangrandGate>
        <Reader id={'sangrand:' + now.sangrandKey} load={load} header={header} />
      </SangrandGate>
    </View>
  );
}

function SangrandAudio({ monthKey }: { monthKey: string }) {
  const t = useTheme();
  const { content } = useContent();
  const listen = useListen();
  const [failed, setFailed] = useState(false);
  const url = String(content.config.sangrand_audio_url || '');
  const title = String(content.config.sangrand_audio_title || '') || 'Sangrand reading';
  if (!url) return null;
  if (failed) return <Text style={[type.small, { color: t.sub, marginTop: 10 }]}>{SANGRAND_TEXT.failed}</Text>;
  if (isAllowedEmbed(url)) return <View style={{ marginTop: 12 }}><OfficialEmbed url={url} title={title} onFailed={() => setFailed(true)} /></View>;
  if (!/^https:\/\//i.test(url)) return null;
  const key = `vyakhya:sangrand-${monthKey}`;
  const mine = listen.item?.key === key;
  const playing = mine && listen.phase !== 'paused' && listen.phase !== 'error';
  return (
    <View style={{ marginTop: 12, alignSelf: 'flex-start' }}>
      <Button
        title={playing ? SANGRAND_TEXT.pause : SANGRAND_TEXT.listen}
        icon={playing ? 'pause' : 'play'}
        onPress={() => (mine ? listen.toggle() : listen.play({ key, id: `sangrand-${monthKey}`, kind: 'vyakhya', url, title, artist: '', theme: '', note: '', license: '', credit: title }))}
      />
      {mine && listen.phase === 'error' ? <Text style={[type.small, { color: t.sub, marginTop: 6 }]}>{SANGRAND_TEXT.failed}</Text> : null}
    </View>
  );
}

// The reader fills the screen; the gate's own note and the off message sit above it in a small scroll area.
function SangrandGate({ children }: { children: React.ReactNode }) {
  return (
    <ReviewGate flag={FLAG.sangrand} name="Sangrand">
      <ScrollView style={{ flexGrow: 0, maxHeight: 140 }} contentContainerStyle={{ padding: 16, paddingBottom: 0 }}>
        <P muted>The month's reading, as read in the gurdwara on Sangrand.</P>
      </ScrollView>
      <View style={{ flex: 1 }}>{children}</View>
    </ReviewGate>
  );
}
