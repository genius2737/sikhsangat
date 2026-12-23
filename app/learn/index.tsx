import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { ArchGrid, ArchTile, Button, fonts, GText, MIN_TOUCH, P, ProgressBar, raised, Screen, type, useTheme } from '@/ui';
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
  if (!on('games') && on('gurmukhi')) return <Screen><Stack.Screen options={{ title: ct(LEARN_TITLE) }} /><Opener art={LearnPhatti} width={260} /><ArchGrid><LettersRow /></ArchGrid></Screen>;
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
  if (!ready || (path.on && !path.ready)) return <Screen><Stack.Screen options={{ title: ct(LEARN_TITLE) }} /></Screen>;
  const lead = path.lead;

  // First open: who is learning? Learn's search (lessons and words, the same for every age) is here too, so
  // "See all in Learn" from the Search screen (/learn?q=) shows its words before a learner is chosen.
  if (!state.age) {
    return (
      <Screen>
        <Stack.Screen options={{ title: ct(LEARN_TITLE) }} />
        <LearnSearch />
        <Opener art={LearnPhatti} width={260} />
        <GText size={30 * x.textScale} style={{ textAlign: 'center' }}>ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ</GText>
        <LHeading x={x}>Who is learning?</LHeading>
        <P muted style={{ marginBottom: 14 }}>The levels are the same for everyone; this changes text size, pace and hints. It is saved on this phone only, with no account, and you can change it any time.</P>
        <AgePicker value={null} onPick={(age) => update({ age })} x={x} />
        <LHeading x={x}>Or start with the letters</LHeading>
        <ArchGrid><LettersRow x={x} /></ArchGrid>
      </Screen>
    );
  }

  const sum = todaySummary(state, today);
  const fresh = state.placed == null && Object.keys(state.answers).length === 0 && !(path.on && path.started);
  const ageLabel = AGE_GROUPS.find((g) => g.id === state.age)?.label ?? '';
  const s = x.textScale;
  // Roomy layout (feat_learn_roomy): more space throughout, and Today sits on one raised paper card. Off: as before.
  const sp = learnSpace(x);
  const todayStyle = sp.cardPad ? [raised(t), { alignItems: 'center' as const, padding: sp.cardPad, marginTop: sp.gap }] : { alignItems: 'center' as const };
  const firstGap = x.roomy ? sp.gap + 6 : 14; // above the main button
  const lh = sp.line; // English line height
  return (
    <Screen>
      <Stack.Screen options={{ title: ct(LEARN_TITLE) }} />

      <LearnSearch />

      {/* Today: where to carry on, then one quiet line of numbers. */}
      {lead ? (
        <View style={todayStyle}>
          <LearnPhatti style={{ maxWidth: 220, marginBottom: x.roomy ? sp.gap + 4 : 12 }} />
          <Text accessibilityRole="header" style={[type.title, { color: t.ink, textAlign: 'center', fontSize: 25 * s, lineHeight: 34 * s * lh }]}>{`Step ${path.now + 1} of ${path.total}: ${path.title}`}</Text>
          <Text style={[type.body, { color: t.ink, textAlign: 'center', fontSize: 16 * s, lineHeight: 25 * s * lh, marginTop: x.roomy ? 8 : 4 }]}>Learn to read Gurmukhi one small step at a time, from the first letter to the Mool Mantar. The practice levels below open as you pass each part.</Text>
          <Text style={[type.small, { color: look.sub, textAlign: 'center', fontSize: 14 * s, lineHeight: 20 * s * lh, marginTop: x.roomy ? 10 : 6 }]}>
            {`${path.passed} of ${path.total} steps passed · ${path.due} letters and words due for review`}
          </Text>
          <Button title={path.started ? `Continue: step ${path.now + 1}` : 'Start step 1'} tone="accent" icon="arrow-forward" onPress={() => router.push(`/learn/step?n=${path.now}`)} style={{ marginTop: firstGap, alignSelf: 'stretch' }} />
          <Button title="See all the steps" tone="ghost" icon="list" onPress={() => router.push('/learn/course')} style={{ marginTop: sp.gap, alignSelf: 'stretch' }} />
          {state.reached > 1 ? <Button title={`Practise: Level ${state.reached}, ${LEVELS[state.reached - 1].title}`} tone="ghost" icon="game-controller-outline" onPress={() => router.push(`/learn/level?n=${state.reached}`)} style={{ marginTop: sp.gap, alignSelf: 'stretch' }} /> : null}
        </View>
      ) : (
      <View style={todayStyle}>
        <LearnPhatti style={{ maxWidth: 220, marginBottom: x.roomy ? sp.gap + 4 : 12 }} />
        <Text accessibilityRole="header" style={[type.title, { color: t.ink, textAlign: 'center', fontSize: 25 * s, lineHeight: 34 * s * lh }]}>Level {state.reached}: {LEVELS[state.reached - 1].title}</Text>
        <Text style={[type.body, { color: t.ink, textAlign: 'center', fontSize: 16 * s, lineHeight: 25 * s * lh, marginTop: x.roomy ? 8 : 4 }]}>{sum.message}</Text>
        <Text style={[type.small, { color: look.sub, textAlign: 'center', fontSize: 14 * s, lineHeight: 20 * s * lh, marginTop: x.roomy ? 10 : 6 }]}>
          {sum.answered} answered today · {sum.due} due for review
        </Text>
        <Text style={[type.small, { color: look.sub, textAlign: 'center', fontSize: 14 * s, lineHeight: 20 * s * lh }]}>
          {sum.streak > 0 ? `${sum.streak} day${sum.streak === 1 ? '' : 's'} of practice in a row` : 'Start your streak today'}
          {sum.graceUsed ? '. One missed day was forgiven. Two in a row end the streak.' : ''}
        </Text>
        <Button title={`Continue: Level ${state.reached}`} tone="accent" icon="arrow-forward" onPress={() => router.push(`/learn/level?n=${state.reached}`)} style={{ marginTop: firstGap, alignSelf: 'stretch' }} />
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
          <LHeading x={x}>Already read some Gurmukhi?</LHeading>
          <P style={{ fontSize: 15 * s, lineHeight: 22 * s * lh }}>A short check (about 12 questions) opens the practice levels you are ready for. The steps above still start where you are.</P>
          <View style={{ gap: sp.gap, marginTop: sp.gap }}>
            <Button title="Take the short check" tone="ghost" onPress={() => router.push('/learn/placement')} />
          </View>
        </View>
      ) : fresh ? (
        <View>
          <LHeading x={x}>New here?</LHeading>
          <P style={{ fontSize: 15 * s, lineHeight: 22 * s * lh }}>Take a short check (about 12 questions) to find your level, or simply start at Level 1. Earlier levels always stay open.</P>
          <View style={{ gap: sp.gap, marginTop: sp.gap }}>
            <Button title="Take the short check" onPress={() => router.push('/learn/placement')} />
            <Button title="Start at Level 1" tone="ghost" onPress={() => router.push('/learn/level?n=1')} />
          </View>
        </View>
      ) : null}

      <LHeading x={x}>{lead ? 'Practice levels' : 'Your levels'}</LHeading>
      {lead ? <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s * lh, marginBottom: x.roomy ? sp.gap : 6 }}>Games that practise what the steps teach. Levels 2 to 5 open when you pass that part of the steps; every level also opens at 80% in the level before.</P> : null}
      <View accessibilityRole="list" style={[raised(t), { overflow: 'hidden', paddingHorizontal: x.roomy ? 14 : 10 }]}>
        <View style={{ marginBottom: -look.border }}>
        {LEVELS.map((l) => {
          const m = mastery(state, l.n), open = l.n <= state.reached, done = m >= UNLOCK_AT;
          return (
            <LearnRow
              key={l.n}
              x={x}
              left={<StepMark n={l.n} done={open && done} open={open} />}
              title={l.title}
              extra={<Text style={{ fontFamily: fonts.gurmukhi, color: look.sub }}>{'  '}{l.gurmukhi}</Text>}
              detail={open ? undefined : path.on && unitLevel(l.n) ? `Opens with the steps, or at 80% in level ${l.n - 1}` : `Opens at 80% in level ${l.n - 1}`}
              disabled={!open}
              onPress={() => router.push(`/learn/level?n=${l.n}`)}
              label={`Level ${l.n}, ${l.title}. ${open ? `${Math.round(m * 100)} percent mastered` : `Locked. ${path.on && unitLevel(l.n) ? `Pass that part of the steps, or reach 80 percent in level ${l.n - 1}, to open it.` : `Reach 80 percent in level ${l.n - 1} to open it.`}`}`}
            >
              {open ? <View style={{ marginTop: 6 }}><ProgressBar value={m} /></View> : null}
            </LearnRow>
          );
        })}
        </View>
      </View>

      <LHeading x={x}>Games</LHeading>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s * lh, marginBottom: x.roomy ? sp.gap : 6 }}>Every game changes by itself: harder when you do well, easier when it is tricky.</P>
      <ArchGrid>
        {arrange(more, 's:learn-games', [...GAMES.map((g) => ({ id: ID.game(g.id), g })), { id: ID.progress, g: null }], (e) => e.id).map(({ id, g }) => (g
          ? <ArchTile key={g.id} scale={s} icon={g.icon as IconName} label={renamedAs(more, id, lang) ?? g.title} detail={g.about} onPress={() => router.push(`/learn/play?game=${g.id}`)} />
          : <ArchTile key="progress" scale={s} icon="stats-chart-outline" label={renamedAs(more, id, lang) ?? ct('My progress in the games')} onPress={() => router.push('/learn/progress')} />))}
      </ArchGrid>

      <LHeading x={x}>Settings</LHeading>
      {sp.foldSettings ? (
        <Pressable
          onPress={() => setSettingsOpen(!settingsOpen)}
          accessibilityRole="button"
          accessibilityState={{ expanded: settingsOpen }}
          aria-expanded={settingsOpen}
          accessibilityLabel={`Learner and game settings. Learner: ${ageLabel}. ${settingsOpen ? 'Close' : 'Open'}`}
          style={({ pressed }) => [raised(t, pressed ? t.sand : t.card), { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + sp.rowExtra, paddingHorizontal: 16, paddingVertical: sp.rowPad, marginBottom: settingsOpen ? sp.gap : 0 }]}
        >
          <Icon name="options" size={24} color={t.icon} />
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: t.ink, fontSize: 16 * s, lineHeight: 24 * s * lh }]}>Learner and game settings</Text>
            <Text style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s * lh }]}>{`${ageLabel} · Easy mode ${state.mode === 'easy' ? 'on' : 'off'}`}</Text>
          </View>
          <Icon name={settingsOpen ? 'chevron-up' : 'chevron-down'} size={20} color={look.sub} />
        </Pressable>
      ) : null}
      {!sp.foldSettings || settingsOpen ? (
      <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
        <Pressable onPress={() => setChangingAge(!changingAge)} accessibilityRole="button" accessibilityLabel={`Learner: ${ageLabel}. ${changingAge ? 'Close' : 'Change'}`} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56 }}>
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>Learner</Text>
            <Text style={[type.small, { color: look.sub, fontSize: 14 * s }]}>{ageLabel}</Text>
          </View>
          <Text style={[type.label, { color: t.ink }]}>{changingAge ? 'Close' : 'Change'}</Text>
        </Pressable>
        {changingAge ? <View style={{ marginBottom: 10 }}><AgePicker value={state.age} onPick={(age) => { update({ age, timer: false }); setChangingAge(false); }} x={x} /></View> : null}
        <SwitchRow label="Easy mode" detail="Fewer bubbles, and a hint after the first try" value={state.mode === 'easy'} onChange={(v) => update({ mode: v ? 'easy' : 'normal' })} x={x} />
        <SwitchRow label="Calm motion" detail="Bubbles stay still (also on when your phone asks for reduced motion)" value={state.reduceMotion || !x.motion} onChange={(v) => update({ reduceMotion: v })} x={x} />
        {x.timerAllowed ? <SwitchRow label="Stopwatch" detail="Shows how long a round takes. Nothing ever runs out." value={state.timer} onChange={(v) => update({ timer: v })} x={x} /> : null}
        {content.on('gurmukhi_record') && content.on('gurmukhi_sound') ? (
          <Pressable onPress={() => router.push('/learn/record')} accessibilityRole="button" accessibilityLabel="Record the letters. For the person the owner chose; needs a recorder code." style={{ minHeight: 56, justifyContent: 'center' }}>
            <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>Record the letters</Text>
            <Text style={[type.small, { color: look.sub, fontSize: 14 * s }]}>For the person the owner chose to record the sounds (needs a recorder code)</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={() => router.push('/learn/placement')} accessibilityRole="button" style={{ minHeight: 56, justifyContent: 'center' }}>
          <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>Take the placement check {state.placed ? `(last result: Level ${state.placed})` : ''}</Text>
        </Pressable>
        {confirmReset ? (
          <View style={{ gap: 8, paddingVertical: 8 }}>
            <P style={{ fontSize: 15 * s }}>{path.on && path.opens > 1 ? `Clear the game progress on this phone? Levels go back to Level ${path.opens}, because the steps you passed keep their levels open. To clear the steps too, use Clear steps on the steps page.` : 'Clear all Learn Gurmukhi / Punjabi progress on this phone? Levels go back to Level 1.'}</P>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title="Clear progress" onPress={() => { reset(); clearRounds(); setConfirmReset(false); }} style={{ flex: 1 }} />
              <Button title="Keep it" tone="ghost" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setConfirmReset(true)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 12, justifyContent: 'center' }}>
            <Text style={[type.body, { color: look.sub, fontSize: 15 * s }]}>Clear my progress</Text>
          </Pressable>
        )}
      </View>
      ) : null}
    </Screen>
  );
}
