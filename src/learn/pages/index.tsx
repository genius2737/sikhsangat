import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { ArchGrid, ArchTile, Button, fonts, GText, MIN_TOUCH, P, ProgressBar, raised, Screen, type, typo, useTheme } from '@/ui';
import { LearnPhatti } from '@/art';
import { clearRounds, useCoursePath, useExperience, useLearn, useLook, useToday } from '@/learn/hooks';
import { AGE_GROUPS, GAMES, learnSpace, LEVELS, mastery, todaySummary, unitLevel, UNLOCK_AT } from '@/learn/logic';
import { AgePicker, GamesGate, SwitchRow } from '@/learn/screens';
import { LearnRow, LHeading, StepMark } from '@/learn/components';
import { MissedCard } from '@/learn/CoachCard';
import { LearnSearch } from '@/learn/LearnSearch';
import { LEARN_TITLE } from '@/learn/section';
import { useContent } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
// feat_admin_tree_more: the owner's names, hides and order for the tiles (src/structure/more.ts).
import { ID, arrange, isHidden, renamedAs, useMoreTree } from '@/structure/more';
import { Opener } from '@/listen/page';
import { Icon, type IconName } from '@/art/Icon';
import type { Experience } from '@/learn/logic';

export default function LearnHome() {
  const { on } = useContent();
  const ct = useChrome();
  // Only the letters switched on (feat_gurmukhi without feat_games): the section holds just Alphabet and sounds.
  if (!on('games') && on('gurmukhi')) return <Screen grid><Stack.Screen options={{ title: ct(LEARN_TITLE) }} /><Opener art={LearnPhatti} width={260} /><ArchGrid><LettersRow /></ArchGrid></Screen>;
  return <GamesGate><Home /></GamesGate>;
}

// The first lesson: the 35 letters, vowel signs and letter practice. Open to everyone, with no level to reach first.
function LettersRow({ x }: { x?: Experience }) {
  const ct = useChrome();
  const lang = useChromeLang();
  const more = useMoreTree();
  return <ArchTile scale={x?.textScale} icon="text" label={renamedAs(more, ID.letters, lang) ?? ct('Alphabet and sounds')} detail={ct('The 35 letters, the vowel signs and letter practice.')} onPress={() => router.push('/learn/letters')} />;
}

