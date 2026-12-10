// The Vyakhya panel: on each Nitnem bani, in the Guru Granth Sahib reader (above the text) and on the Vyakhya screen.
// In the readers it starts with the choice Path only / Path with vyakhya. With vyakhya:
//   - Listen to vyakhya: the biggest button. One tap plays the path's recording (when one is listed) and then the katha,
//     back to back, in the app's one shared player. A speaker picker, the next recordings, resume and a sleep timer.
//   - Recordings on a source's page open in that source's own player (the browser).
//   - Read the written vyakhya: a small link to the source's own page for this Ang. Its text is never shown here.
// Every item names its speaker and source. Nothing plays until a button is pressed.
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { MIN_TOUCH, Pill, Row, type, useTheme, radius } from '@/ui';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { SLEEP_MINUTES } from '@/listen/logic';
import { useBaniTracks } from '@/library/hooks';
import { toListenItem as libraryItem } from '@/library/logic';
import { useOffline } from '@/library/offline';
import {
  TEXT, clock, cleanItems, creditLine, filterItems, itemsFor, linkFor, pageAudio, playKey, queueFor, resumeAt, seriesOf, startIndex, written,
  type Topic, type VyakhyaItem,
} from './logic';
import { useVyakhyaSaved } from './store';
import { openLink } from '@/links/open';
import { pressedState } from '@/a11y';

// The items the app may show (server rows, or the bundled seed when offline).
export function useVyakhyaItems() {
  const { content } = useContent();
  return useMemo(() => cleanItems(content.vyakhya, content.sources), [content.vyakhya, content.sources]);
}

