// Learn Harmonium home (feat_harm_home): the progress card, the tutor's tip, the entries to the other parts of Learn
// Harmonium (each only while its own switch is on) and the daily practice reminder. Also TutorTip, the one-line tip that
// other Learn Harmonium screens can show for what the learner is doing.
import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { P, radius, SwitchRow, type, useTheme } from '@/ui';
import { Words } from '@/harmonium/Words';
import { Diya } from '@/art';
import { useLook } from '@/learn/hooks';
import { TimePicker } from '@/TimePicker';
import { useContent } from '@/content';
import { dayKey, streak, type Experience } from '@/learn/logic';
import { LearnRow, LHeading } from '@/learn/components';
import { useHarmonium } from '@/harmonium/hooks';
import { useMisses } from '@/harmonium/coachUi';
import { useGameBest } from '@/harmonium/gameStore';
import { useSur } from '@/harmonium/useSay';
import { missedList, noteName } from '@/harmonium/coach';
import { duration, type Duration, flagOn, octavePhrase, practiceDays, tutorTip, visibleEntries, type TipContext, weekSeconds, totalSeconds } from './logic';
import { useHomeProgress } from './store';
import { useDailyReminder } from './reminder';
import { type HarmT, useHarmText } from './useHarmText';

const dur = (h: HarmT, d: Duration) =>
  d.kind === 'none' ? h('None yet') : d.kind === 'under' ? h('Less than a minute') : d.kind === 'min' ? h('{m} min', { m: d.m }) : h('{h} h {m} min', { h: d.h, m: d.m });
const days = (h: HarmT, n: number) => h(n === 1 ? '{n} day' : '{n} days', { n });

// The tip's text in the app language: the octave in "(middle octave)" is put in the language first.
export function tipText(h: HarmT, tip: { en: string; values?: Record<string, string | number> }) {
  const v = tip.values ? { ...tip.values, ...(typeof tip.values.octave === 'string' ? { octave: h(tip.values.octave) } : {}) } : undefined;
  return h(tip.en, v);
}

function Tip({ en, x }: { en: string; x: Experience }) {
  const t = useTheme();
  const h = useHarmText();
  const s = Math.min(x.textScale, 1.3);
  return (
    <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 16, gap: 6 }}>
      <Words accessibilityRole="header" v="bodyStrong" size={16 * s} style={{ color: t.ink }}>{h('A tip for now')}</Words>
      <Words v="body" size={16 * s} line={24 * s} style={{ color: t.ink }}>{en}</Words>
    </View>
  );
}

// For the other Learn Harmonium screens: `<TutorTip x={x} where="piece" pieceType={piece.type} chapter={piece.lesson} slips={n} />`.
// Shown only while feat_harm_home is on, and nothing when there is no tip for what the learner is doing.
export function TutorTip({ x, ...c }: TipContext & { x: Experience }) {
  const { content } = useContent();
  const h = useHarmText();
  if (!flagOn(content.config, 'harm_home')) return null;
  const tip = tutorTip(c);
  return tip ? <Tip en={tipText(h, tip)} x={x} /> : null;
}

function Stat({ label, value, extra, x, children }: { label: string; value: string; extra?: string; x: Experience; children?: React.ReactNode }) {
  const t = useTheme();
  const s = Math.min(x.textScale, 1.3);
  return (
    <View accessible accessibilityLabel={`${label}: ${value}${extra ? `. ${extra}` : ''}`} style={{ flexBasis: '46%', flexGrow: 1, minWidth: 140, gap: 2 }}>
      <Words importantForAccessibility="no" v="small" size={14 * s} style={{ color: t.sub }}>{label}</Words>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {children}
        <Words importantForAccessibility="no" v="title" size={22 * s} line={30 * s} style={{ color: t.ink }}>{value}</Words>
      </View>
      {extra ? <Words importantForAccessibility="no" v="small" size={13 * s} style={{ color: t.sub }}>{extra}</Words> : null}
    </View>
  );
}

