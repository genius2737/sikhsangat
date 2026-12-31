// The Vyakhya panel: on each Nitnem bani, in the Guru Granth Sahib reader (above the text) and on the Vyakhya screen.
// In the readers it starts with the choice Paath only / Paath with vyakhya. With vyakhya:
//   - Listen to vyakhya: the biggest button. One tap plays the path's recording (when one is listed) and then the katha,
//     back to back, in the app's one shared player. A speaker picker, the next recordings, resume and a sleep timer.
//   - More recordings: those on a source's page; each row says how it plays (in the app's player where it can).
//   - Read the written vyakhya: a small link to the source's own page for this Ang. Its text is never shown here.
// Every item names its speaker and source. Nothing plays until a button is pressed.
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { MIN_TOUCH, Row, type, typo, useTheme, radius, raised, Pill } from '@/ui';
import { Tabs } from '@/listen/page';
import { API_URL, useContent } from '@/content';
import { WithSave } from '@/favourites/FavSheet';
import { saveLink, saveListen } from '@/favourites/recordings';
import { useListen } from '@/listen/PlayerProvider';
import { SLEEP_MINUTES } from '@/listen/logic';
import { useBaniTracks } from '@/library/hooks';
import { toListenItem as libraryItem } from '@/library/logic';
import { useOffline } from '@/library/offline';
import {
  TEXT, clock, cleanItems, creditLine, filterItems, itemsFor, linkFor, pageAudio, pickSeries, partsShown, playKey, queueFor, resumeAt, seriesLabel, seriesOf, speakerKey, startIndex, written,
  toListenItem, type Topic, type VyakhyaItem,
} from './logic';
import { useVyakhyaSaved } from './store';
import { openLink } from '@/links/open';
import { useSavedPages } from '@/savedpages/store';
import { useInPage, useRowPlay } from '@/inpage/hooks';
import { InPageMark } from '@/inpage/Mark';
import { opensAsRecordings } from '@/pageaudio/logic';
import { pressedState } from '@/a11y';
import { ScrollRow } from '@/ScrollRow';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { isDeadHere } from '@/links/useWebDead';
import { DEBUG } from '@/debug';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { rat } from '@/readaudio/text';
import { useLines } from '@/display/lines';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

// The items the app may show (server rows, or the bundled seed when offline).
export function useVyakhyaItems() {
  const { content } = useContent();
  return useMemo(() => cleanItems(content.vyakhya, content.sources), [content.vyakhya, content.sources]);
}

// `speaker`: the one chosen on the Vyakhya list, unless another was picked for this very topic.
export function VyakhyaPanel({ topic, ang, baniId, inReader, language, speaker }: { topic: Topic; ang?: number; baniId?: number; inReader?: boolean; language?: string; speaker?: string }) {
  const { on } = useContent();
  const { saved, setMode } = useVyakhyaSaved();
  const ct = useChrome();
  if (!on('vyakhya')) return null;
  const withVyakhya = !inReader || saved.mode === 'vyakhya';
  return (
    <View style={{ marginBottom: inReader ? 22 : 0 }}>
      {inReader ? (
        <Tabs fill items={[{ key: 'path', label: ct(TEXT.modePath), icon: 'book-outline', a11y: ct(TEXT.modePath) }, { key: 'vyakhya', label: ct(TEXT.modeVyakhya), icon: 'headset-outline', a11y: `${ct(TEXT.modeVyakhya)}. ${ct(TEXT.modeHint)}` }]} value={saved.mode} onChange={setMode} style={{ marginBottom: withVyakhya ? 12 : 0 }} />
      ) : null}
      {withVyakhya ? <Body topic={topic} ang={ang} baniId={baniId} inReader={inReader} language={language} speaker={speaker} /> : null}
    </View>
  );
}

