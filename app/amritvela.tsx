import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, column, P, Screen, SectionTitle, type, typo, useTheme, radius } from '@/ui';
import { Icon } from '@/art/Icon';
import { NitnemDawn } from '@/art/headers';
import { Divider } from '@/art/ornament';
import { useContent } from '@/content';
import {
  modeText, nextMode, nextSoundMode, OUTSIDE_LINKS, SOUND_TEXT as SOUND_EN, TEXT as EN,
  type PlayerMode, type LiveReport, type SoundMode,
} from '@/amritvela/logic';
import { LocalRecordings } from '@/amritvela/LocalRecordings';
import AmritvelaPlayer from '@/amritvela/Player';
import SoundPlayer from '@/amritvela/SoundPlayer';
import { useListen } from '@/listen/PlayerProvider';
import { EmbedVolume, useEmbedVolume } from '@/listen/VolumeControl';
import { openLink } from '@/links/open';
import { useRowPlay, useStopForInPage, useStopForPlayer } from '@/inpage/hooks';
import { InPageMark } from '@/inpage/Mark';
import { closeInPage } from '@/inpage/store';
import { OfficialLinks } from '@/officiallinks/OfficialLinks';
import { TEXT as LINKS } from '@/officiallinks/logic';
import { RoutineCard } from '@/amritvela/RoutineCard';
import { useChrome, useHeaderTitle, useWords } from '@/chrome/useChrome';

