// The official player of a link with its words: used by the /view screen (app/view.tsx) and by the in-page player
// (src/inpage/Sheet.tsx). Nothing loads until one of them shows it, and nothing plays until the provider's own Play.
import React, { useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Button, type, useTheme } from '@/ui';
import { LINK_TEXT } from './logic';
import { embedFor, embedHeight } from './embed';
import OfficialEmbed from '@/listen/OfficialEmbed';

// A link to a provider with an official embed player (YouTube, SoundCloud, Apple Music, Spotify, Vimeo, a map) shows
// that player here instead of the provider's page, on phones and on the web alike (src/links/embed.ts).
export function EmbedView({ url, title }: { url: string; title: string }) {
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
      <Text testID="link-viewer-embed-note" style={[type.small, { color: t.sub }]}>{e.kind === 'map' ? LINK_TEXT.mapNote(e.provider) : LINK_TEXT.embedNote(e.provider)}</Text>
      {e.alt ? (
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Button title={useAlt ? e.alt.label === 'Live now' ? 'Latest videos' : 'Live now' : e.alt.label} tone="ghost" icon="swap-horizontal"
            onPress={() => { setFailed(false); setUseAlt((v) => !v); }} accessibilityLabel={`Show ${useAlt ? 'the first player' : e.alt.label}`} />
        </View>
      ) : null}
      {failed ? (
        <View style={{ gap: 8 }} accessibilityLiveRegion="polite">
          <Text style={[type.body, { color: t.ink }]}>{e.kind === 'map' ? LINK_TEXT.mapFailed(e.provider) : LINK_TEXT.embedFailed(e.provider)}</Text>
          <Button title={LINK_TEXT.retry} icon="refresh" tone="ghost" onPress={() => { setFailed(false); setTries((n) => n + 1); }} />
        </View>
      ) : (
        <View testID="link-viewer-embed" style={{ width: '100%', maxWidth: 900, alignSelf: 'center' }}>
          <OfficialEmbed key={`${src}#${tries}`} url={src} title={title} label={`${e.provider} ${e.kind === 'map' ? 'map' : 'player'}: ${title}`} height={embedHeight(e, inner)} onFailed={() => setFailed(true)} />
        </View>
      )}
    </ScrollView>
  );
}
