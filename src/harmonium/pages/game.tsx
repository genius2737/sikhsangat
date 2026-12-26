// Falling notes (feat_harm_game): the list of what can be played. Alankar patterns and the shabad lines that already
// have notes in Learn Harmonium; pick a speed, pick a piece, and the game opens (app/harmonium/game-play.tsx).
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Cols, GText, P, Pill, radius, Screen, type, typo, useTheme } from '@/ui';
import { Para, Words } from '@/harmonium/Words';
import { LearnPhatti } from '@/art';
import { Icon } from '@/art/Icon';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { useLook } from '@/learn/hooks';
import { LHeading } from '@/learn/components';
import { HarmoniumGate } from '@/harmonium/components';
import { useFeel, useHarmoniumData } from '@/harmonium/hooks';
import { useShabads } from '@/harmonium/useShabads';
import { useGameBest } from '@/harmonium/gameStore';
import { alankarSources, angRange, bestKey, DEFAULT_SPEED, isScored, percent, shabadSources, speedLabel, SPEEDS, type GameSource, type Speed } from '@/harmonium/game';
import { useHarmSay } from '@/harmonium/useSay';
import { useLesson } from '@/harmonium/useLesson';
import { HarmoniumButton } from '@/learn/wayOn';

export default function GameListScreen() {
  return <HarmoniumGate><GameList /></HarmoniumGate>;
}

function GameList() {
  const t = useTheme();
  const ct = useChrome();
  const say = useHarmSay();
  const L = useLesson();
  const { on } = useContent();
  const { x } = useFeel();
  const look = useLook(x);
  const data = useHarmoniumData();
  const shabads = useShabads();
  const best = useGameBest();
  const [speed, setSpeed] = useState<Speed>(DEFAULT_SPEED);
  const s = x.textScale;
  const alankars = useMemo(() => alankarSources(data.exercises), [data.exercises]);
  const shabadList = useMemo(() => shabadSources(shabads.lessons), [shabads.lessons]);
  const groups = useMemo(() => {
    const m = new Map<string, { title: string; items: GameSource[]; angs: number[] }>();
    for (const g of shabadList) {
      const e = m.get(g.groupId) ?? { title: g.groupTitle, items: [], angs: [] as number[] };
      e.items.push(g); e.angs.push(...g.angs); m.set(g.groupId, e);
    }
    return [...m.entries()];
  }, [shabadList]);
  const title = <Stack.Screen options={{ title: ct('Falling notes') }} />;
  if (!on('harm_game')) return <Screen grid>{title}<StateNote art={LearnPhatti} body={ct('The falling notes game is not switched on.')}><HarmoniumButton /></StateNote></Screen>;

  const open = (g: GameSource) => router.push(`/harmonium/game-play?id=${encodeURIComponent(g.id)}&speed=${speed}`);
  const row = (g: GameSource) => {
    const name = say(L.title(g.piece)); // a shabad line's title is made in code ("Line 2 (rahao)")
    const b = best.state.best[bestKey(g.id, speed)];
    const detail = !isScored(g) ? ct('Play along with the notes. There is no score.') : b ? ct('Best at {speed}: {score} points, {accuracy}% of notes', { speed: speedLabel(speed), score: b.score, accuracy: percent(b.accuracy) }) : ct('Not played yet at {speed}', { speed: speedLabel(speed) });
    return (
      <Pressable key={g.id} onPress={() => open(g)} accessibilityRole="button" accessibilityLabel={`${name}. ${detail}`}
        style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: look.border, borderBottomColor: look.line, opacity: pressed ? 0.8 : 1 })}>
        <View style={{ flex: 1 }}>
          <Words v="bodyStrong" size={16 * Math.min(s, 1.3)} style={{ color: t.ink }}>{name}</Words>
          <Words v="small" size={14 * s} line={20 * s} style={{ color: look.sub }}>{detail}</Words>
        </View>
        <Icon name="play" size={22} color={t.icon} />
      </Pressable>
    );
  };

  const empty = !alankars.length && !shabadList.length;
  return (
    <Screen grid>
      {title}
      <Text accessibilityRole="header" style={[typo('title', ct('Falling notes'), 25 * s, 34 * s), { color: t.ink }]}>{ct('Falling notes')}</Text>
      <Para size={16 * s} line={24 * s} style={{ marginTop: 6 }}>{ct('Notes fall toward the keys. Tap the right key at the moment each note touches them. It works without the internet.')}</Para>

      <LHeading x={x}>{ct('Speed')}</LHeading>
      <Para muted size={14 * s} line={20 * s} style={{ marginBottom: 8 }}>{ct('1x is the pace of the piece itself. Start slowly.')}</Para>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {SPEEDS.map((sp) => <Pill key={sp} label={speedLabel(sp)} active={speed === sp} accessibilityLabel={ct('Speed {speed}', { speed: speedLabel(sp) })} onPress={() => setSpeed(sp)} />)}
      </View>

      {empty ? (
        shabads.state === 'loading' ? <StateNote kind="loading" body={ct('Looking for pieces to play')} />
          : <StateNote art={LearnPhatti} kind={shabads.state === 'offline' ? 'offline' : 'empty'} body={ct('Nothing to play yet.')} />
      ) : null}

      {alankars.length ? (
        <>
          <LHeading x={x}>{ct('Alankar patterns')}</LHeading>
          <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}><Cols gap={24}>{alankars.map(row)}</Cols></View>
        </>
      ) : null}

      {groups.length ? (
        <>
          <LHeading x={x}>{ct('Shabads')}</LHeading>
          <Para muted size={14 * s} line={20 * s}>{ct('The notes of each shabad line were worked out by the app from a ragi\'s singing. They stay marked until a teacher has checked them.')}</Para>
          {shabads.state === 'offline' ? <Para muted size={14 * s} line={20 * s} style={{ marginTop: 6 }}>{ct('You are offline. Showing the shabads kept on this phone.')}</Para> : null}
          {groups.map(([id, g]) => (
            <View key={id} style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 14, marginTop: 14 }}>
              <GText size={19 * Math.min(s, 1.3)}>{g.title}</GText>
              {(() => {
                const a = angRange(g.angs);
                const words = a ? (a.from === a.to ? ct('On Ang {n}', { n: a.from }) : ct('On Ang {from} to {to}', a)) : '';
                return a ? <Text style={[typo('small', words, 14 * s, 20 * s), { color: look.sub }]}>{words}</Text> : null;
              })()}
              <View style={{ marginTop: 6 }}>{g.items.map(row)}</View>
            </View>
          ))}
        </>
      ) : on('harmonium_shabads') && shabads.state === 'offline' ? (
        <Para muted size={14 * s} line={20 * s} style={{ marginTop: 14 }}>{ct('The shabads cannot be reached right now. The alankar patterns work without the internet.')}</Para>
      ) : null}

      <Para muted size={14 * s} line={20 * s} style={{ marginTop: 18 }}>{ct('Your best scores are kept on this phone only.')}</Para>
      <HarmoniumButton />
    </Screen>
  );
}