export function VyakhyaPanel({ topic, ang, baniId, inReader, language }: { topic: Topic; ang?: number; baniId?: number; inReader?: boolean; language?: string }) {
  const t = useTheme();
  const { on } = useContent();
  const { saved, setMode } = useVyakhyaSaved();
  if (!on('vyakhya')) return null;
  const withVyakhya = !inReader || saved.mode === 'vyakhya';
  return (
    <View style={{ marginBottom: inReader ? 22 : 0 }}>
      {inReader ? (
        <View accessibilityRole="radiogroup" accessibilityLabel="How to listen" style={{ flexDirection: 'row', gap: 8, marginBottom: withVyakhya ? 10 : 0 }}>
          {([['path', TEXT.modePath, 'book-outline'], ['vyakhya', TEXT.modeVyakhya, 'headset-outline']] as const).map(([m, label, icon]) => {
            const sel = saved.mode === m;
            return (
              <Pressable
                key={m}
                onPress={() => setMode(m)}
                accessibilityRole="radio"
                accessibilityState={{ selected: sel, checked: sel }} aria-checked={sel}
                accessibilityLabel={m === 'vyakhya' ? `${label}. ${TEXT.modeHint}` : label}
                style={({ pressed }) => ({ flex: 1, minHeight: 52, borderRadius: radius.chip, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: sel ? t.primary : t.line, backgroundColor: sel ? t.primary : t.card, opacity: pressed ? 0.85 : 1 })}
              >
                <Ionicons name={sel ? 'checkmark-circle' : icon} size={18} color={sel ? t.onPrimary : t.icon} />
                <Text style={[type.label, { color: sel ? t.onPrimary : t.ink }]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      {withVyakhya ? <Body topic={topic} ang={ang} baniId={baniId} inReader={inReader} language={language} /> : null}
    </View>
  );
}

function Body({ topic, ang, baniId, inReader, language }: { topic: Topic; ang?: number; baniId?: number; inReader?: boolean; language?: string }) {
  const t = useTheme();
  const { on } = useContent();
  const all = useVyakhyaItems();
  const { saved, setSpeaker } = useVyakhyaSaved();
  const listen = useListen();
  const off = useOffline();
  const [failed, setFailed] = useState(false);
  // The path's own recording, when the Library has one for this bani (the same one the reader's audio bar offers).
  const { data: pathTracks } = useBaniTracks(on('library') && baniId ? baniId : null);
  const pathTrack = pathTracks[0] ?? null;

  const list = useMemo(() => filterItems(itemsFor(all, topic), { language }), [all, topic, language]);
  const series = useMemo(() => seriesOf(list), [list]);
  const pages = pageAudio(list);
  const texts = written(list);
  const pickedName = saved.speaker[topic.key];
  const s = series.find((x) => x.speaker === pickedName) ?? series[0] ?? null;
  const start = s ? startIndex(saved, s) : 0;
  const first = s ? s.items[start] : null;
  const at = first ? resumeAt(saved, playKey(first)) : 0;
  const mine = (it: VyakhyaItem) => listen.item?.key === playKey(it);
  const playingHere = !!s && s.items.some(mine);

  const open = (url: string) => { setFailed(false); if (!openLink(url)) setFailed(true); };
  const play = (from: number, withPath: boolean) => {
    if (!s) return;
    const path = withPath && pathTrack ? libraryItem(pathTrack, off.fileFor(pathTrack.id)) : null;
    listen.playList(queueFor(s, from, path), 0);
  };

  if (!list.length) {
    return (
      <View style={{ borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, padding: 16, gap: 10 }} accessibilityLiveRegion="polite">
        <Text style={[type.body, { color: t.ink }]}>{TEXT.noneHere}</Text>
        {inReader ? <SmallLink label="See all vyakhya" onPress={() => router.push('/vyakhya')} /> : null}
      </View>
    );
  }

  return (
    <View style={{ borderRadius: radius.card, backgroundColor: t.navy, padding: 16, gap: 12 }}>
      {s ? (
        <>
          <Pressable
            onPress={() => (playingHere ? listen.toggle() : play(start, inReader === true && !!baniId))}
            accessibilityRole="button"
            accessibilityLabel={playingHere ? (listen.phase === 'playing' ? 'Pause vyakhya' : 'Play vyakhya') : `${pathTrack && inReader ? TEXT.listenPathFirst : TEXT.listen}, ${s.speaker}${at ? `, ${TEXT.resumeAt} ${clock(at)}` : ''}`}
            style={({ pressed }) => ({ minHeight: 64, borderRadius: radius.card, backgroundColor: t.accent, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, opacity: pressed ? 0.85 : 1 })}
          >
            <Ionicons name={playingHere && listen.phase === 'playing' ? 'pause-circle' : 'play-circle'} size={36} color={t.onAccent} />
            <View style={{ flex: 1 }}>
              <Text style={[type.heading, { color: t.onAccent }]}>{playingHere && listen.phase === 'playing' ? 'Pause' : pathTrack && inReader ? TEXT.listenPathFirst : TEXT.listen}</Text>
              <Text style={[type.small, { color: t.onAccent }]} numberOfLines={1}>
                {first ? `${first.title}${at ? ` · ${TEXT.resumeAt} ${clock(at)}` : ''}` : ''}
              </Text>
            </View>
          </Pressable>
          {inReader && baniId && !pathTrack ? <Text style={[type.small, { color: t.onNavySub }]}>{TEXT.pathNone}</Text> : null}

          {series.length > 1 ? (
            <View>
              <Text style={[type.overline, { color: t.onNavySub, marginBottom: 6 }]}>{TEXT.speaker.toUpperCase()}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {series.map((x) => {
                  const sel = x.key === s.key;
                  return (
                    <Pressable
                      key={x.key}
                      onPress={() => setSpeaker(topic.key, x.speaker)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: sel }} {...pressedState(sel)}
                      accessibilityLabel={`Speaker: ${x.speaker}, from ${x.source}`}
                      style={({ pressed }) => ({ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, justifyContent: 'center', borderWidth: 1, borderColor: sel ? t.accent : t.onNavySub, backgroundColor: sel ? t.accent : 'transparent', opacity: pressed ? 0.85 : 1 })}
                    >
                      <Text style={[type.label, { color: sel ? t.onAccent : t.onNavy }]} numberOfLines={1}>{x.speaker}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          <View>
            <Text style={[type.overline, { color: t.onNavySub, marginBottom: 4 }]}>{TEXT.next.toUpperCase()}</Text>
            {s.items.map((it, i) => {
              const now = mine(it);
              const left = resumeAt(saved, playKey(it));
              return (
                <Pressable
                  key={it.id}
                  onPress={() => (now ? listen.toggle() : play(i, false))}
                  accessibilityRole="button"
                  accessibilityLabel={`${now && listen.phase === 'playing' ? 'Pause' : 'Play'} ${it.title}, ${creditLine(it)}${left ? `, ${TEXT.resumeAt} ${clock(left)}` : ''}`}
                  style={({ pressed }) => ({ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, opacity: pressed ? 0.8 : 1 })}
                >
                  <Ionicons name={now && listen.phase === 'playing' ? 'volume-high' : 'play-outline'} size={20} color={now ? t.accent : t.onNavy} />
                  <View style={{ flex: 1 }}>
                    <Text style={[type.label, { color: t.onNavy }]} numberOfLines={2}>{it.title}</Text>
                    <Text style={[type.small, { color: t.onNavySub }]} numberOfLines={1}>{`${creditLine(it)}${left ? ` · ${TEXT.resumeAt} ${clock(left)}` : ''}${it.checked ? '' : ` · ${TEXT.notChecked}`}`}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View>
            <Text style={[type.overline, { color: t.onNavySub, marginBottom: 6 }]}>SLEEP TIMER</Text>
            <Row gap={8}>
              <NavyPill label="Off" active={listen.sleepEndsAt == null} onPress={() => listen.setSleep(null)} a11y="Sleep timer off" />
              {SLEEP_MINUTES.map((m) => <NavyPill key={m} label={`${m} min`} active={listen.sleepMinutes === m} onPress={() => listen.setSleep(m)} a11y={`Stop playing after ${m} minutes`} />)}
            </Row>
          </View>
        </>
      ) : null}

      {pages.length ? (
        <View>
          <Text style={[type.overline, { color: t.onNavySub, marginBottom: 4 }]}>{TEXT.opensSource.toUpperCase()}</Text>
          {pages.map((it) => (
            <Pressable
              key={it.id}
              onPress={() => open(it.url)}
              accessibilityRole="link"
              accessibilityLabel={`${it.title}, ${creditLine(it)}. ${TEXT.opensSource}`}
              style={({ pressed }) => ({ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, opacity: pressed ? 0.8 : 1 })}
            >
              <Ionicons name="open-outline" size={20} color={t.onNavy} />
              <View style={{ flex: 1 }}>
                <Text style={[type.label, { color: t.onNavy }]} numberOfLines={2}>{it.title}</Text>
                <Text style={[type.small, { color: t.onNavySub }]} numberOfLines={1}>{creditLine(it)}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}

      {texts.map((it) => (
        <SmallLink key={it.id} onNavy label={`${TEXT.readWritten} · ${creditLine(it)}`} onPress={() => open(linkFor(it, ang))} />
      ))}
      {failed ? <Text style={[type.small, { color: t.accent }]} accessibilityLiveRegion="polite">{TEXT.failedOpen}</Text> : null}
      <Text style={[type.small, { color: t.onNavySub }]}>{TEXT.credit}</Text>
    </View>
  );
}

function NavyPill({ label, active, onPress, a11y }: { label: string; active: boolean; onPress: () => void; a11y: string }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }} {...pressedState(active)}
      accessibilityLabel={a11y}
      style={({ pressed }) => ({ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, justifyContent: 'center', borderWidth: 1, borderColor: active ? t.accent : t.onNavySub, backgroundColor: active ? t.accent : 'transparent', opacity: pressed ? 0.85 : 1 })}
    >
      <Text style={[type.label, { color: active ? t.onAccent : t.onNavy }]}>{label}</Text>
    </Pressable>
  );
}

// A small text link with a 44px tap area.
export function SmallLink({ label, onPress, onNavy }: { label: string; onPress: () => void; onNavy?: boolean }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={label} style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.7 : 1 })}>
      <Ionicons name="book-outline" size={16} color={onNavy ? t.onNavySub : t.icon} />
      <Text style={[type.small, { color: onNavy ? t.onNavy : t.ink, textDecorationLine: 'underline', flexShrink: 1 }]}>{label}</Text>
    </Pressable>
  );
}

