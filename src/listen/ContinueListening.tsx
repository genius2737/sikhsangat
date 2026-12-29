// Home row: the last radio station or recording played (saved under sangat-saathi:listen:v1).
// A Listen tab row (radio, a station's stream, kirtan) plays only while it is still in the content. With feat_resume_listening on, a Kirtan
// library, Library, Sehaj Paath, vyakhya, katha, dhadi, speeches, SikhNet or Hukamnama recording plays again from the copy kept with its position (src/listen/resume.ts),
// unless the owner removed it; a Library track saved for offline plays from the phone. Shows nothing when that section
// is off, nothing was played yet, or the item is gone.
import React from 'react';
import { Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { MIN_TOUCH, type, typo, useTheme, radius } from '@/ui';
import { Icon } from '@/art/Icon';
import { HomeRow } from '@/home/HomeRow';
import { useContent } from '@/content';
import { useOffline } from '@/library/offline';
import { useRecordingChanges } from '@/library/hooks';
import { toListenItem } from '@/library/logic';
import { useListen } from './PlayerProvider';
import { useListenItems } from './hooks';
import { linkToItem, readableTitle, stationTitle, subtitle, type ListenItem } from './logic';
import { FLAG } from '@/review/logic';
import { resumeAt, clock, continueItem } from './resume';
import { continueTarget } from './continueTarget';
import { useChrome, useChromeLang } from '@/chrome/useChrome';

// `resumeOnly`: the Listen tab shows it only with feat_resume_listening on (Home always had this card). There a press
// anywhere on it plays: before, the words of a station led to Listen itself, so that press did nothing.
export default function ContinueListening({ resumeOnly = false, except }: { resumeOnly?: boolean; except?: (string | undefined)[] }) {
  const t = useTheme();
  const ct = useChrome(), lang = useChromeLang();
  const { on } = useContent();
  const { all: rows, radioLinks, kirtanLinks } = useListenItems();
  const radioOn = on('radio');
  // Stations that play their official stream here are Listen rows too (every sound quality, feat_radio).
  const all = React.useMemo(() => [...rows, ...(radioOn ? [...radioLinks, ...kirtanLinks].flatMap((l) => l.qualities ?? [l]).map(linkToItem).filter((x): x is ListenItem => !!x) : [])], [rows, radioOn, radioLinks, kirtanLinks]);
  const off = useOffline();
  const { removed, removedLists } = useRecordingChanges();
  const { saved, item: current, phase, play, toggle, resume, playResume } = useListen();
  const resumeOn = on('resume_listening');
  const last = saved.last;
  const target = continueTarget(last?.kind ?? null, {
    listen: on('listen'), library: on('library'), kirtanLibrary: on('kirtan_library'), sehaj: on('sehaj'), vyakhya: on('vyakhya'),
    amritvela: on('amritvela'), hukamnama: on('daily_hukamnama'), sangrand: on(FLAG.sangrand),
  }, last?.key ?? '', resume && resume.key === last?.key ? resume.item?.home : '');
  let it: ListenItem | null = null;
  if (last && target) {
    const found = continueItem(last, all, resumeOn ? resume : null, target.listenRow) as ListenItem | null;
    const id = last.key.slice(last.kind.length + 1);
    if (last.kind === 'library') {
      const copy = off.saved.find((s) => s.id === id);
      // A removed recording never comes back; a saved copy plays from the phone, with or without internet.
      it = removed.has(id) ? null : copy ? toListenItem(copy, copy.file) : found;
    } else it = found && !(last.kind === 'kirtan' && !target.listenRow && removedLists.has(id.replace(/^list:/, ''))) ? found : null;
  }
  if (!it || !target || (resumeOnly && !resumeOn)) return null;
  const from = resumeOn ? resumeAt(resume, it.key) : 0;
  const isCurrent = current?.key === it.key;
  const playingNow = isCurrent && (phase === 'playing' || phase === 'loading' || phase === 'buffering');
  if (except?.includes(it.key)) return null; // `except`: what a card above this one plays already
  if (resumeOnly && isCurrent) return null; // on Listen the player card right above already shows it
  const item = it, title = readableTitle(stationTitle(item, lang, ct));
  const start = () => (isCurrent ? toggle() : resumeOn ? playResume(item) : play(item));
  return (
    <HomeRow
      icon="headset-outline"
      onPress={resumeOnly ? start : () => router.navigate(target.href as never)}
      accessibilityLabel={`${ct('Continue listening: {title}', { title })}${from > 0 ? ct(', from {time}', { time: clock(from) }) : ''}${resumeOnly ? '' : ct('. Open {name}', { name: ct(target.name) })}`}
      right={
        <Pressable
          onPress={start}
          accessibilityRole="button"
          accessibilityLabel={playingNow ? ct('Pause {title}', { title }) : from > 0 ? ct('Resume {title} from {time}', { title, time: clock(from) }) : ct('Play {title}', { title })}
          style={({ pressed }) => [{ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.round, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center', marginLeft: 12, marginRight: 16 }, pressed && { opacity: 0.85 }]}
        >
          <Icon name={playingNow ? 'pause' : 'play'} size={22} color={t.onPrimary} />
        </Pressable>
      }
    >
      <Text style={[typo('small', ct(playingNow ? 'Now playing' : 'Continue listening')), { color: t.sub }]}>{ct(playingNow ? 'Now playing' : 'Continue listening')}</Text>
      <Text numberOfLines={2} style={[typo('heading', title), { color: t.ink }]}>{title}</Text>
      <Text numberOfLines={1} style={[typo('small', subtitle(item, ct)), { color: t.sub }]}>{from > 0 && !playingNow ? `${resume && resume.dur > 0 ? ct('From {time} of {length}', { time: clock(from), length: clock(resume.dur) }) : ct('From {time}', { time: clock(from) })} · ` : ''}{subtitle(item, ct)}</Text>
    </HomeRow>
  );
}
