import React, { useState } from 'react';
import { Linking, Platform, Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, H, IconChip, P, Screen, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { modeText, nextMode, openAmritvela, openYouTube, TEXT, type PlayerMode, type PlayerReport } from '@/amritvela/logic';
import AmritvelaPlayer from '@/amritvela/Player';

// Amritvela Trust: watch the trust's own YouTube channel here, in YouTube's official embedded player.
// The screen opens with a plain Watch button; the player loads only after that tap, and nothing plays
// until the person presses YouTube's play button. It says whether this is live or a recent video.
// Open on YouTube is always there, and a small link opens the trust's own Amritvela app.
export default function Amritvela() {
  const t = useTheme();
  const { on } = useContent();
  const [mode, setMode] = useState<PlayerMode>('idle');
  const [linkFailed, setLinkFailed] = useState<string | null>(null);
  if (!on('amritvela')) return <Screen><Stack.Screen options={{ title: TEXT.title }} /><Card><P>{TEXT.off}</P></Card></Screen>;

  const report = (r: PlayerReport) => setMode((m) => nextMode(m, r));
  const watch = () => { setLinkFailed(null); setMode('loading'); };
  const youtube = async () => {
    setLinkFailed(null);
    if (!(await openYouTube((url) => Linking.openURL(url)))) setLinkFailed(TEXT.youtubeFailed);
  };
  const app = async () => {
    setLinkFailed(null);
    if (!(await openAmritvela(Platform.OS, (url) => Linking.openURL(url)))) setLinkFailed(TEXT.appFailed);
  };
  const status = modeText(mode);
  const showPlayer = mode === 'loading' || mode === 'live' || mode === 'recent';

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
            {showPlayer ? <AmritvelaPlayer onReport={report} /> : null}
            {mode === 'failed' ? <Button title={TEXT.retry} icon="refresh" tone="ghost" onPress={watch} style={{ minHeight: 56 }} /> : null}
          </>
        )}
        <Button
          title={TEXT.youtube}
          icon="open-outline"
          tone={mode === 'failed' ? 'primary' : 'ghost'}
          onPress={youtube}
          accessibilityLabel={`${TEXT.youtube}. ${TEXT.youtubeHint}`}
          style={{ marginTop: 12, minHeight: 56 }}
        />
        <Pressable
          onPress={app}
          accessibilityRole="link"
          accessibilityLabel={`${TEXT.button}. ${TEXT.buttonHint}`}
          style={{ minHeight: 44, justifyContent: 'center', alignItems: 'center', marginTop: 6 }}
        >
          <Text style={[type.small, { color: t.sub, textDecorationLine: 'underline' }]}>{TEXT.button}</Text>
        </Pressable>
        {linkFailed ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.sub, marginTop: 6 }]}>{linkFailed}</Text> : null}
      </Card>

      <Card tone="mint" style={{ marginTop: 12 }}>
        <P muted>{TEXT.credit}</P>
      </Card>
    </Screen>
  );
}
