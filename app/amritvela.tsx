import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, H, IconChip, P, Screen, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import {
  modeText, nextMode, nextSoundMode, OUTSIDE_LINKS, SOUND_TEXT, TEXT,
  type PlayerMode, type PlayerReport, type SoundMode,
} from '@/amritvela/logic';
import AmritvelaPlayer from '@/amritvela/Player';
import SoundPlayer from '@/amritvela/SoundPlayer';
import { EmbedVolume, useEmbedVolume } from '@/listen/VolumeControl';
import { openLink } from '@/links/open';
import { OfficialLinks } from '@/officiallinks/OfficialLinks';
import { TEXT as LINKS } from '@/officiallinks/logic';

// Amritvela Trust: watch the trust's own YouTube channel here, in YouTube's official embedded player.
// The screen opens with a plain Watch button; the player loads only after that tap, and nothing plays
// until the person presses YouTube's play button. It says whether this is live or a recent video.
// Nothing on this screen leaves the app (owner, 30 Nov 2026): "More from the trust" plays each channel or album in its
// provider's official player inside the app (src/links/embed.ts), and there is no YouTube, SoundCloud or store button.
export default function Amritvela() {
  const t = useTheme();
  const { on } = useContent();
  const [mode, setMode] = useState<PlayerMode>('idle');
  const [sound, setSound] = useState<SoundMode>('idle');
  const ytVol = useEmbedVolume('YouTube');
  const scVol = useEmbedVolume('SoundCloud');
  if (!on('amritvela')) return <Screen><Stack.Screen options={{ title: TEXT.title }} /><Card><P>{TEXT.off}</P></Card></Screen>;

  const report = (r: PlayerReport) => setMode((m) => nextMode(m, r));
  const watch = () => { setMode('loading'); };
  const status = modeText(mode);
  const showPlayer = mode === 'loading' || mode === 'live' || mode === 'recent';

  const linkRow = (l: (typeof OUTSIDE_LINKS)[number]) => (
    <Pressable key={l.id} onPress={() => openLink(l.url, { title: l.label })} accessibilityRole="button" accessibilityLabel={`${l.label}. ${l.detail}. Plays here, in the provider's own player.`}
      style={({ pressed }) => ({ minHeight: 44, paddingVertical: 8, opacity: pressed ? 0.6 : 1 })}>
      <Text style={[type.label, { color: t.ink, textDecorationLine: 'underline' }]}>{l.label}</Text>
      <Text style={[type.small, { color: t.sub }]}>{l.detail}</Text>
    </Pressable>
  );

  return (
    <Screen>
      <Stack.Screen options={{ title: TEXT.title }} />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconChip icon="radio" />
          <View style={{ flex: 1 }}>
            <H>{TEXT.title}</H>
            <Text style={[type.small, { color: t.sub }]}>{TEXT.subtitle}</Text>
          </View>
        </View>
        <P style={{ marginTop: 14 }}>{TEXT.about}</P>
      </Card>

      <Card style={{ marginTop: 12 }}>
        {mode === 'idle' ? (
          <>
            <Text style={[type.body, { color: t.sub }]}>{TEXT.watchNote}</Text>
            <Button
              title={TEXT.watch}
              icon="play"
              onPress={watch}
              accessibilityLabel={`${TEXT.watch}. ${TEXT.watchHint}`}
              style={{ marginTop: 12, minHeight: 56 }}
            />
          </>
        ) : (
          <>
            {status ? (
              <View accessibilityLiveRegion="polite" accessible style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                {mode === 'live' ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.accent }} /> : null}
                <View style={{ flex: 1 }}>
                  <Text accessibilityRole="header" style={[type.bodyStrong, { color: t.ink }]}>{status.heading}</Text>
                  <Text style={[type.small, { color: t.sub }]}>{status.detail}</Text>
                </View>
              </View>
            ) : null}
            {showPlayer ? <AmritvelaPlayer volume={ytVol} onReport={report} /> : null}
            {showPlayer ? <EmbedVolume who="YouTube" /> : null}
            {mode === 'failed' ? <Button title={TEXT.retry} icon="refresh" tone="ghost" onPress={watch} style={{ minHeight: 56 }} /> : null}
          </>
        )}
      </Card>

      <Card style={{ marginTop: 12 }}>
        <Text accessibilityRole="header" style={[type.heading, { color: t.ink }]}>{SOUND_TEXT.heading}</Text>
        {sound === 'idle' ? (
          <>
            <Text style={[type.body, { color: t.sub, marginTop: 6 }]}>{SOUND_TEXT.note}</Text>
            <Button title={SOUND_TEXT.listen} icon="musical-notes" onPress={() => setSound('loading')}
              accessibilityLabel={`${SOUND_TEXT.listen}. ${SOUND_TEXT.listenHint}`} style={{ marginTop: 12, minHeight: 56 }} />
          </>
        ) : (
          <>
            {sound === 'loading' || sound === 'failed' ? (
              <View accessibilityLiveRegion="polite" accessible style={{ marginVertical: 8 }}>
                <Text style={[type.bodyStrong, { color: t.ink }]}>{sound === 'loading' ? SOUND_TEXT.loading : SOUND_TEXT.failed}</Text>
                {sound === 'failed' ? <Text style={[type.small, { color: t.sub }]}>{SOUND_TEXT.failedDetail}</Text> : null}
              </View>
            ) : null}
            {sound === 'loading' || sound === 'ready' ? <SoundPlayer volume={scVol} onReport={(r) => setSound((m) => nextSoundMode(m, r))} /> : null}
            {sound === 'loading' || sound === 'ready' ? <EmbedVolume who="SoundCloud" /> : null}
            {sound === 'failed' ? <Button title={TEXT.retry} icon="refresh" tone="ghost" onPress={() => setSound('loading')} style={{ minHeight: 56 }} /> : null}
          </>
        )}
        <Text style={[type.small, { color: t.sub, marginTop: 8 }]}>{SOUND_TEXT.credit}</Text>
      </Card>

      <Card style={{ marginTop: 12 }}>
        <Text accessibilityRole="header" style={[type.heading, { color: t.ink, marginBottom: 4 }]}>More from the trust</Text>
        {OUTSIDE_LINKS.map(linkRow)}
      </Card>

      <OfficialLinks list="amritvela_links" heading={LINKS.amritvelaHeading} intro={LINKS.amritvelaIntro} />

      <Card tone="mint" style={{ marginTop: 12 }}>
        <P muted>{TEXT.credit}</P>
      </Card>
    </Screen>
  );
}