function Body({ topic, ang, baniId, inReader, language, speaker }: { topic: Topic; ang?: number; baniId?: number; inReader?: boolean; language?: string; speaker?: string }) {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const lines = useLines();
  const { on } = useContent();
  const all = useVyakhyaItems();
  const { saved, setSpeaker } = useVyakhyaSaved();
  const listen = useListen();
  const off = useOffline();
  const [failed, setFailed] = useState(false);
  const [allOf, setAllOf] = useState(''); // the series whose every part is shown
  const rowPlayOf = useRowPlay(); // feat_inpage_play
  const inPage = useInPage();
  // The path's own recording, when the Library has one for this bani (the same one the reader's audio bar offers).
  const { data: pathTracks } = useBaniTracks(on('library') && baniId ? baniId : null);
  const pathTrack = pathTracks[0] ?? null;

  // On the website, a source page or written vyakhya it cannot show is left out (owner, 20 Dec 2026; src/links/plan.ts deadOnWeb).
  // A written vyakhya with a saved copy (Darpan, src/savedpages) is not dead: hasSaved, the list of saved pages, makes the
  // list be worked out again when it arrives.
  const { has: hasSaved } = useSavedPages();
  const list = useMemo(() => filterItems(itemsFor(all, topic), { language }).filter((it) => !isDeadHere(it.kind === 'text' ? linkFor(it, ang) : it.url)), [all, topic, language, ang, hasSaved]); // eslint-disable-line react-hooks/exhaustive-deps
  const series = useMemo(() => seriesOf(list), [list]);
  const pages = pageAudio(list);
  const texts = written(list);
  const [picked, setPicked] = useState(''); // here and now: before the list's choice, and that before the one kept from another day
  const pickedName = picked || (speaker && series.some((x) => speakerKey(x.speaker) === speakerKey(speaker)) ? speaker : saved.speaker[topic.key]);
  const s = pickSeries(series, pickedName);
  const pick = (key: string) => { setPicked(key); setSpeaker(topic.key, key); };
  const start = s ? startIndex(saved, s) : 0;
  const first = s ? s.items[start] : null;
  const at = first ? resumeAt(saved, playKey(first)) : 0;
  const partKey = s ? `${topic.key} ${s.key}` : '';
  const shown = s ? partsShown(s.items.length, start, allOf === partKey) : 0;
  const mine = (it: VyakhyaItem) => listen.item?.key === playKey(it);
  const playingHere = !!s && s.items.some(mine);
  const resume = (sec: number) => ct('Resume at {time}', { time: clock(sec) });
  const listenWords = ct(pathTrack && inReader ? TEXT.listenPathFirst : TEXT.listen);
  const bigWords = playingHere && listen.phase === 'playing' ? ct('Pause') : listenWords;

  const open = (url: string, title?: string, source?: string) => { setFailed(false); if (!openLink(url, { title, source })) setFailed(true); };
  const play = (from: number, withPath: boolean) => {
    if (!s) return;
    const path = withPath && pathTrack ? libraryItem(pathTrack, off.fileFor(pathTrack.id)) : null;
    listen.playList(queueFor(s, from, path), 0);
  };

  if (!list.length) {
    return (
      <View style={[raised(t), { padding: 16, gap: 10 }]} accessibilityLiveRegion="polite">
        <Text style={[typo('body', ct(TEXT.noneHere)), { color: t.ink }]}>{ct(TEXT.noneHere)}</Text>
        {inReader ? <SmallLink label={ct('See all vyakhya')} onPress={() => router.push('/vyakhya')} /> : null}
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
            accessibilityLabel={playingHere ? ct(listen.phase === 'playing' ? 'Pause vyakhya' : 'Play vyakhya') : `${listenWords}, ${s.speaker}${at ? `, ${resume(at)}` : ''}`}
            style={({ pressed }) => ({ minHeight: 64, borderRadius: radius.card, backgroundColor: t.accent, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8, opacity: pressed ? 0.85 : 1 })}
          >
            <Ionicons name={playingHere && listen.phase === 'playing' ? 'pause-circle' : 'play-circle'} size={36} color={t.onAccent} />
            <View style={{ flex: 1 }}>
              <Text style={[typo('heading', bigWords), { color: t.onAccent }]}>{bigWords}</Text>
              <Text style={[typo('small', first ? first.title + resume(at) : ''), { color: t.onAccent }]} numberOfLines={lines(2)}>
                {first ? `${first.title}${at ? ` · ${resume(at)}` : ''}` : ''}
              </Text>
            </View>
          </Pressable>
          {inReader && baniId && !pathTrack ? <Text style={[typo('small', ct(TEXT.pathNone)), { color: t.onNavySub }]}>{ct(TEXT.pathNone)}</Text> : null}

          {series.length > 1 ? (
            <View>
              <Text style={[typo('overline', ct(TEXT.speaker)), { color: t.onNavySub, marginBottom: 6 }]}>{ct(TEXT.speaker).toUpperCase()}</Text>
              {needsDropdown(series.length) ? (
                <Dropdown label={ct(TEXT.speaker)} value={s.key} choices={series.map((x) => ({ value: x.key, label: seriesLabel(x, series), detail: x.source }))} onChange={pick} />
              ) : (
                <ScrollRow navy contentContainerStyle={{ gap: 8 }}>
                  {series.map((x) => {
                    const sel = x.key === s.key;
                    return <Pill key={x.key} label={seriesLabel(x, series)} active={sel} onPress={() => pick(x.key)} accessibilityLabel={ct('Speaker: {name}, from {source}', { name: x.speaker, source: x.source })} />;
                  })}
                </ScrollRow>
              )}
            </View>
          ) : null}

          <View>
            <Text style={[typo('overline', ct(TEXT.next)), { color: t.onNavySub, marginBottom: 4 }]}>{ct(TEXT.next).toUpperCase()}</Text>
            {s.items.slice(0, shown).map((it, i) => {
              const now = mine(it);
              const left = resumeAt(saved, playKey(it));
              return (
                <WithSave key={it.id} onNavy item={saveListen(toListenItem(it), API_URL)}>
                <Pressable
                  onPress={() => (now ? listen.toggle() : play(i, false))}
                  accessibilityRole="button"
                  accessibilityLabel={`${ct(now && listen.phase === 'playing' ? 'Pause {title}' : 'Play {title}', { title: it.title })}, ${creditLine(it)}${left ? `, ${resume(left)}` : ''}`}
                  style={({ pressed }) => ({ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, opacity: pressed ? 0.8 : 1 })}
                >
                  <Ionicons name={now && listen.phase === 'playing' ? 'volume-high' : 'play-outline'} size={20} color={now ? t.accent : t.onNavy} />
                  <View style={{ flex: 1 }}>
                    <Text style={[typo('label', it.title), { color: t.onNavy }]} numberOfLines={lines(2)}>{it.title}</Text>
                    <Text style={[typo('small', left ? resume(left) : creditLine(it)), { color: t.onNavySub }]} numberOfLines={lines(3)}>{`${creditLine(it)}${left ? ` · ${resume(left)}` : ''}${(DEBUG && !hideDev) && !it.checked ? ` · ${TEXT.notChecked}` : ''}`}</Text>
                  </View>
                </Pressable>
                </WithSave>
              );
            })}
            {shown < s.items.length ? <View style={{ alignItems: 'flex-start', marginTop: 6 }}><Pill label={ct('Show all {n} parts', { n: s.items.length })} active={false} onPress={() => setAllOf(partKey)} /></View> : null}
            <Text style={[typo('small', ct(TEXT.partsHere, { n: s.items.length })), { color: t.onNavySub, marginTop: 4 }]}>{ct(TEXT.partsHere, { n: s.items.length })}</Text>
          </View>

          <View>
            <Text style={[typo('overline', ct('Sleep timer')), { color: t.onNavySub, marginBottom: 6 }]}>{ct('Sleep timer').toUpperCase()}</Text>
            <Row gap={8}>
              <NavyPill label={ct('Off')} active={listen.sleepEndsAt == null} onPress={() => listen.setSleep(null)} a11y={ct('Sleep timer off')} />
              {SLEEP_MINUTES.map((m) => <NavyPill key={m} label={ct('{n} min', { n: m })} active={listen.sleepMinutes === m} onPress={() => listen.setSleep(m)} a11y={ct('Stop playing after {n} minutes', { n: m })} />)}
            </Row>
          </View>
        </>
      ) : null}

      {pages.length ? (
        <View>
          <Text style={[typo('overline', rat('more', lang)), { color: t.onNavySub, marginBottom: 4 }]}>{rat('more', lang).toUpperCase()}</Text>
          {pages.map((it) => {
            const here = rowPlayOf?.(it.url, it.title);
            return (
            <WithSave key={it.id} onNavy item={saveLink(it.url, it.title, it.speaker)}>
            <Pressable
              onPress={() => open(it.url, it.title, it.speaker)}
              accessibilityRole={here?.play ? 'button' : 'link'}
              accessibilityLabel={here ? `${here.name}. ${creditLine(it)}` : `${it.title}, ${creditLine(it)}. ${ct(TEXT.opensSource)}`}
              style={({ pressed }) => ({ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, opacity: pressed ? 0.8 : 1 })}
            >
              {here?.play ? <InPageMark current={inPage?.url === it.url} /> : <Ionicons name={opensAsRecordings(it.url) ? 'play-circle-outline' : 'open-outline'} size={20} color={t.onNavy} />}
              <View style={{ flex: 1 }}>
                <Text style={[typo('label', it.title), { color: t.onNavy }]} numberOfLines={lines(2)}>{it.title}</Text>
                <Text style={[typo('small', here && !here.play ? here.words : creditLine(it)), { color: t.onNavySub }]} numberOfLines={lines(3)}>{[creditLine(it), here && !here.play ? here.words : ''].filter(Boolean).join(' · ')}</Text>
              </View>
            </Pressable>
            </WithSave>
            );
          })}
        </View>
      ) : null}

      {texts.map((it) => (
        <SmallLink key={it.id} onNavy label={`${ct(TEXT.readWritten)} · ${creditLine(it)}`} onPress={() => open(linkFor(it, ang))} />
      ))}
      {failed ? <Text style={[typo('small', ct(TEXT.failedOpen)), { color: t.accent }]} accessibilityLiveRegion="polite">{ct(TEXT.failedOpen)}</Text> : null}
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
      <Text style={[typo('label', label), { color: active ? t.onAccent : t.onNavy }]}>{label}</Text>
    </Pressable>
  );
}

// A small text link with a 44px tap area.
export function SmallLink({ label, onPress, onNavy }: { label: string; onPress: () => void; onNavy?: boolean }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={label} style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.7 : 1 })}>
      <Ionicons name="book-outline" size={16} color={onNavy ? t.onNavySub : t.icon} />
      <Text style={[typo('small', label), { color: onNavy ? t.onNavy : t.ink, textDecorationLine: 'underline', flexShrink: 1 }]}>{label}</Text>
    </Pressable>
  );
}