function ProgressCard({ x }: { x: Experience }) {
  const t = useTheme();
  const h = useHarmText();
  const { state } = useHarmonium();
  const { progress } = useHomeProgress();
  const { content } = useContent();
  const today = dayKey();
  const all = practiceDays(state.days, progress);
  const st = streak(all, today);
  const gameOn = flagOn(content.config, 'harm_game');
  const scores = Object.values(useGameBest().state.best).map((b) => b.score);
  const s = Math.min(x.textScale, 1.3);
  return (
    <View style={{ backgroundColor: t.card, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, padding: 16, marginTop: 16, gap: 12 }}>
      <Words accessibilityRole="header" v="heading" size={19 * s} line={27 * s} style={{ color: t.ink }}>{h('Your practice')}</Words>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
        <Stat x={x} label={h('Days of practice')} value={String(all.length)} />
        <Stat x={x} label={h('Time practised')} value={dur(h, duration(totalSeconds(progress)))} extra={h('This week: {time}', { time: dur(h, duration(weekSeconds(progress, today))) })} />
        <Stat x={x} label={h('Practice streak')} value={days(h, st.days)} extra={st.savedByGrace ? h('One missed day was forgiven. Two in a row end the streak.') : undefined}>
          <Diya lit={st.days > 0} style={{ width: 34, height: 34 }} />
        </Stat>
        {gameOn ? <Stat x={x} label={h('Best game score')} value={scores.length ? String(Math.max(...scores)) : h('No game played yet')} /> : null}
      </View>
      <Words v="small" size={13 * s} line={19 * s} style={{ color: t.sub }}>{h('Your time and best score are kept on this phone only. Your days of practice are too, unless you save online. The time counts while a harmonium screen is open.')}</Words>
    </View>
  );
}

function ReminderCard({ x }: { x: Experience }) {
  const t = useTheme();
  const h = useHarmText();
  const r = useDailyReminder({ title: h('Time to practise the harmonium'), body: h('A few quiet minutes is enough. Little and often works best.') });
  const s = Math.min(x.textScale, 1.3);
  return (
    <View style={{ marginTop: 8 }}>
      <SwitchRow label={h('Remind me to practise every day')} value={r.prefs.enabled} onChange={(v) => r.set({ ...r.prefs, enabled: v })} disabled={!r.supported || !r.ready} />
      {!r.supported ? <P muted style={{ fontSize: 14 * s }}>{h('Reminders reach you only in the Sangat Saathi app on your phone. A web page cannot send one while it is closed.')}</P> : null}
      {r.prefs.enabled ? <TimePicker label={h('Reminder time')} hour={r.prefs.hour} minute={r.prefs.minute} onChange={(hour, minute) => r.set({ ...r.prefs, hour, minute })} /> : null}
      {r.permission !== 'granted' && r.supported ? <P muted style={{ fontSize: 14 * s }}>{h("Notifications are off for this app, so the reminder could not be set. Turn them on in your phone's settings, then try again.")}</P> : null}
    </View>
  );
}

// The block shown on the home screen under the Start here buttons. `chapter` is the chapter of the step the learner is on.
export function HarmHomePanel({ x, chapter }: { x: Experience; chapter: string | null }) {
  const h = useHarmText();
  const { content } = useContent();
  const { state } = useHarmonium();
  const { progress } = useHomeProgress();
  const { log } = useMisses();
  const sur = useSur();
  const top = missedList(log, 1).notes[0];
  const today = dayKey();
  const tip = tutorTip({
    where: 'home', chapter,
    topMissed: top ? { name: sur(noteName(top.key)), octave: octavePhrase(top.key), count: top.count } : null,
    practisedToday: practiceDays(state.days, progress).includes(today),
  });
  const entries = visibleEntries(content.config);
  const look = useLook(x);
  return (
    <>
      {tip ? <Tip en={tipText(h, tip)} x={x} /> : null}
      <ProgressCard x={x} />
      {entries.length ? (
        <>
          <LHeading x={x}>{h('More ways to practise')}</LHeading>
          <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
            {entries.map((e) => <LearnRow key={e.id} x={x} icon={e.icon} title={h(e.title)} detail={h(e.detail)} onPress={() => router.push(e.route as never)} />)}
          </View>
        </>
      ) : null}
      <LHeading x={x}>{h('Daily practice reminder')}</LHeading>
      <ReminderCard x={x} />
    </>
  );
}
