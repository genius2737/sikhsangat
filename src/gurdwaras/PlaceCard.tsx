import React, { useEffect, useRef, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { IconName, MIN_TOUCH, radius, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LANGAR_SERVED, Place, aboutKm, directionsUrl, formatKm, hoursIn, mapName, shownName } from './logic';
import { openMap, sharePlace } from './hooks';
import { HISTORIC_ID } from './checked';
import { mapKinds } from './maps';
import { openLink } from '@/links/open';
import { useContent } from '@/content';
import { isDeadHere } from '@/links/useWebDead';
import { useChrome, useChromeLang, useSaid, dateLocale } from '@/chrome/useChrome';
import { useMyGurdwaras } from './mineHooks';
import { isFollowed, visitDay, visitText } from './mine';

function Action({ icon, label, onPress, a11y }: { icon: IconName; label: string; onPress: () => void; a11y: string }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 16, borderRadius: radius.control, borderWidth: 1, borderColor: t.line, flexDirection: 'row', alignItems: 'center', gap: 6 }, pressed && { opacity: 0.7 }]}
    >
      <Icon name={icon} size={18} color={t.icon} />
      <Text style={[typo('label', label), { color: t.ink }]}>{label}</Text>
    </Pressable>
  );
}

// What OpenStreetMap knows about the place, on the card itself (feat_gurdwara_details): the address, the timings in
// plain words and langar, each only when the map has that tag (langar is never assumed). Calm layout with no photo: no
// licensed picture source is approved. Map and Directions open our Gurdwara map screen (app/gurdwara-map.tsx) with Google's
// and OpenStreetMap's own maps, inside the app (owner rule 30 Nov 2026: nothing sends the person to another app); on the
// website, with the Google map switched off, there are no directions to show and that button is left out. Phone and website are under Details, and only when the map has them: the phone number is text to read
// and copy, the app never opens the dialler.
function Facts({ p }: { p: Place }) {
  const t = useTheme();
  const ct = useChrome();
  const hours = p.hours ? hoursIn(p.hours, ct) : '';
  const say = useSaid();
  const langar = p.langar === LANGAR_SERVED ? ct(LANGAR_SERVED) : say(p.langar ?? '');
  if (!hours && !p.langar) return null;
  return (
    <View style={{ marginTop: 8, gap: 4 }}>
      {hours ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }} accessible accessibilityLabel={`${ct('Timings')}: ${hours}`}>
          <Icon name="time-outline" size={18} color={t.icon} />
          <Text style={[typo('body', hours), { color: t.ink, flex: 1 }]}>{hours}</Text>
        </View>
      ) : null}
      {p.langar ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <Icon name="people-outline" size={18} color={t.icon} />
          <Text style={[typo('body', langar), { color: t.ink, flex: 1 }]}>{langar}</Text>
        </View>
      ) : null}
      {hours ? <Text style={[typo('small', ct('Timings from OpenStreetMap. Please check with the Gurdwara.')), { color: t.sub }]}>{ct('Timings from OpenStreetMap. Please check with the Gurdwara.')}</Text> : null}
    </View>
  );
}

// The phone number: text that can be selected, and a Copy button (the app never opens the dialler). Copying works the
// same on the phone and the website (expo-clipboard); if a browser refuses, the person is told to select the number.
function Contact({ p }: { p: Place }) {
  const t = useTheme();
  const ct = useChrome();
  const [copied, setCopied] = useState<'' | 'ok' | 'failed'>('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const copy = async () => {
    let ok = false;
    try { ok = (await Clipboard.setStringAsync(p.phone ?? '')) !== false; } catch { ok = false; }
    setCopied(ok ? 'ok' : 'failed');
    if (ok) AccessibilityInfo.announceForAccessibility?.(ct('Number copied'));
    if (timer.current) clearTimeout(timer.current);
    if (ok) timer.current = setTimeout(() => setCopied(''), 2000);
  };
  const row = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, minHeight: MIN_TOUCH };
  return (
    <View style={{ marginTop: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: t.line, gap: 2 }}>
      {p.phone ? (
        <>
          <View style={[row, { flexWrap: 'wrap' }]}>
            <View style={[row, { flexShrink: 1 }]} accessible accessibilityLabel={`${ct('Phone')} ${p.phone}`}>
              <Icon name="call-outline" size={18} color={t.icon} />
              <Text selectable style={[type.body, { color: t.ink }]}>{p.phone}</Text>
            </View>
            <Action icon={copied === 'ok' ? 'checkmark' : 'copy-outline'} label={copied === 'ok' ? ct('Number copied') : ct('Copy number')}
              a11y={`${ct('Copy number')} ${p.phone}`} onPress={copy} />
          </View>
          {copied === 'failed' ? (
            <Text accessibilityLiveRegion="polite" style={[typo('small', ct('Could not copy. Select the number to copy it.')), { color: t.sub }]}>{ct('Could not copy. Select the number to copy it.')}</Text>
          ) : null}
        </>
      ) : null}
      {p.website ? (
        <Pressable onPress={() => openLink(p.website!, { title: shownName(p.name), source: ct('Gurdwara website') })} accessibilityRole="link" accessibilityLabel={`${ct('Website')}: ${shownName(p.name)}`} style={row}>
          <Icon name="globe-outline" size={18} color={t.icon} />
          <Text numberOfLines={1} style={[typo('body', p.website.replace(/^https?:\/\/(www\.)?/i, '')), { color: t.ink, textDecorationLine: 'underline', flexShrink: 1 }]}>{p.website.replace(/^https?:\/\/(www\.)?/i, '')}</Text>
        </Pressable>
      ) : null}
      <Text style={[typo('small', ct('Details come from OpenStreetMap.')), { color: t.sub }]}>{ct('Details come from OpenStreetMap.')}</Text>
    </View>
  );
}

