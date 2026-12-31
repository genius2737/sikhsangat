import React, { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Cols, Button, fonts, GText, GURMUKHI_LINE, P, ProgressBar, radius, Screen, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LHeading } from '@/learn/components';
import { ReadMore } from '@/learn/home';
import { clearRounds, useExperience, useLearn, useLearnData, useLook, useRounds, useToday } from '@/learn/hooks';
import { COURSE } from '@/data/course';
import { loadWords, saidIn } from '@/words/words';
import { englishRound, gamePool, GAMES, itemLabel, SOUND_COUNT, trackLabel } from '@/learn/logic';
import { gameProgress, gameProgressText, itemScore, masteredIn, otherTracks, START_OPEN, TIERS, TOP } from '@/learn/adapt';
import { useAdapt } from '@/learn/adaptStore';
import { GamesGate } from '@/learn/screens';
import { dateLocale, useChrome, useChromeLang, useSaid } from '@/chrome/useChrome';
import { dateIn } from '@/chrome/dates';
import { LearnButton } from '@/learn/wayOn';

// My progress in the games: how hard each game has become, and the score for every letter, sign and word in it.
export default function ProgressScreen() {
  return <GamesGate><Progress /></GamesGate>;
}

function Progress() {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const say = useSaid('learn'); // sentences made in src/learn/adapt.ts and logic.ts
  const x = useExperience();
  const look = useLook(x);
  const d = useLearnData();
  const { state: learn, ready: learnReady } = useLearn();
  const { state, ready, clear } = useAdapt();
  const [confirm, setConfirm] = useState(false);
  const saved = useRounds();
  // A round kept in the language of its day (before 31 Dec 2026) is put back to its English name; on an English page the word table is fetched for it.
  const old = !!saved?.some((r) => /[\u0900-\u0A7F]/.test(r.name));
  const [words, setWords] = useState(false);
  useEffect(() => { if (old) loadWords('pa').then(() => setWords(true), () => {}); }, [old]);
  const rounds = useMemo(() => saved?.map((r) => ({ ...r, name: englishRound(r.name, COURSE.length, [(en) => saidIn('pa', en, 'learn'), (en) => saidIn('hi', en, 'learn')]) })), [saved, words, lang]);
  const today = useToday();
  const when = (day: string) => (day === today ? ct('today') : dateIn({ y: +day.slice(0, 4), m: +day.slice(5, 7), d: +day.slice(8) }, dateLocale(lang), { year: true }));
  const s = x.textScale;
  const games = useMemo(() => GAMES.map((g) => {
    const pool = gamePool(g.id, learn.reached, d, x);
    return { g, pool, id: `${g.id}:${pool.name}` };
  }), [learn.reached, d, x]);
  if (!ready || !learnReady) return <Screen grid><Stack.Screen options={{ title: ct('My progress') }} /></Screen>;
  // A game's card counts its free play and its rounds in the step-by-step course; the rest are listed below it.
  const cards = games.map((y) => ({ ...y, gp: gameProgress(state.tracks, y.g.id, y.pool.name) }));
  const others = otherTracks(state.tracks, cards.flatMap((c) => c.gp.ids));
  const dots = (tier: number) => (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {TIERS.map((_, k) => <View key={k} style={{ width: 10, height: 10, borderRadius: radius.round, backgroundColor: k <= tier ? t.accent : t.track }} />)}
    </View>
  );

  // Lines made once, so typo() can give each the face and line height of its script.
  const intro = ct('Every game changes by itself as you play. Do well and it gets harder: quicker bubbles, more to choose from, look-alikes, then no help. Find it hard and it gets easier again. A good round brings one new letter or word in; when the game asks, Yes brings in more.');
  const short = ct('How far you have come in each game.');
  const noRounds = ct('No finished rounds yet. Finish any round and it is listed here.');
  const kept = ct('These scores are kept on this phone unless you save online.');
  const again = ct("Start the games' scores again from the beginning and clear the finished rounds? Your levels and the course are not changed.");
  return (
    <Screen grid>
      <Stack.Screen options={{ title: ct('My progress') }} />
      {/* NEEDS REVIEW BY A PUNJABI SPEAKER: the Gurmukhi title below. */}
      {lang === 'en' ? <GText size={26 * s}>ਮੇਰੀ ਤਰੱਕੀ</GText> : null}
      <Text style={[typo('body', short, 16 * s, 25 * s), { color: t.ink, marginTop: 6 }]}>{short}</Text>
      <ReadMore x={x} words={{ more: ct('Read more'), less: ct('Show less') }}><Text style={[typo('body', intro, 16 * s, 25 * s), { color: t.ink }]}>{intro}</Text></ReadMore>

      <LHeading x={x}>{ct('Finished rounds')}</LHeading>
      {rounds?.length === 0 ? <P muted style={{ ...typo('body', noRounds, 14 * s, 20 * s), marginBottom: 12 }}>{noRounds}</P> : null}
      {rounds?.slice(0, 8).map((r, k) => {
        const name = say(r.name), score = r.total ? ct('{right} of {total}', { right: r.right, total: r.total }) : '';
        const line = `${score ? `${score} · ` : ''}${when(r.day)}`;
        return (
          <View key={k} accessible accessibilityLabel={`${name}, ${score || ct('finished')}, ${when(r.day)}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingVertical: 4 }}>
            <Text style={[typo('bodyStrong', name, 15 * s), { color: t.ink, flex: 1 }]}>{name}</Text>
            <Text style={[typo('small', line, 14 * s), { color: look.sub, flexShrink: 1 }]}>{line}</Text>
          </View>
        );
      })}

      <LHeading x={x}>{ct('Games')}</LHeading>
      {games.some(({ pool }) => pool.name === 'sounds') ? <P muted style={{ ...typo('body', ct(SOUND_COUNT), 14 * s, 20 * s), marginBottom: 8 }}>{ct(SOUND_COUNT)}</P> : null}
      <Cols gap={24}>
      {cards.map(({ g, pool, id, gp }) => {
        const tr = gp.free;
        const { tier, played } = gp;
        const open = Math.min(pool.keys.length, tr?.intro || START_OPEN[g.id]);
        const keys = pool.keys.slice(0, open);
        const done = masteredIn(state, keys);
        const title = ct(g.title);
        const line = [
          gp.played ? say(gameProgressText(gp)) : ct('Not started yet.'),
          ct('{open} of {total} {label} open, {mastered} mastered.', { open, total: pool.keys.length, label: ct(pool.label), mastered: done }),
          tr?.best === TOP ? ct('You have reached the top level here.') : '',
          tr?.choice === 'stay' ? ct('You chose to keep practising here; you will be asked again later.') : '',
        ].filter(Boolean).join(' ');
        return (
          <View key={id} style={{ borderTopWidth: look.border, borderTopColor: look.line, paddingTop: 16, paddingBottom: 12, gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text accessibilityRole="header" style={[typo('heading', title, 20 * s, 28 * s), { color: t.ink, flex: 1 }]}>{title}</Text>
              {dots(tier)}
            </View>
            <Text style={[typo('small', line, 14 * s, 20 * s), { color: look.sub }]}>{line}</Text>
            <ProgressBar value={gp.score} />
            {played ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                {keys.map((k) => {
                  const rec = state.items[k];
                  const label = say(itemLabel(k, d));
                  const sc = itemScore(rec);
                  return (
                    <View key={k} accessible accessibilityLabel={say(`${label}: ${rec?.m ? 'mastered' : `${Math.round(sc * 100)} percent`}`)}
                      style={{ minWidth: 64, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.chip, backgroundColor: rec?.m ? t.mint : t.sand, alignItems: 'center', gap: 4 }}>
                      <Text style={{ fontFamily: fonts.gurmukhiBold, color: t.ink, fontSize: 20 * Math.min(s, 1.3), lineHeight: GURMUKHI_LINE(20 * Math.min(s, 1.3)) }}>{label}</Text>
                      {rec?.m ? <Icon name="checkmark-circle" size={16} color={t.ink} /> : <View style={{ alignSelf: 'stretch' }}><ProgressBar value={sc} /></View>}
                    </View>
                  );
                })}
              </View>
            ) : null}
            <Button title={ct(played ? 'Play' : 'Start')} tone="ghost" icon="play" onPress={() => router.push(`/learn/play?game=${g.id}`)} style={{ alignSelf: 'flex-start' }} accessibilityLabel={`${ct(played ? 'Play' : 'Start')}: ${title}`} />
          </View>
        );
      })}
      </Cols>

      {others.length ? (
        <>
          <LHeading x={x}>{ct('Levels and steps')}</LHeading>
          {others.map((k) => {
            const tr = state.tracks[k];
            const name = say(trackLabel(k)), tier = ct(TIERS[tr.tier].name);
            return (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingVertical: 6 }}>
                <Text style={[typo('bodyStrong', name, 15 * s), { color: t.ink, flex: 1 }]}>{name}</Text>
                <Text style={[typo('small', tier, 13 * s), { color: look.sub }]}>{tier}</Text>
                {dots(tr.tier)}
              </View>
            );
          })}
        </>
      ) : null}

      <View style={{ borderTopWidth: look.border, borderTopColor: look.line, paddingTop: 14, marginTop: 12, gap: 8 }}>
        <P muted style={typo('body', kept, 14 * s, 20 * s)}>{kept}</P>
        {confirm ? (
          <View style={{ gap: 8, marginTop: 8 }}>
            <P style={typo('body', again, 15 * s)}>{again}</P>
            <Button title={ct('Yes, start again')} onPress={() => { clear(); clearRounds(); setConfirm(false); }} />
            <Button title={ct('Keep my scores')} tone="ghost" onPress={() => setConfirm(false)} />
          </View>
        ) : <Button title={ct('Start the scores again')} tone="ghost" onPress={() => setConfirm(true)} />}
      </View>
      <LearnButton />
    </Screen>
  );
}
