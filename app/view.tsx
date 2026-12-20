// The in-app viewer for every outside page (owner request D, 29 Nov 2026): our header with Back and the source's name,
// then the page (a WebView on phones; on the web a frame only where the site allows it, otherwise our own card).
// Opened only through openLink (src/links/open.ts). See docs/OPEN-INSIDE-APP.md.
import React from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Redirect, Stack, router, useLocalSearchParams } from 'expo-router';
import { Card, MIN_TOUCH, P, Screen, type, useTheme } from '@/ui';
import { LINK_TEXT, linkKind, siteName, sourceLine } from '@/links/logic';
import Viewer from '@/links/Viewer';
import { embedFor } from '@/links/embed';
import { EmbedView } from '@/links/EmbedView';
import { StoryCard } from '@/news/StoryCard';
import { useContent } from '@/content';
import { Platform } from 'react-native';
import ExternalPlayer from '@/inapp/ExternalPlayer';
import { playerPlan } from '@/inapp/logic';
import Recordings from '@/pageaudio/Recordings';
import { opensAsRecordings } from '@/pageaudio/logic';
import { appScreen } from '@/links/plan';

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';

export default function View_() {
  const t = useTheme();
  const { on } = useContent();
  const p = useLocalSearchParams<{ url?: string; title?: string; source?: string; snippet?: string; published?: string; page?: string }>();
  const url = one(p.url);
  // The site's own known name or its address, never a name taken from the link (it could be made up).
  const source = siteName(url);
  const title = one(p.title) || source;
  const { width } = useWindowDimensions();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const header = (
    <Stack.Screen options={{
      title,
      // One line, inside the room left by Back, so a long title never pushes the screen wider than the phone.
      headerTitle: () => <Text numberOfLines={1} accessibilityRole="header" style={[type.label, { color: t.ink, fontSize: 17, maxWidth: Math.max(120, width - 150) }]}>{title}</Text>,
      headerLeft: () => (
        <Pressable onPress={back} accessibilityRole="button" accessibilityLabel={LINK_TEXT.back} hitSlop={6}
          style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 4, paddingRight: 8 }}>
          <Ionicons name="chevron-back" size={22} color={t.ink} />
          <Text style={[type.label, { color: t.ink }]}>{LINK_TEXT.back}</Text>
        </Pressable>
      ),
    }} />
  );
  // A SikhNet Play or SikhLive.com page is our own Recordings screen: its recordings play in the app's player
  // (src/pageaudio). page=1 is that screen's own "Show the page in the app" (phones), which shows the page itself here.
  // SikhNet Play's home or radio page is the app's own screen for it (a link opened straight at /view).
  const screen = one(p.page) !== '1' ? appScreen(url) : null;
  if (screen) return <Redirect href={screen} />;
  if (opensAsRecordings(url) && one(p.page) !== '1') return <View style={{ flex: 1, backgroundColor: t.bg }}>{header}<Recordings url={url} title={one(p.title)} /></View>;
  // SoundCloud links play in SoundCloud's official widget inside our own player screen (src/inapp).
  const plan = on('inapp_external_player') ? playerPlan(url, Platform.OS) : null;
  if (plan) return <View style={{ flex: 1, backgroundColor: t.bg }}>{header}<ExternalPlayer plan={plan} title={title} url={url} /></View>;
  const embed = linkKind(url) === 'web' && !!embedFor(url);
  if (linkKind(url) !== 'web') {
    return <Screen wide>{header}<Card><P>{LINK_TEXT.notWeb}</P></Card></Screen>;
  }
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {header}
      <View testID="link-viewer-source" style={{ paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderColor: t.line, backgroundColor: t.card, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Ionicons name="globe-outline" size={16} color={t.sub} />
        <Text numberOfLines={2} style={[type.small, { color: t.sub, flex: 1 }]}>{sourceLine(url, one(p.source))}</Text>
      </View>
      {embed ? <EmbedView url={url} title={title} /> : (
        <Viewer url={url} source={source} title={one(p.title)} asPage={one(p.page) === '1'}
          fallback={one(p.published) ? <StoryCard title={title} snippet={one(p.snippet)} paper={one(p.source) || source} published={one(p.published)} note={LINK_TEXT.storyNote(one(p.source) || source)} /> : undefined} />
      )}
    </View>
  );
}
