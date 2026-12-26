import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { column, ListGroup, ListItem, MIN_TOUCH, P, raised, Screen, SectionTitle, type, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { audioShown, BANIDB_CREDIT, GOOGLE_MAP_CREDIT, OSM_CREDIT, fontsShown, KHANDA_CREDIT, photosShown, type SourceRow } from '@/credits/records';
import { openLink } from '@/links/open';
import { isDeadHere } from '@/links/useWebDead';
import { HomeButton } from '@/page/WayOn';
import { useChrome } from '@/chrome/useChrome';

// Credits (jobs 121 and 122, feat_credits_page): the text source, the fonts, every picture and the audio sources with
// their licences. Each list comes from src/credits/records.ts; a list with no rows is hidden, never shown as a dummy.
function LinkRow({ row, label }: { row: SourceRow; label: string }) {
  const t = useTheme();
  const ct = useChrome();
  const inPhoneApp = ct('The source page opens inside the Sangat Saathi phone app.');
  const by = ct('By {name}', { name: ct(row.by) });
  const licence = `${ct('Licence: {name}.', { name: ct(row.licence) })}${row.checked ? ' ' + ct('Checked {date}.', { date: row.checked }) : ''}`;
  return (
    <View style={[raised(t), { padding: 16, marginBottom: 12 }]}>
      <Text style={[typo('heading', row.title), { color: t.ink }]}>{row.title}</Text>
      <Text style={[typo('body', by), { color: t.sub }]}>{by}</Text>
      <Text style={[typo('body', licence), { color: t.sub }]}>{licence}</Text>
      {row.note ? <Text style={[typo('small', ct(row.note)), { color: t.sub, marginTop: 4 }]}>{ct(row.note)}</Text> : null}
      {/* On the website, a source page it cannot show gets no link; the credit itself stays (owner, 20 Dec 2026). */}
      {/* 24 Dec 2026: the row then says so plainly, in place of the link. */}
      {isDeadHere(row.link) ? (
        <Text style={[typo('small', inPhoneApp), { color: t.sub, marginTop: 4 }]}>{inPhoneApp}</Text>
      ) : (
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${label}: ${row.title}`}
        onPress={() => openLink(row.link)}
        style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}
      >
        <Text style={[typo('label', label), { color: t.ink, textDecorationLine: 'underline' }]}>{label}</Text>
      </Pressable>
      )}
    </View>
  );
}

export default function Credits() {
  const ct = useChrome();
  const { on } = useContent();
  const photos = photosShown().map((r) => ({ id: r.id, title: r.title, by: r.author, licence: r.licence, link: r.source, checked: r.checked, note: r.note }));
  const fonts = fontsShown();
  const audio = audioShown();
  if (!on('credits_page')) return <Screen style={column}><Stack.Screen options={{ title: ct('Credits') }} /><P muted>{ct('Credits are not switched on.')}</P><HomeButton /></Screen>;
  return (
    <Screen style={column}>
      <Stack.Screen options={{ title: ct('Credits') }} />
      <SectionTitle title={ct('Gurbani')} />
      <P muted>{ct(BANIDB_CREDIT)}</P>
      <SectionTitle title={ct('Maps')} />
      <P muted>{ct(OSM_CREDIT)}</P>
      {on('gurdwara_google_map') ? <P muted style={{ marginTop: 8 }}>{ct(GOOGLE_MAP_CREDIT)}</P> : null}
      {photos.length ? <SectionTitle title={ct('Pictures')} /> : null}
      {photos.map((r) => <LinkRow key={r.id} row={r} label={ct('Source and licence')} />)}
      <SectionTitle title={ct('Drawings')} />
      <P muted>{ct(KHANDA_CREDIT)}</P>
      <P muted>{ct('The Ik Onkar sign and all other drawings in the app were drawn for Sangat Saathi.')}</P>
      {fonts.length ? <SectionTitle title={ct('Fonts')} /> : null}
      {fonts.map((r) => <LinkRow key={r.id} row={r} label={ct('Font page')} />)}
      {audio.length ? <SectionTitle title={ct('Audio')} /> : null}
      {audio.map((r) => <LinkRow key={r.id} row={r} label={ct('Source page')} />)}
      <SectionTitle title={ct('Privacy policy')} />
      <ListGroup><ListItem icon="lock-closed" label={ct('Privacy policy')} detail={ct('What stays on your device, and what is sent')} href="/privacy" /></ListGroup>
    </Screen>
  );
}
