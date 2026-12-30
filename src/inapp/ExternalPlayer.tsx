// Our own player screen body for SoundCloud links (feat_inapp_external_player): title, credit line, SoundCloud's official
// player, and our Previous / Play-Pause / Next buttons (48 px, named for screen readers). Back is the header's (app/view.tsx).
// When a track cannot play here: an honest message, Try again, and a search of the app for it (never a way out).
import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, MIN_TOUCH, radius, type, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useOwnPlayer } from '@/inpage/hooks';
import { Icon } from '@/art/Icon';
import { useLang, LangPills } from '@/review/components';
import SoundCloudPlayer from './SoundCloudPlayer';
import type { PlayerHandle } from './SoundCloudPlayer.web';
import { isAmritvelaLink, nextMode, t3, TEXT, timedOut, type Mode, type Plan, type Heard } from './logic';

export default function ExternalPlayer({ plan, title, url }: { plan: Plan; title: string; url: string }) {
  const t = useTheme();
  const [lang, setLang] = useLang('inapp-player');
  const { on } = useContent();
  const q = title.trim().slice(0, 80);
  const [mode, setMode] = useState<Mode>(plan.kind === 'cannot' ? 'cannot' : 'loading');
  const [now, setNow] = useState('');
  const [tries, setTries] = useState(0);
  const player = useRef<PlayerHandle | null>(null);
  const heard = (h: Heard | 'timeout') => {
    if (h === 'timeout') setMode(timedOut);
    else if ('title' in h) setNow(h.title);
    else setMode((m) => nextMode(m, h.event));
  };
  const cannot = mode === 'cannot';
  // One sound at a time: kirtan started again, or another page, pauses SoundCloud.
  useOwnPlayer(mode === 'playing', () => { if (mode === 'playing') player.current?.send('playpause'); });
  const shown = now || title;
  const sc = plan.kind === 'soundcloud';
  const ctl = (cmd: 'prev' | 'playpause' | 'next', icon: 'play-skip-back' | 'play' | 'pause' | 'play-skip-forward', label: string, big = false) => (
    <Pressable key={cmd} onPress={() => player.current?.send(cmd)} accessibilityRole="button" accessibilityLabel={label}
      disabled={mode === 'loading'} style={({ pressed }) => ({ width: big ? 64 : 56, height: big ? 64 : 56, minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', backgroundColor: big ? t.accent : t.card, borderWidth: 1, borderColor: t.line, opacity: mode === 'loading' ? 0.5 : pressed ? 0.8 : 1 })}>
      <Icon name={icon as never} size={big ? 28 : 24} color={big ? t.onAccent : t.ink} />
    </Pressable>
  );
  return (
    <ScrollView testID="inapp-player" contentContainerStyle={{ padding: 16, gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
      <LangPills lang={lang} onChange={setLang} />
      <Text accessibilityRole="header" style={[typo('title', shown), { color: t.ink }]}>{shown}</Text>
      {isAmritvelaLink(url) || /amritvelatrust/i.test(url) ? <Text style={[typo('small', t3(TEXT.trust, lang)), { color: t.sub }]}>{t3(TEXT.trust, lang)}</Text> : null}
      {cannot ? (
        <View testID="inapp-cannot" accessibilityLiveRegion="polite" style={{ gap: 10 }}>
          <Text accessibilityRole="header" style={[typo('bodyStrong', t3(TEXT.cannot, lang)), { color: t.ink }]}>{t3(TEXT.cannot, lang)}</Text>
          <Text style={[typo('small', t3(TEXT.cannotWhy, lang)), { color: t.sub }]}>{t3(TEXT.cannotWhy, lang)}</Text>
          {plan.kind !== 'cannot' ? <Button title={t3(TEXT.retry, lang)} icon="refresh" tone="ghost" onPress={() => { setMode('loading'); setTries((n) => n + 1); }} /> : null}
          {on('search') && q ? <Button title={t3(TEXT.search, lang)} icon="search" tone="ghost" onPress={() => router.push({ pathname: '/search', params: { q } } as never)} style={{ minHeight: 48 }} /> : null}
        </View>
      ) : (
        <>
          <View accessibilityLiveRegion="polite" accessible>
            <Text style={[typo('small', t3(TEXT.loading, lang)), { color: t.sub }]}>
              {mode === 'loading' ? t3(TEXT.loading, lang) : mode === 'playing' ? t3(TEXT.playing, lang) : mode === 'paused' ? t3(TEXT.paused, lang) : t3(TEXT.hint, lang)}
            </Text>
          </View>
          {plan.kind === 'soundcloud' ? <SoundCloudPlayer key={tries} ref={player} widgetUrl={plan.widgetUrl} label={`SoundCloud: ${shown}`} onHeard={heard} /> : null}
          {sc ? (
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 4 }}>
              {ctl('prev', 'play-skip-back', t3(TEXT.previous, lang))}
              {ctl('playpause', mode === 'playing' ? 'pause' : 'play', mode === 'playing' ? t3(TEXT.pause, lang) : t3(TEXT.play, lang), true)}
              {ctl('next', 'play-skip-forward', t3(TEXT.next, lang))}
            </View>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}
