import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { P, column, typo, useTheme } from '@/ui';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { NothingYet, ReviewGate, Sources } from '@/review/components';
import { WordLangChooser } from '@/reading/LanguageChooser';
import { InLangs } from '@/reading/Written';
import { GuruNumber } from '@/gurus/GuruCards';
import { Action } from '@/gurdwaras/Action';
import { placeParams, pressWay } from '@/gurdwaras/params';
import { FLAG } from '@/review/logic';
import { byPart, said, toStops, type Stop } from '@/discover/logic';

// The journeys of Guru Nanak Dev Ji (feat_journeys, waiting for the owner: backend/review.js): every stop in order, joined by
// a line, with what happened there and its place on the app's own map screen. Part of Sikh History.
export default function Journeys() {
  const t = useTheme();
  const ct = useChrome();
  const { content } = useContent();
  const stops = useMemo(() => toStops(content.journeys), [content.journeys]);
  const sources = useMemo(() => [...new Set(stops.flatMap((s) => s.sources.filter((x) => !x.startsWith('Map point:'))))], [stops]);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]}>
      <Stack.Screen options={{ title: ct('Journeys of Guru Nanak Dev Ji') }} />
      <ReviewGate flag={FLAG.journeys} name={ct('Journeys of Guru Nanak Dev Ji')}>
        {stops.length ? <>
          <P muted style={{ marginBottom: 12 }}>{ct('Guru Nanak Dev Ji walked with Bhai Mardana Ji for more than twenty years to share God’s Name. Books differ on the order and the years.')}</P>
          <WordLangChooser />
          {byPart(stops).map((g) => (
            <View key={g.part} style={{ marginTop: 24 }}>
              <Text accessibilityRole="header" style={[typo('title', ct(g.title)), { color: t.ink, marginBottom: 12 }]}>{ct(g.title)}</Text>
              {g.stops.map((s, i) => <StopRow key={s.id} s={s} last={i === g.stops.length - 1} />)}
            </View>
          ))}
          <Sources list={sources} />
          <Text style={[typo('small', ct('Maps: © OpenStreetMap contributors.')), { color: t.sub, marginTop: 12 }]}>{ct('Maps: © OpenStreetMap contributors.')}</Text>
        </> : <NothingYet />}
      </ReviewGate>
    </ScrollView>
  );
}

function StopRow({ s, last }: { s: Stop; last: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const place = said(s.place, lang);
  const toMap = () => { pressWay(false); router.push({ pathname: '/gurdwara-map', params: placeParams({ lat: s.lat as number, lon: s.lon as number, name: place }) } as never); };
  return (
    <View style={{ flexDirection: 'row', gap: 14 }}>
      <View style={{ alignItems: 'center' }}>
        <GuruNumber n={s.n} size={36} />
        {last ? null : <View style={{ flex: 1, width: 2, backgroundColor: t.line, marginVertical: 4 }} />}
      </View>
      <View style={{ flex: 1, paddingBottom: 22 }}>
        <Text accessibilityRole="header" style={[typo('heading', place), { color: t.ink, marginTop: 4 }]}>{place}</Text>
        <View style={{ marginTop: 4 }}><InLangs texts={s.story}>{(x) => <P>{x}</P>}</InLangs></View>
        {s.lat !== null && s.lon !== null ? <View style={{ flexDirection: 'row', marginTop: 10 }}><Action icon="map-outline" label={ct('Map')} a11y={ct('Map of {name}, shown in the app', { name: place })} onPress={toMap} /></View> : null}
      </View>
    </View>
  );
}
