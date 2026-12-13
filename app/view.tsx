// The in-app viewer for every outside page (owner request D, 29 Nov 2026): our header with Back and the source's name,
// then the page (a WebView on phones; on the web a frame only where the site allows it, otherwise our own card).
// Opened only through openLink (src/links/open.ts). See docs/OPEN-INSIDE-APP.md.
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Button, Card, MIN_TOUCH, P, Screen, type, useTheme } from '@/ui';
import { LINK_TEXT, linkKind, siteName, sourceLine } from '@/links/logic';
import Viewer from '@/links/Viewer';
import { embedFor, embedHeight } from '@/links/embed';
import OfficialEmbed from '@/listen/OfficialEmbed';
import { StoryCard } from '@/news/StoryCard';
import { useContent } from '@/content';
import { isSikhnetTrack } from '@/sikhnetplay/logic';
import { Platform } from 'react-native';
import ExternalPlayer from '@/inapp/ExternalPlayer';
import { playerPlan } from '@/inapp/logic';

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';

export default function View_() {
  const t = useTheme();
  const { on } = useContent();
  const p = useLocalSearchParams<{ url?: string; title?: string; source?: string; snippet?: string; published?: string }>();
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
  // feat_inapp_external_player (off): SoundCloud and SikhNet Play links play in our own player screen (src/inapp).
  const { content } = useContent();
  const plan = content.config.feat_inapp_external_player === 'on' ? playerPlan(url, Platform.OS) : null;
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
        <Viewer url={url} source={source} external={on('inapp_links')} framed={on('sikhnet_links') && isSikhnetTrack(url)}
          fallback={one(p.published) ? <StoryCard title={title} snippet={one(p.snippet)} paper={one(p.source) || source} published={one(p.published)} note={LINK_TEXT.storyNote(one(p.source) || source)} /> : undefined} />
      )}
    </View>
  );
}

// A link to a provider with an official embed player (YouTube, SoundCloud, Apple Music, Spotify, Vimeo, a map) shows
// that player here instead of the provider's page, on phones and on the web alike (src/links/embed.ts).
function EmbedView({ url, title }: { url: string; title: string }) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const e = embedFor(url)!;
  const [useAlt, setUseAlt] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const src = useAlt && e.alt ? e.alt.url : e.url;
  const inner = Math.min(width, 900) - 32;
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text testID="link-viewer-embed-note" style={[type.small, { color: t.sub }]}>{LINK_TEXT.embedNote(e.provider)}</Text>
      {e.alt ? (
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Button title={useAlt ? e.alt.label === 'Live now' ? 'Latest videos' : 'Live now' : e.alt.label} tone="ghost" icon="swap-horizontal"
            onPress={() => { setFailed(false); setUseAlt((v) => !v); }} accessibilityLabel={`Show ${useAlt ? 'the first player' : e.alt.label}`} />
        </View>
      ) : null}
      {failed ? (
        <View style={{ gap: 8 }} accessibilityLiveRegion="polite">
          <Text style={[type.body, { color: t.ink }]}>{LINK_TEXT.embedFailed(e.provider)}</Text>
          <Button title={LINK_TEXT.retry} icon="refresh" tone="ghost" onPress={() => { setFailed(false); setTries((n) => n + 1); }} />
        </View>
      ) : (
        <View testID="link-viewer-embed" style={{ width: '100%', maxWidth: 900, alignSelf: 'center' }}>
          <OfficialEmbed key={`${src}#${tries}`} url={src} title={title} label={`${e.provider} player: ${title}`} height={embedHeight(e, inner)} onFailed={() => setFailed(true)} />
        </View>
      )}
    </ScrollView>
  );
}
