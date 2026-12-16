// Home row: the last radio station or kirtan played (saved under sangat-saathi:listen:v1).
// Shows nothing when Listen is off, nothing was played yet, or the owner removed that item.
import React from 'react';
import { Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { MIN_TOUCH, type, useTheme, radius } from '@/ui';
import { Icon } from '@/art/Icon';
import { HomeRow } from '@/home/HomeRow';
import { useContent } from '@/content';
import { useListen } from './PlayerProvider';
import { useListenItems } from './hooks';
import { resolveLast, subtitle } from './logic';
import { resumeAt, clock } from './resume';
import { useChrome } from '@/chrome/useChrome';

// `resumeOnly`: the Listen tab shows it only with feat_resume_listening on (Home always had this card).
export default function ContinueListening({ resumeOnly = false }: { resumeOnly?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  const { all } = useListenItems();
  const { saved, item: current, phase, play, toggle, resume, playResume } = useListen();
  const resumeOn = on('resume_listening');
  const it = resolveLast(saved, all);
  if (!on('listen') || !it || (resumeOnly && !resumeOn)) return null;
  const from = resumeOn ? resumeAt(resume, it.key) : 0;
  const isCurrent = current?.key === it.key;
  const playingNow = isCurrent && (phase === 'playing' || phase === 'loading' || phase === 'buffering');
  return (
    <HomeRow
      icon="headset-outline"
      onPress={() => router.navigate('/listen')}
      accessibilityLabel={`Continue listening: ${it.title}${from > 0 ? `, from ${clock(from)}` : ''}. Open Listen`}
      right={
        <Pressable
          onPress={() => (isCurrent ? toggle() : resumeOn ? playResume(it) : play(it))}
          accessibilityRole="button"
          accessibilityLabel={playingNow ? `Pause ${it.title}` : from > 0 ? `Resume ${it.title} from ${clock(from)}` : `Play ${it.title}`}
          style={({ pressed }) => [{ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.round, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center', marginLeft: 12 }, pressed && { opacity: 0.85 }]}
        >
          <Icon name={playingNow ? 'pause' : 'play'} size={22} color={t.onPrimary} />
        </Pressable>
      }
    >
      <Text style={[type.small, { color: t.sub }]}>{ct(playingNow ? 'Now playing' : 'Continue listening')}</Text>
      <Text numberOfLines={2} style={[type.heading, { color: t.ink }]}>{it.title}</Text>
      <Text numberOfLines={1} style={[type.small, { color: t.sub }]}>{from > 0 && !playingNow ? `${resume && resume.dur > 0 ? ct('From {time} of {length}', { time: clock(from), length: clock(resume.dur) }) : ct('From {time}', { time: clock(from) })} · ` : ''}{subtitle(it)}</Text>
    </HomeRow>
  );
}
