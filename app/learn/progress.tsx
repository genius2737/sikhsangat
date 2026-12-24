import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, fonts, GText, GURMUKHI_LINE, P, ProgressBar, radius, Screen, type, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LHeading } from '@/learn/components';
import { clearRounds, useExperience, useLearn, useLearnData, useLook, useRounds, useToday } from '@/learn/hooks';
import { gamePool, GAMES, itemLabel, SOUND_COUNT, trackLabel } from '@/learn/logic';
import { gameProgress, gameProgressText, itemScore, masteredIn, otherTracks, START_OPEN, TIERS, TOP } from '@/learn/adapt';
import { useAdapt } from '@/learn/adaptStore';
import { GamesGate } from '@/learn/screens';
import { useChrome } from '@/chrome/useChrome';
import { LearnButton } from '@/learn/wayOn';

// My progress in the games: how hard each game has become, and the score for every letter, sign and word in it.
export default function ProgressScreen() {
  return <GamesGate><Progress /></GamesGate>;
}

function Progress() {
  const t = useTheme();
  const ct = useChrome();
  const x = useExperience();
  const look = useLook(x);
  const d = useLearnData();
  const { state: learn, ready: learnReady } = useLearn();
  const { state, ready, clear } = useAdapt();
  const [confirm, setConfirm] = useState(false);
  const rounds = useRounds();
  const today = useToday();
  const when = (day: string) => (day === today ? 'today' : day);
  const s = x.textScale;
  const games = useMemo(() => GAMES.map((g) => {
    const pool = gamePool(g.id, learn.reached, d, x);
    return { g, pool, id: `${g.id}:${pool.name}` };
  }), [learn.reached, d, x]);
  if (!ready || !learnReady) return <Screen><Stack.Screen options={{ title: ct('My progress') }} /></Screen>;
  // A game's card counts its free play and its rounds in the step-by-step course; the rest are listed below it.
  const cards = games.map((y) => ({ ...y, gp: gameProgress(state.tracks, y.g.id, y.pool.name) }));
  const others = otherTracks(state.tracks, cards.flatMap((c) => c.gp.ids));
  const dots = (tier: number) => (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {TIERS.map((_, k) => <View key={k} style={{ width: 10, height: 10, borderRadius: radius.round, backgroundColor: k <= tier ? t.accent : t.track }} />)}
    </View>
  );

  return (
    <Screen>
      <Stack.Screen options={{ title: ct('My progress') }} />
      {/* NEEDS REVIEW BY A PUNJABI SPEAKER: the Gurmukhi title below. */}
      <GText size={26 * s}>ਮੇਰੀ ਤਰੱਕੀ</GText>
      <Text style={[type.body, { color: t.ink, fontSize: 16 * s, lineHeight: 25 * s, marginTop: 6, marginBottom: 12 }]}>
        Every game changes by itself as you play. Do well and it gets harder: quicker bubbles, more to choose from, look-alikes, then no help.
        Find it hard and it gets easier again. A good round brings one new letter or word in; when the game asks, Yes brings in more.
      </Text>

      <LHeading x={x}>Finished rounds</LHeading>
      {rounds?.length === 0 ? <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s, marginBottom: 12 }}>No finished rounds yet. Finish any round and it is listed here.</P> : null}
      {rounds?.slice(0, 8).map((r, k) => (
        <View key={k} accessible accessibilityLabel={`${r.name}, ${r.total ? `${r.right} of ${r.total}` : 'finished'}, ${when(r.day)}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingVertical: 4 }}>
          <Text style={[type.bodyStrong, { color: t.ink, flex: 1, fontSize: 15 * s }]}>{r.name}</Text>
          <Text style={[type.small, { color: look.sub, fontSize: 14 * s }]}>{r.total ? `${r.right} of ${r.total} · ` : ''}{when(r.day)}</Text>
        </View>
      ))}

      <LHeading x={x}>Games</LHeading>
      {games.some(({ pool }) => pool.name === 'sounds') ? <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s, marginBottom: 8 }}>{SOUND_COUNT}</P> : null}
      {cards.map(({ g, pool, id, gp }) => {
        const tr = gp.free;
        const { tier, played } = gp;
        const open = Math.min(pool.keys.length, tr?.intro || START_OPEN[g.id]);
        const keys = pool.keys.slice(0, open);
        const done = masteredIn(state, keys);
        return (
          <View key={id} style={{ borderTopWidth: look.border, borderTopColor: look.line, paddingTop: 16, paddingBottom: 12, gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text accessibilityRole="header" style={[type.heading, { color: t.ink, flex: 1, fontSize: 20 * s, lineHeight: 28 * s }]}>{g.title}</Text>
              {dots(tier)}
            </View>
            <Text style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s }]}>
              {gameProgressText(gp)} {open} of {pool.keys.length} {pool.label} open, {done} mastered.
              {tr?.best === TOP ? ' You have reached the top level here.' : ''}
              {tr?.choice === 'stay' ? ' You chose to keep practising here; you will be asked again later.' : ''}
            </Text>
            <ProgressBar value={gp.score} />
            {played ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                {keys.map((k) => {
                  const rec = state.items[k];
                  const label = itemLabel(k, d);
                  const sc = itemScore(rec);
                  return (
                    <View key={k} accessible accessibilityLabel={`${label}: ${rec?.m ? 'mastered' : `${Math.round(sc * 100)} percent`}`}
                      style={{ minWidth: 64, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.chip, backgroundColor: rec?.m ? t.mint : t.sand, alignItems: 'center', gap: 4 }}>
                      <Text style={{ fontFamily: fonts.gurmukhiBold, color: t.ink, fontSize: 20 * Math.min(s, 1.3), lineHeight: GURMUKHI_LINE(20 * Math.min(s, 1.3)) }}>{label}</Text>
                      {rec?.m ? <Icon name="checkmark-circle" size={16} color={t.ink} /> : <View style={{ alignSelf: 'stretch' }}><ProgressBar value={sc} /></View>}
                    </View>
                  );
                })}
              </View>
            ) : null}
            <Button title={played ? 'Play' : 'Start'} tone="ghost" icon="play" onPress={() => router.push(`/learn/play?game=${g.id}`)} style={{ alignSelf: 'flex-start' }} accessibilityLabel={`${played ? 'Play' : 'Start'} ${g.title}`} />
          </View>
        );
      })}

      {others.length ? (
        <>
          <LHeading x={x}>Levels and steps</LHeading>
          {others.map((k) => {
            const tr = state.tracks[k];
            return (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingVertical: 6 }}>
                <Text style={[type.bodyStrong, { color: t.ink, flex: 1, fontSize: 15 * s }]}>{trackLabel(k)}</Text>
                <Text style={[type.small, { color: look.sub, fontSize: 13 * s }]}>{TIERS[tr.tier].name}</Text>
                {dots(tr.tier)}
              </View>
            );
          })}
        </>
      ) : null}

      <View style={{ borderTopWidth: look.border, borderTopColor: look.line, paddingTop: 14, marginTop: 12, gap: 8 }}>
        <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s }}>These scores are kept on this phone unless you save online.</P>
        {confirm ? (
          <View style={{ gap: 8, marginTop: 8 }}>
            <P style={{ fontSize: 15 * s }}>Start the games' scores again from the beginning and clear the finished rounds? Your levels and the course are not changed.</P>
            <Button title="Yes, start again" onPress={() => { clear(); clearRounds(); setConfirm(false); }} />
            <Button title="Keep my scores" tone="ghost" onPress={() => setConfirm(false)} />
          </View>
        ) : <Button title="Start the scores again" tone="ghost" onPress={() => setConfirm(true)} />}
      </View>
      <LearnButton />
    </Screen>
  );
}