// `about`: measured from the person's own approximate place, so the distance says about.
export function PlaceCard({ p, about }: { p: Place; about?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const name = shownName(p.name);
  const onMap = mapName(p.name);
  const alt = shownName(p.altName);
  const { on, content } = useContent();
  const google = on('gurdwara_google_map');
  const googleFirst = mapKinds(google, content.config.gurdwara_map_first)[0] === 'google';
  const history = p.id.startsWith(HISTORIC_ID) ? p.id.slice(HISTORIC_ID.length) : '';
  const details = on('gurdwara_details');
  const [open, setOpen] = useState(false);
  const website = p.website && !isDeadHere(p.website) ? p.website : '';
  const contact = details && (!!p.phone || !!website);
  const route = details && (google || !isDeadHere(directionsUrl(p)));
  // Follow and Mark visited (feat_gurdwara_follow): kept on this phone only; see My Gurdwaras.
  const mine = useMyGurdwaras();
  const keep = on('gurdwara_follow');
  const followed = isFollowed(mine.list, p.id);
  const visited = visitDay(mine.list, p.id);
  const said = useSaid();
  const near = aboutKm(p.km);
  const far = about ? ct(near.say, { km: near.km }) : said(formatKm(p.km));
  const lang = useChromeLang();
  const visitedLine = visited ? ct('Visited on {date}', { date: visitText(visited, dateLocale(lang)) }) : '';
  return (
    <View style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={[typo('heading', name), { color: t.ink }]}>{name}</Text>
          {alt && alt !== name ? <Text style={[typo('small', alt), { color: t.sub }]}>{alt}</Text> : null}
          {onMap ? <Text style={[typo('small', ct('Name on the map: {name}', { name: onMap })), { color: t.sub }]}>{ct('Name on the map: {name}', { name: onMap })}</Text> : null}
        </View>
        <Text style={[typo('bodyStrong', far), { color: t.ink }]} accessibilityLabel={ct('{distance} away', { distance: far })}>{far}</Text>
      </View>
      {p.address ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 6 }} accessible accessibilityLabel={`${ct('Address')}: ${p.address}`}>
          <Icon name="location-outline" size={18} color={t.icon} />
          <Text selectable style={[typo('body', p.address), { color: t.sub, flex: 1 }]}>{p.address}</Text>
        </View>
      ) : null}
      {details ? <Facts p={p} /> : null}
      {keep && visitedLine ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 8 }} accessible accessibilityLabel={visitedLine}>
          <Icon name="checkmark-circle" size={18} color={t.icon} />
          <Text style={[typo('body', visitedLine), { color: t.ink, flex: 1 }]}>{visitedLine}</Text>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        <Action icon="map-outline" label={ct(googleFirst ? 'Google map' : 'Map')} a11y={ct('{name} on the map, inside the app', { name })} onPress={() => openMap(p)} />
        {route ? <Action icon="navigate-outline" label={ct('Directions')} a11y={ct('Directions to {name}, inside the app', { name })} onPress={() => openMap(p, true)} /> : null}
        {history ? <Action icon="book-outline" label={ct('History')} a11y={ct('The history of {name}', { name })} onPress={() => router.push({ pathname: '/historic-gurdwaras', params: { open: history } } as never)} /> : null}
        <Action icon="share-outline" label={ct('Share')} a11y={ct('Share {name}', { name })} onPress={() => sharePlace(p, ct)} />
        {keep ? <Action icon={followed ? 'bookmark-filled' : 'bookmark'} label={followed ? ct('Unfollow') : ct('Follow')} a11y={followed ? ct('Unfollow {name}', { name }) : ct('Follow {name}, kept on this phone', { name })} onPress={() => (followed ? mine.unfollow(p.id) : mine.follow(p))} /> : null}
        {keep ? <Action icon={visited ? 'close' : 'checkmark-circle'} label={visited ? ct('Unmark visited') : ct('Mark visited')} a11y={visited ? ct('Unmark {name} as visited', { name }) : ct('Mark {name} as visited today, kept on this phone', { name })} onPress={() => (visited ? mine.unmarkVisited(p.id) : mine.markVisited(p))} /> : null}
        {contact ? <Action icon={open ? 'chevron-up' : 'call-outline'} label={open ? ct('Hide contact') : ct('Contact')} a11y={open ? ct('Hide phone and website of {name}', { name }) : ct('Show phone and website of {name}', { name })} onPress={() => setOpen(!open)} /> : null}
      </View>
      {contact && open ? <Contact p={{ ...p, website }} /> : null}
    </View>
  );
}

const OSM_COPYRIGHT = 'https://www.openstreetmap.org/copyright';
export function OsmCredit() {
  const t = useTheme();
  const ct = useChrome();
  const credit = ct('Map data ©');
  // On the website OpenStreetMap's copyright page cannot be shown inside the app: the credit stays, without the link.
  if (isDeadHere(OSM_COPYRIGHT)) return <Text style={[typo('small', credit), { color: t.sub, textAlign: 'center', paddingVertical: 12 }]}>{credit} OpenStreetMap contributors</Text>;
  return (
    <Pressable
      onPress={() => openLink(OSM_COPYRIGHT, { source: 'OpenStreetMap' })}
      accessibilityRole="link"
      style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}
    >
      <Text style={[typo('small', credit), { color: t.sub, textAlign: 'center' }]}>
        {credit} <Text style={{ textDecorationLine: 'underline' }}>OpenStreetMap contributors</Text>
      </Text>
    </Pressable>
  );
}