// Amritvela Trust: watch the trust's own YouTube channel here, in YouTube's official embedded player.
// The screen opens with a plain Watch button; the player loads only after that tap, and nothing plays
// until the person presses YouTube's play button. It says whether this is live or a recent video.
// Nothing on this screen leaves the app (owner, 30 Nov 2026): "More from the trust" plays each channel or album in its
// provider's official player inside the app (src/links/embed.ts), and there is no YouTube, SoundCloud or store button.
export default function Amritvela() {
  const t = useTheme();
  const { on } = useContent();
  const ct = useChrome();
  const tr = useHeaderTitle();
  const TEXT = useWords(EN);
  const SOUND_TEXT = useWords(SOUND_EN);
  const [mode, setMode] = useState<PlayerMode>('idle');
  const [sound, setSound] = useState<SoundMode>('idle');
  const ytVol = useEmbedVolume('YouTube');
  const scVol = useEmbedVolume('SoundCloud');
  // feat_inpage_play: a row's player and this screen's own two players never sound together.
  const rowPlayOf = useRowPlay();
  const inPage = useStopForInPage(() => { setMode('idle'); setSound('idle'); });
  const { pause } = useListen();
  useStopForPlayer(() => { setMode('idle'); setSound('idle'); });
  if (!on('amritvela')) return <Screen style={column}><Stack.Screen options={{ title: tr(EN.title) }} /><P style={{ textAlign: 'center' }}>{TEXT.off}</P></Screen>;

  const report = (r: LiveReport) => { if (r !== 'offair') setMode((m) => nextMode(m, r)); };
  // One sound at a time (critique M24): YouTube's player, SoundCloud's player and the app's own player each stop the others.
  const watch = () => { closeInPage(); pause(); setSound('idle'); setMode('loading'); };
  const hear = () => { closeInPage(); pause(); setMode('idle'); setSound('loading'); };
  const said = modeText(mode);
  const status = said ? { heading: ct(said.heading), detail: ct(said.detail) } : null;
  const showPlayer = mode === 'loading' || mode === 'live' || mode === 'recent';

  const linkRow = (l: (typeof OUTSIDE_LINKS)[number]) => {
    const here = rowPlayOf?.(l.url, l.label);
    return (
    <Pressable key={l.id} onPress={() => openLink(l.url, { title: l.label })} accessibilityRole="button" accessibilityLabel={here ? [here.name, ct(l.detail)].join('. ') : `${l.label}. ${ct(l.detail)}. ${ct("Plays here, in the provider's own player.")}`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, paddingVertical: 12, borderTopWidth: 1, borderTopColor: t.line, backgroundColor: pressed ? t.sand : 'transparent' })}>
      <View style={{ flex: 1 }}>
        <Text style={[typo('label', l.label), { color: t.ink }]}>{l.label}</Text>
        <Text style={[typo('small', ct(l.detail)), { color: t.sub }]}>{here && !here.play ? `${ct(l.detail)} · ${here.words}` : ct(l.detail)}</Text>
      </View>
      {here?.play ? <InPageMark current={inPage?.url === l.url} /> : <Icon name="chevron-forward" size={18} color={t.sub} />}
    </Pressable>
    );
  };

  // Opens at dawn: the picture, who it is, then the one thing to do (Watch); listening and links follow.
  return (
    <Screen style={column}>
      <Stack.Screen options={{ title: tr(EN.title) }} />
      <NitnemDawn style={{ maxWidth: 360, alignSelf: 'center' }} />
      {/* The person's own morning Nitnem (feat_amritvela_routine): renders nothing while it is off. */}
      <RoutineCard />
      <Text accessibilityRole="header" style={[typo('title', TEXT.title), { color: t.ink, textAlign: 'center', marginTop: on('amritvela_routine') ? 32 : 8 }]}>{TEXT.title}</Text>
      <Text style={[typo('small', TEXT.subtitle), { color: t.sub, textAlign: 'center' }]}>{TEXT.subtitle}</Text>
      <P style={{ marginTop: 16, maxWidth: 480 }}>{TEXT.about}</P>

      <View style={{ marginTop: 20 }}>
        {mode === 'idle' ? (
          <>
            <Button
              title={TEXT.watch}
              icon="play"
              tone="accent"
              onPress={watch}
              accessibilityLabel={`${TEXT.watch}. ${TEXT.watchHint}`}
              style={{ minHeight: 56, alignSelf: 'center', minWidth: 200 }}
            />
            <Text style={[typo('small', TEXT.watchNote), { color: t.sub, textAlign: 'center', marginTop: 8 }]}>{TEXT.watchNote}</Text>
          </>
        ) : (
          <>
            {status ? (
              <View accessibilityLiveRegion="polite" accessible style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                {mode === 'live' ? <View style={{ width: 10, height: 10, borderRadius: radius.round, backgroundColor: t.accent }} /> : null}
                <View style={{ flex: 1 }}>
                  <Text accessibilityRole="header" style={[typo('bodyStrong', status.heading), { color: t.ink }]}>{status.heading}</Text>
                  <Text style={[typo('small', status.detail), { color: t.sub }]}>{status.detail}</Text>
                </View>
              </View>
            ) : null}
            {showPlayer ? <AmritvelaPlayer volume={ytVol} onReport={report} /> : null}
            {showPlayer ? <EmbedVolume who="YouTube" /> : null}
            {mode === 'failed' ? <Button title={TEXT.retry} icon="refresh" tone="ghost" onPress={watch} style={{ minHeight: 56 }} /> : null}
          </>
        )}
      </View>

      <Divider />
      <Text accessibilityRole="header" style={[typo('heading', SOUND_TEXT.heading), { color: t.ink }]}>{SOUND_TEXT.heading}</Text>
      {sound === 'idle' ? (
        <>
          <Text style={[typo('body', SOUND_TEXT.note), { color: t.sub, marginTop: 6 }]}>{SOUND_TEXT.note}</Text>
          <Button title={SOUND_TEXT.listen} icon="musical-notes" tone="ghost" onPress={hear}
            accessibilityLabel={`${SOUND_TEXT.listen}. ${SOUND_TEXT.listenHint}`} style={{ marginTop: 12, minHeight: 56, alignSelf: 'flex-start', minWidth: 160 }} />
        </>
      ) : (
        <>
          {sound === 'loading' || sound === 'failed' ? (
            <View accessibilityLiveRegion="polite" accessible style={{ marginVertical: 8 }}>
              <Text style={[typo('bodyStrong', sound === 'loading' ? SOUND_TEXT.loading : SOUND_TEXT.failed), { color: t.ink }]}>{sound === 'loading' ? SOUND_TEXT.loading : SOUND_TEXT.failed}</Text>
              {sound === 'failed' ? <Text style={[typo('small', SOUND_TEXT.failedDetail), { color: t.sub }]}>{SOUND_TEXT.failedDetail}</Text> : null}
            </View>
          ) : null}
          {sound === 'loading' || sound === 'ready' ? <SoundPlayer volume={scVol} onReport={(r) => setSound((m) => nextSoundMode(m, r))} /> : null}
          {sound === 'loading' || sound === 'ready' ? <EmbedVolume who="SoundCloud" /> : null}
          {sound === 'failed' ? <Button title={TEXT.retry} icon="refresh" tone="ghost" onPress={hear} style={{ minHeight: 56 }} /> : null}
        </>
      )}
      <Text style={[typo('small', SOUND_TEXT.credit), { color: t.sub, marginTop: 8 }]}>{SOUND_TEXT.credit}</Text>

      <LocalRecordings />

      <SectionTitle title={ct('More from the trust')} />
      <View style={{ marginBottom: 16 }}>{OUTSIDE_LINKS.map(linkRow)}</View>

      <OfficialLinks list="amritvela_links" heading={LINKS.amritvelaHeading} intro={LINKS.amritvelaIntro} />

      <Text style={[typo('small', TEXT.credit), { color: t.sub, borderTopWidth: 1, borderTopColor: t.line, paddingTop: 12, marginTop: 20 }]}>{TEXT.credit}</Text>
    </Screen>
  );
}
