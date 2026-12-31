// The in-app viewer for every outside page (owner request D, 29 Nov 2026): our header with Back and the source's name,
// then the page (a WebView on phones; on the web a frame only where the site allows it, otherwise our own card).
// Opened only through openLink (src/links/open.ts). See docs/OPEN-INSIDE-APP.md.
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { Redirect, Stack, router, useLocalSearchParams } from 'expo-router';
import { Card, P, Screen, typo, useTheme } from '@/ui';
import { LINK_TEXT, linkKind, siteName, sourceLine } from '@/links/logic';
import { useChrome, useHeaderTitle, useSaid } from '@/chrome/useChrome';
import Viewer from '@/links/Viewer';
import { embedFor } from '@/links/embed';
import { EmbedView } from '@/links/EmbedView';
import { useEmbedTurn } from '@/inpage/hooks';
import { StoryCard } from '@/news/StoryCard';
import { useContent } from '@/content';
import { Platform } from 'react-native';
import ExternalPlayer from '@/inapp/ExternalPlayer';
import { playerPlan } from '@/inapp/logic';
import Recordings from '@/pageaudio/Recordings';
import { opensAsRecordings } from '@/pageaudio/logic';
import { appScreen } from '@/links/plan';
import { useSavedPages } from '@/savedpages/store';
import { savedKey } from '@/savedpages/logic';
import { StackBack } from '@/StackBack';
import { BarTitle } from '@/chrome/BarTitle';

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';

export default function View_() {
  const t = useTheme();
  const ct = useChrome(), tr = useHeaderTitle();
  const say = useSaid();
  const { on } = useContent();
  const saved = useSavedPages();
  const p = useLocalSearchParams<{ url?: string; title?: string; source?: string; snippet?: string; published?: string; page?: string; nosaved?: string }>();
  const url = one(p.url);
  const from = sourceLine(url, one(p.source), ct);
  // A page of the four sites with saved copies: the list of saved pages may still be on its way (a cold start), so the
  // screen waits for it (3 seconds at most) before it decides, and never moves away once it has drawn the page.
  // nosaved=1: the reader found no saved copy and sent the page here (src/savedpages), so it is shown as a page.
  const saveable = one(p.nosaved) !== '1' && !!savedKey(url);
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    if (!saveable || saved.ready) return;
    const timer = setTimeout(() => setWaited(true), 3000);
    return () => clearTimeout(timer);
  }, [saveable, saved.ready]);
  const drawn = useRef(false);
  // The site's own known name or its address, never a name taken from the link (it could be made up).
  const source = linkKind(url) === 'web' ? siteName(url) : '';
  const film = linkKind(url) === 'web' && embedFor(url)?.kind === 'video';
  const title = one(p.title) || (film ? ct('Video') : source || tr('Page'));
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const header = (
    <Stack.Screen options={{
      title,
      headerTitle: ({ children }) => <BarTitle>{children}</BarTitle>,
      headerLeft: () => <StackBack onPress={back} />,
    }} />
  );
  // A SikhNet Play or SikhLive.com page is our own Recordings screen: its recordings play in the app's player
  // (src/pageaudio). page=1 is that screen's own "Show the page in the app" (phones), which shows the page itself here.
  // SikhNet Play's home or radio page is the app's own screen for it (a link opened straight at /view).
  const screen = one(p.page) !== '1' ? appScreen(url) : null;
  if (screen) return <Redirect href={screen} />;
  // A page with a saved copy (SikhNet, Gurmat Veechar, Darpan, sikh-history.com) opens in the app's own reader.
  if (saveable && !drawn.current) {
    if (saved.has(url)) return <Redirect href={{ pathname: '/saved-page', params: { url, title: one(p.title) } } as never} />;
    if (!saved.ready && !waited) return <View style={{ flex: 1, backgroundColor: t.bg, padding: 24 }}>{header}<ActivityIndicator color={t.ink} /></View>;
  }
  drawn.current = true;
  if (opensAsRecordings(url) && one(p.page) !== '1') return <View style={{ flex: 1, backgroundColor: t.bg }}>{header}<Recordings url={url} title={one(p.title)} /></View>;
  // SoundCloud links play in SoundCloud's official widget inside our own player screen (src/inapp).
  const plan = on('inapp_external_player') ? playerPlan(url, Platform.OS) : null;
  if (plan) return <View style={{ flex: 1, backgroundColor: t.bg }}>{header}<ExternalPlayer plan={plan} title={title} url={url} /></View>;
  const embed = linkKind(url) === 'web' && !!embedFor(url);
  if (linkKind(url) !== 'web') {
    return <Screen>{header}<Card><P>{ct(url ? LINK_TEXT.notWeb : "This page isn't available. It may have been removed or renamed.")}</P></Card></Screen>;
  }
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {header}
      {/* A video stands alone under its title: no address or site above it (owner, 31 Dec 2026). */}
      {film ? null : (
      <View testID="link-viewer-source" style={{ paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderColor: t.line, backgroundColor: t.card, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="globe-outline" size={16} color={t.sub} />
        <Text numberOfLines={2} style={[typo('small', from), { color: t.sub, flex: 1 }]}>{from}</Text>
      </View>
      )}
      {embed ? <OnePlayer url={url} title={title} /> : (
        <Viewer url={url} source={source} title={one(p.title)} asPage={one(p.page) === '1'}
          fallback={one(p.published) ? <StoryCard title={title} snippet={one(p.snippet)} paper={one(p.source) || source} published={one(p.published)} note={say(LINK_TEXT.storyNote(one(p.source) || source))} /> : undefined} />
      )}
    </View>
  );
}

// The provider's player on this page. A press in it stops every other sound; when another one starts, or another page opens over
// this one, it is put back to its beginning, silent.
function OnePlayer({ url, title }: { url: string; title: string }) {
  const { round, pressed } = useEmbedTurn();
  return <EmbedView key={round} url={url} title={title} onPressed={pressed} />;
}