function Home() {
  const t = useTheme();
  const ct = useChrome();
  const { state, ready, update, reset } = useLearn();
  const x = useExperience();
  const look = useLook(x);
  const today = useToday();
  const [changingAge, setChangingAge] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  // Roomy layout (feat_learn_roomy): the settings wait behind one row so the page stays short and calm.
  const [settingsOpen, setSettingsOpen] = useState(false);
  // One path (feat_learn_gurmukhi_v2): until the course is finished, it leads and the levels are its practice.
  const path = useCoursePath();
  const content = useContent();
  const more = useMoreTree();
  const lang = useChromeLang();
  if (!ready || (path.on && !path.ready)) return <Screen grid><Stack.Screen options={{ title: ct(LEARN_TITLE) }} /></Screen>;
  const lead = path.lead;

  // First open: who is learning? Learn's search (lessons and words, the same for every age) is here too, so
  // "See all in Learn" from the Search screen (/learn?q=) shows its words before a learner is chosen.
  if (!state.age) {
    return (
      <Screen grid>
        <Stack.Screen options={{ title: ct(LEARN_TITLE) }} />
        <LearnSearch />
        <Opener art={LearnPhatti} width={260} />
        {lang !== 'en' ? null : <GText size={30 * x.textScale} style={{ textAlign: 'center' }}>ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ</GText>}
        <LHeading x={x}>{ct('Who is learning?')}</LHeading>
        <P muted style={{ marginBottom: 14 }}>{ct('The levels are the same for everyone; this changes text size, pace and hints. It is kept on this phone unless you save online, needs no account, and you can change it any time.')}</P>
        <AgePicker value={null} onPick={(age) => update({ age })} x={x} />
        <LHeading x={x}>{ct('Or start with the letters')}</LHeading>
        <ArchGrid><LettersRow x={x} /></ArchGrid>
      </Screen>
    );
  }

  const sum = todaySummary(state, today);
  // The words of Today's line are chosen in src/learn/logic.ts; here each one is looked up (or filled) for the app language.
  const message = sum.answered === 0 ? ct(sum.message) : state.age === 'seniors' ? ct('You practised {n} today. Well done.', { n: sum.answered }) : ct('{right} of {answered} right today. Nice work.', { right: sum.right, answered: sum.answered });
  const fresh = state.placed == null && Object.keys(state.answers).length === 0 && !(path.on && path.started);
  const ageLabel = AGE_GROUPS.find((g) => g.id === state.age)?.label ?? '';
  const s = x.textScale;
  // Roomy layout (feat_learn_roomy): more space throughout, and Today sits on one raised paper card. Off: as before.
  const sp = learnSpace(x);
  const todayStyle = sp.cardPad ? [raised(t), { alignItems: 'center' as const, padding: sp.cardPad, marginTop: sp.gap }] : { alignItems: 'center' as const };
  const firstGap = x.roomy ? sp.gap + 6 : 14; // above the main button
  const lh = sp.line; // English line height
  // Words of the Today block, made once so typo() can pick the face and line height for the script they come out in.
  const stepTitle = ct('Step {n} of {total}: {title}', { n: path.now + 1, total: path.total, title: ct(path.title) });
  const stepIntro = ct('Learn to read Gurmukhi one small step at a time, from the first letter to the Mool Mantar. The practice levels below open as you pass each part.');
  const stepCount = ct('{passed} of {total} steps passed · {due} letters and words due for review', { passed: path.passed, total: path.total, due: path.due });
  const levelTitle = ct('Level {n}: {title}', { n: state.reached, title: ct(LEVELS[state.reached - 1].title) });
  const answeredLine = ct('{answered} answered today · {due} due for review', { answered: sum.answered, due: sum.due });
  const streakLine = (sum.streak > 0 ? (sum.streak === 1 ? ct('1 day of practice in a row') : ct('{n} days of practice in a row', { n: sum.streak })) : ct('Start your streak today')) + (sum.graceUsed ? ct('. One missed day was forgiven. Two in a row end the streak.') : '');
  const settingsLabel = ct('Learner and game settings');
  const settingsLine = ct(state.mode === 'easy' ? '{age} · Easy mode on' : '{age} · Easy mode off', { age: ct(ageLabel) });
  const learnerWord = ct('Learner');
  const ageWord = ct(ageLabel);
  const toggleWord = changingAge ? ct('Close') : ct('Change');
  const recordWord = ct('Record the letters');
  const recordDetail = ct('For the person the owner chose to record the sounds (needs a recorder code)');
  const placementWord = state.placed ? ct('Take the placement check (last result: Level {n})', { n: state.placed }) : ct('Take the placement check');
  const clearWord = ct('Clear my progress');
  return (
    <Screen grid>
      <Stack.Screen options={{ title: ct(LEARN_TITLE) }} />

      <LearnSearch />

      {/* Today: where to carry on, then one quiet line of numbers. */}
      {lead ? (
        <View style={todayStyle}>
          <LearnPhatti style={{ maxWidth: 220, marginBottom: x.roomy ? sp.gap + 4 : 12 }} />
          <Text accessibilityRole="header" style={[typo('title', stepTitle, 25 * s, 34 * s * lh), { color: t.ink, textAlign: 'center' }]}>{stepTitle}</Text>
          <Text style={[typo('body', stepIntro, 16 * s, 25 * s * lh), { color: t.ink, textAlign: 'center', marginTop: x.roomy ? 8 : 4 }]}>{stepIntro}</Text>
          <Text style={[typo('small', stepCount, 14 * s, 20 * s * lh), { color: look.sub, textAlign: 'center', marginTop: x.roomy ? 10 : 6 }]}>
            {stepCount}
          </Text>
          <Button title={path.started ? ct('Continue: step {n}', { n: path.now + 1 }) : ct('Start step 1')} tone="accent" icon="arrow-forward" onPress={() => router.push(`/learn/step?n=${path.now}`)} style={{ marginTop: firstGap, alignSelf: 'stretch' }} />
          <Button title={ct('See all the steps')} tone="ghost" icon="list" onPress={() => router.push('/learn/course')} style={{ marginTop: sp.gap, alignSelf: 'stretch' }} />
          {state.reached > 1 ? <Button title={ct('Practise: Level {n}, {title}', { n: state.reached, title: ct(LEVELS[state.reached - 1].title) })} tone="ghost" icon="game-controller-outline" onPress={() => router.push(`/learn/level?n=${state.reached}`)} style={{ marginTop: sp.gap, alignSelf: 'stretch' }} /> : null}
        </View>
      ) : (
      <View style={todayStyle}>
        <LearnPhatti style={{ maxWidth: 220, marginBottom: x.roomy ? sp.gap + 4 : 12 }} />
        <Text accessibilityRole="header" style={[typo('title', levelTitle, 25 * s, 34 * s * lh), { color: t.ink, textAlign: 'center' }]}>{levelTitle}</Text>
        <Text style={[typo('body', message, 16 * s, 25 * s * lh), { color: t.ink, textAlign: 'center', marginTop: x.roomy ? 8 : 4 }]}>{message}</Text>
        <Text style={[typo('small', answeredLine, 14 * s, 20 * s * lh), { color: look.sub, textAlign: 'center', marginTop: x.roomy ? 10 : 6 }]}>
          {answeredLine}
        </Text>
        <Text style={[typo('small', streakLine, 14 * s, 20 * s * lh), { color: look.sub, textAlign: 'center' }]}>
          {streakLine}
        </Text>
        <Button title={ct('Continue: Level {n}', { n: state.reached })} tone="accent" icon="arrow-forward" onPress={() => router.push(`/learn/level?n=${state.reached}`)} style={{ marginTop: firstGap, alignSelf: 'stretch' }} />
      </View>
      )}

      <View style={{ marginTop: x.roomy ? sp.section : 20 }}>
        <ArchGrid>
          <LettersRow x={x} />
          {lead || isHidden(more, ID.course) ? null : <ArchTile scale={s} icon="school-outline" label={renamedAs(more, ID.course, lang) ?? ct('Step by step from zero')} detail={ct('Never read Gurmukhi before? Learn it one small step at a time, from the first letter to the Mool Mantar.')} onPress={() => router.push('/learn/course')} />}
        </ArchGrid>
      </View>

      <MissedCard scale={s} />

      {fresh && lead ? (
        <View>
          <LHeading x={x}>{ct('Already read some Gurmukhi?')}</LHeading>
          <P style={{ fontSize: 15 * s, lineHeight: 22 * s * lh }}>{ct('A short check (about 12 questions) opens the practice levels you are ready for. The steps above still start where you are.')}</P>
          <View style={{ gap: sp.gap, marginTop: sp.gap }}>
            <Button title={ct('Take the short check')} tone="ghost" onPress={() => router.push('/learn/placement')} />
          </View>
        </View>
      ) : fresh ? (
        <View>
          <LHeading x={x}>{ct('New here?')}</LHeading>
          <P style={{ fontSize: 15 * s, lineHeight: 22 * s * lh }}>{ct('Take a short check (about 12 questions) to find your level, or simply start at Level 1. Earlier levels always stay open.')}</P>
          <View style={{ gap: sp.gap, marginTop: sp.gap }}>
            <Button title={ct('Take the short check')} onPress={() => router.push('/learn/placement')} />
            <Button title={ct('Start at Level 1')} tone="ghost" onPress={() => router.push('/learn/level?n=1')} />
          </View>
        </View>
      ) : null}

      <LHeading x={x}>{lead ? ct('Practice levels') : ct('Your levels')}</LHeading>
      {lead ? <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s * lh, marginBottom: x.roomy ? sp.gap : 6 }}>{ct('Games that practise what the steps teach. Levels 2 to 5 open when you pass that part of the steps; every level also opens at 80% in the level before.')}</P> : null}
      <View accessibilityRole="list" style={[raised(t), { overflow: 'hidden', paddingHorizontal: x.roomy ? 14 : 10 }]}>
        <View style={{ marginBottom: -look.border }}>
        {LEVELS.map((l) => {
          const m = mastery(state, l.n), open = l.n <= state.reached, done = m >= UNLOCK_AT;
          return (
            <LearnRow
              key={l.n}
              x={x}
              left={<StepMark n={l.n} done={open && done} open={open} />}
              title={ct(l.title)}
              extra={ct(l.title).includes(l.gurmukhi) ? undefined : <Text style={{ fontFamily: fonts.gurmukhi, color: look.sub }}>{'  '}{l.gurmukhi}</Text>}
              detail={open ? undefined : path.on && unitLevel(l.n) ? ct('Opens with the steps, or at 80% in level {n}', { n: l.n - 1 }) : ct('Opens at 80% in level {n}', { n: l.n - 1 })}
              disabled={!open}
              onPress={() => router.push(`/learn/level?n=${l.n}`)}
              label={open ? ct('Level {n}, {title}. {percent} percent mastered', { n: l.n, title: ct(l.title), percent: Math.round(m * 100) }) : path.on && unitLevel(l.n) ? ct('Level {n}, {title}. Locked. Pass that part of the steps, or reach 80 percent in level {before}, to open it.', { n: l.n, title: ct(l.title), before: l.n - 1 }) : ct('Level {n}, {title}. Locked. Reach 80 percent in level {before} to open it.', { n: l.n, title: ct(l.title), before: l.n - 1 })}
            >
              {open ? <View style={{ marginTop: 6 }}><ProgressBar value={m} /></View> : null}
            </LearnRow>
          );
        })}
        </View>
      </View>

      <LHeading x={x}>{ct('Games')}</LHeading>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s * lh, marginBottom: x.roomy ? sp.gap : 6 }}>{ct('Every game changes by itself: harder when you do well, easier when it is tricky.')}</P>
      <ArchGrid>
        {arrange(more, 's:learn-games', [...GAMES.map((g) => ({ id: ID.game(g.id), g })), { id: ID.progress, g: null }], (e) => e.id).map(({ id, g }) => (g
          ? <ArchTile key={g.id} scale={s} icon={g.icon as IconName} label={renamedAs(more, id, lang) ?? ct(g.title)} detail={ct(g.about)} onPress={() => router.push(`/learn/play?game=${g.id}`)} />
          : <ArchTile key="progress" scale={s} icon="stats-chart-outline" label={renamedAs(more, id, lang) ?? ct('My progress in the games')} onPress={() => router.push('/learn/progress')} />))}
      </ArchGrid>

      <LHeading x={x}>{ct('Settings')}</LHeading>
      {sp.foldSettings ? (
        <Pressable
          onPress={() => setSettingsOpen(!settingsOpen)}
          accessibilityRole="button"
          accessibilityState={{ expanded: settingsOpen }}
          aria-expanded={settingsOpen}
          accessibilityLabel={ct(settingsOpen ? 'Learner and game settings. Learner: {age}. Close' : 'Learner and game settings. Learner: {age}. Open', { age: ct(ageLabel) })}
          style={({ pressed }) => [raised(t, pressed ? t.sand : t.card), { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + sp.rowExtra, paddingHorizontal: 16, paddingVertical: sp.rowPad, marginBottom: settingsOpen ? sp.gap : 0 }]}
        >
          <Icon name="options" size={24} color={t.icon} />
          <View style={{ flex: 1 }}>
            <Text style={[typo('bodyStrong', settingsLabel, 16 * s, 24 * s * lh), { color: t.ink }]}>{settingsLabel}</Text>
            <Text style={[typo('small', settingsLine, 14 * s, 20 * s * lh), { color: look.sub }]}>{settingsLine}</Text>
          </View>
          <Icon name={settingsOpen ? 'chevron-up' : 'chevron-down'} size={20} color={look.sub} />
        </Pressable>
      ) : null}
      {!sp.foldSettings || settingsOpen ? (
      <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
        <Pressable onPress={() => setChangingAge(!changingAge)} accessibilityRole="button" accessibilityLabel={ct(changingAge ? 'Learner: {age}. Close' : 'Learner: {age}. Change', { age: ct(ageLabel) })} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56 }}>
          <View style={{ flex: 1 }}>
            <Text style={[typo('bodyStrong', learnerWord, 15 * s), { color: t.ink }]}>{learnerWord}</Text>
            <Text style={[typo('small', ageWord, 14 * s), { color: look.sub }]}>{ageWord}</Text>
          </View>
          <Text style={[typo('label', toggleWord), { color: t.ink }]}>{toggleWord}</Text>
        </Pressable>
        {changingAge ? <View style={{ marginBottom: 10 }}><AgePicker value={state.age} onPick={(age) => { update({ age, timer: false }); setChangingAge(false); }} x={x} /></View> : null}
        <SwitchRow label={ct('Easy mode')} detail={ct('Fewer bubbles, and a hint after the first try')} value={state.mode === 'easy'} onChange={(v) => update({ mode: v ? 'easy' : 'normal' })} x={x} />
        <SwitchRow label={ct('Calm motion')} detail={ct('Bubbles stay still (also on when your phone asks for reduced motion)')} value={state.reduceMotion || !x.motion} onChange={(v) => update({ reduceMotion: v })} x={x} />
        {x.timerAllowed ? <SwitchRow label={ct('Stopwatch')} detail={ct('Shows how long a round takes. Nothing ever runs out.')} value={state.timer} onChange={(v) => update({ timer: v })} x={x} /> : null}
        {content.on('gurmukhi_record') && content.on('gurmukhi_sound') ? (
          <Pressable onPress={() => router.push('/learn/record')} accessibilityRole="button" accessibilityLabel={ct('Record the letters. For the person the owner chose; needs a recorder code.')} style={{ minHeight: 56, justifyContent: 'center' }}>
            <Text style={[typo('bodyStrong', recordWord, 15 * s), { color: t.ink }]}>{recordWord}</Text>
            <Text style={[typo('small', recordDetail, 14 * s), { color: look.sub }]}>{recordDetail}</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={() => router.push('/learn/placement')} accessibilityRole="button" style={{ minHeight: 56, justifyContent: 'center' }}>
          <Text style={[typo('bodyStrong', placementWord, 15 * s), { color: t.ink }]}>{placementWord}</Text>
        </Pressable>
        {confirmReset ? (
          <View style={{ gap: 8, paddingVertical: 8 }}>
            <P style={{ fontSize: 15 * s }}>{path.on && path.opens > 1 ? ct('Clear the game progress on this phone? Levels go back to Level {n}, because the steps you passed keep their levels open. To clear the steps too, use Clear steps on the steps page.', { n: path.opens }) : ct('Clear all Learn Gurmukhi / Punjabi progress on this phone? Levels go back to Level 1.')}</P>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title={ct('Clear progress')} onPress={() => { reset(); clearRounds(); setConfirmReset(false); }} style={{ flex: 1 }} />
              <Button title={ct('Keep it')} tone="ghost" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setConfirmReset(true)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 12, justifyContent: 'center' }}>
            <Text style={[typo('body', clearWord, 15 * s), { color: look.sub }]}>{clearWord}</Text>
          </Pressable>
        )}
      </View>
      ) : null}
    </Screen>
  );
}
