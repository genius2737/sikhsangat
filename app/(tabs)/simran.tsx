import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { asciiDigits } from '@/keyboard/logic';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/store';
import { Button, column, fonts, motion, Pill, ProgressBar, Row, Screen, SectionTitle, SwitchRow, type, typo, useTheme, radius } from '@/ui';
import { Divider } from '@/art/ornament';
import { SimranSky } from '@/art/SimranSky';
import { GOALS, NOTE_MAX, clampGoal, cleanNote, history, skyWidth, streak } from '@/simran/logic';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useKeepAwakeWhileFocused, useReducedMotion, useToday } from '@/simran/hooks';
import { WeekBars } from '@/simran/WeekBars';
import { Timer } from '@/simran/Timer';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { useContent } from '@/content';
import { simranCounted, simranReset } from '@/points/store';
import { SevaLink } from '@/points/SevaLink';
import { useChrome } from '@/chrome/useChrome';
import { FeatureGate } from '@/page/WayOn';

// Behind feat_simran, like its tab: the address cannot open it while the tab is hidden.
export default function SimranGated() {
  return <FeatureGate flag="simran" title="Simran"><Simran /></FeatureGate>;
}

function Simran() {
  useKeepAwakeWhileFocused();
  const t = useTheme();
  const ct = useChrome();
  const { state, addSimran, resetSimranToday, setSetting } = useApp();
  const today = useToday();
  // Seva and streak (feat_points): each full mala counts there, and its gentle streak takes the place of the goal one.
  const { on } = useContent();
  const points = on('points');
  const reducedMotion = useReducedMotion();
  const count = state.simran[today] || 0;
  const goal = state.settings.simranGoal;
  const reached = count >= goal;
  const week = history(state.simran, state.simranGoals, goal, today);
  const days = streak(state.simran, state.simranGoals, goal, today);
  const streakLine = days === 0 ? ct('Reach your goal today to start a streak.') : ct(days === 1 ? 'Streak: {n} day at goal' : 'Streak: {n} days at goal', { n: days });
  const breathing = state.settings.simranBreath && !reducedMotion;

  const { width, height, fontScale } = useWindowDimensions();
  // The counter fits above the mini player while audio plays (review, 14 Dec 2026): the lamp gets smaller, the number
  // and the buttons stay in view. Until the screen is measured, the old size (a part of the window's height).
  const player = useMiniPlayerSpace();
  const [viewH, setViewH] = useState(0);
  const sky = viewH > 0 ? skyWidth(width, viewH - player, fontScale) : Math.round(Math.min(360, width - 40, (height - player) * 0.44));

  // Undo works on this session's additions for today (a tap is 1, "Add 10" is 10). After that it removes one at a time.
  const undo = useRef<number[]>([]);
  useEffect(() => { undo.current = []; }, [today]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [editingGoal, setEditingGoal] = useState(false);
  const [editingNote, setEditingNote] = useState(false);

  const add = (n: number) => {
    undo.current.push(n);
    setConfirmReset(false);
    addSimran(n);
    // Seva credits only this phone's own taps; counts from the person's other phones are credited there (feat_sync_saved_simran).
    if (points) simranCounted(today, Math.max(0, count + n - (state.simranOthers[today] ?? 0)));
    if (count < goal && count + n >= goal) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };
  const undoLast = () => {
    if (count <= 0) return;
    addSimran(-(undo.current.pop() ?? 1));
    Haptics.selectionAsync().catch(() => {});
  };

  // "Goal reached" fades in gently (or just appears, with reduced motion).
  const fade = useRef(new Animated.Value(reached ? 1 : 0)).current;
  useEffect(() => {
    if (!reached) { fade.setValue(0); return; }
    if (reducedMotion) { fade.setValue(1); return; }
    Animated.timing(fade, { toValue: 1, duration: motion.slow, useNativeDriver: true }).start();
  }, [reached, reducedMotion, fade]);

  const custom = !GOALS.includes(goal);

  return (
    <Screen style={[column, { alignItems: 'center' }]} onLayout={(e) => setViewH(e.nativeEvent.layout.height)}>
      <Text style={[typo('body', ct("Today's goal: {goal}", { goal })), { color: t.sub }]}>
        {ct("Today's goal: {goal}", { goal })}{days > 0 && !points ? `  ·  ${ct('{n} day streak', { n: days })}` : ''}
      </Text>

      {/* The lamp and the number are one large place to tap; the sky warms as the count nears the goal. */}
      <Pressable
        onPress={() => add(1)}
        accessibilityRole="button"
        accessibilityLabel={ct('Count, {count} of {goal}', { count, goal })}
        accessibilityHint={ct('Adds one')}
        style={({ pressed }) => ({ width: sky, alignItems: 'center', marginTop: 12, opacity: pressed ? 0.8 : 1 })}
      >
        <SimranSky progress={goal > 0 ? count / goal : 0} breathe={breathing} style={{ width: sky }} />
        <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: fonts.serif, fontSize: 68, lineHeight: 84, color: t.ink }}>{count}</Text>
        <Text style={[typo('label', ct('tap to count')), { color: t.sub }]}>{ct('tap to count')}</Text>
      </Pressable>

      <NoteLine note={state.settings.simranNote} editing={editingNote} setEditing={setEditingNote} onSave={(s) => setSetting('simranNote', s)} />

      <View style={{ width: '100%', maxWidth: 320, marginTop: 12 }}>
        <ProgressBar value={count / goal} />
        <View style={{ minHeight: 30, marginTop: 8, marginBottom: 12, alignItems: 'center', justifyContent: 'center' }}>
          {reached ? (
            <Animated.Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', ct('Goal reached. Waheguru.')), { color: t.ink, textAlign: 'center', opacity: fade }]}>{ct('Goal reached. Waheguru.')}</Animated.Text>
          ) : (
            <Text style={[typo('body', ct('{n} to go', { n: goal - count })), { color: t.sub, textAlign: 'center' }]}>{ct('{n} to go', { n: goal - count })}</Text>
          )}
        </View>
      </View>

      <Row style={{ justifyContent: 'center' }}>
        <Pill label={ct('Undo last tap')} onPress={undoLast} disabled={count <= 0} />
        <Pill label={ct('Add 10')} onPress={() => add(10)} />
        <Pill label={ct('Reset today')} onPress={() => setConfirmReset(true)} disabled={count <= 0} />
      </Row>
      {confirmReset ? (
        <View accessibilityLiveRegion="polite" style={{ width: '100%', maxWidth: 320, alignItems: 'center', padding: 16, borderRadius: radius.card, backgroundColor: t.sand, marginTop: 12 }}>
          <Text style={[typo('body', ct("Reset today's count of {count} to 0?", { count })), { color: t.ink, textAlign: 'center', marginBottom: 12 }]}>{ct("Reset today's count of {count} to 0?", { count })}</Text>
          <Row style={{ justifyContent: 'center' }}>
            <Pill label={ct('Cancel')} onPress={() => setConfirmReset(false)} />
            <Button title={ct('Reset')} onPress={() => { resetSimranToday(); if (points) simranReset(today); undo.current = []; setConfirmReset(false); Haptics.selectionAsync().catch(() => {}); }} />
          </Row>
        </View>
      ) : null}

      {on('simran_timer') ? <Timer today={today} /> : null}

      <View style={{ alignSelf: 'stretch' }}>
        <Divider style={{ marginTop: 24, marginBottom: 0 }} />
        <SectionTitle title={ct('Last 7 days')} />
        <WeekBars days={week} today={today} />
        {points ? <View style={{ marginTop: 12 }}><SevaLink /></View> : (
          <Text style={[typo('small', streakLine), { color: t.sub, marginTop: 12, textAlign: 'center' }]}>{streakLine}</Text>
        )}

        <SectionTitle title={ct('Goal')} />
        <Row style={{ marginBottom: 12 }}>
          {GOALS.map((n) => (
            <Pill key={n} label={String(n)} accessibilityLabel={ct('Goal {n}', { n })} active={goal === n} onPress={() => { setSetting('simranGoal', n); setEditingGoal(false); }} />
          ))}
          <Pill label={custom ? ct('Custom {n}', { n: goal }) : ct('Custom')} accessibilityLabel={custom ? ct('Goal Custom {n}', { n: goal }) : ct('Goal Custom')} active={custom || editingGoal} onPress={() => setEditingGoal(true)} />
        </Row>
        {editingGoal ? <GoalEditor initial={custom ? goal : undefined} onCancel={() => setEditingGoal(false)} onSave={(n) => { setSetting('simranGoal', n); setEditingGoal(false); }} /> : null}

        <SwitchRow
          label={ct('Breathing ring')}
          detail={ct(reducedMotion ? 'Off while your phone has Reduce Motion on' : 'A slow ring to breathe with')}
          value={breathing}
          disabled={reducedMotion}
          onChange={(v) => setSetting('simranBreath', v)}
        />
      </View>
      <FeedbackLink screen="simran" />
    </Screen>
  );
}

function NoteLine({ note, editing, setEditing, onSave }: { note: string; editing: boolean; setEditing: (v: boolean) => void; onSave: (s: string) => void }) {
  const t = useTheme();
  const ct = useChrome();
  const [draft, setDraft] = useState(note);
  useEffect(() => { if (editing) setDraft(note); }, [editing, note]);
  if (editing) {
    return (
      <View style={{ width: '100%', maxWidth: 320, alignItems: 'center' }}>
        <TextBox
          value={draft}
          onChangeText={setDraft}
          maxLength={NOTE_MAX}
          autoFocus
          placeholder={ct('e.g. Waheguru ji')}
          placeholderTextColor={t.sub}
          accessibilityLabel={ct('Your line under the count')}
          returnKeyType="done"
          onSubmitEditing={() => { onSave(cleanNote(draft)); setEditing(false); }}
          style={[type.body, { width: '100%', minHeight: 48, color: t.ink, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: radius.field, paddingHorizontal: 14, textAlign: 'center' }]}
        />
        <Row style={{ justifyContent: 'center', marginTop: 10 }}>
          <Pill label={ct('Cancel')} onPress={() => setEditing(false)} />
          {note ? <Pill label={ct('Remove')} onPress={() => { onSave(''); setEditing(false); }} /> : null}
          <Button title={ct('Save')} onPress={() => { onSave(cleanNote(draft)); setEditing(false); }} />
        </Row>
      </View>
    );
  }
  return (
    <Pressable onPress={() => setEditing(true)} accessibilityRole="button" accessibilityLabel={note ? ct('{note}. Edit your line under the count', { note }) : ct('Add a line under the count')} style={{ minHeight: 48, paddingHorizontal: 12, justifyContent: 'center' }}>
      <Text style={note ? [typo('heading', note), { color: t.ink, textAlign: 'center' }] : [typo('small', ct('Add a line under the count')), { color: t.sub, textDecorationLine: 'underline' }]}>
        {note || ct('Add a line under the count')}
      </Text>
    </Pressable>
  );
}

function GoalEditor({ initial, onSave, onCancel }: { initial?: number; onSave: (n: number) => void; onCancel: () => void }) {
  const t = useTheme();
  const ct = useChrome();
  const [text, setText] = useState(initial ? String(initial) : '');
  const n = clampGoal(text);
  const save = () => { if (n !== null) onSave(n); };
  return (
    <View style={{ width: '100%', maxWidth: 320, alignSelf: 'center', alignItems: 'center', marginBottom: 12 }}>
      <TextBox
        value={text}
        onChangeText={(s) => setText(asciiDigits(s).replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        maxLength={6}
        autoFocus
        placeholder={ct('Your goal')}
        placeholderTextColor={t.sub}
        accessibilityLabel={ct('Custom goal')}
        returnKeyType="done"
        onSubmitEditing={save}
        style={[type.bodyStrong, { width: 160, minHeight: 48, color: t.ink, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: radius.field, paddingHorizontal: 14, textAlign: 'center' }]}
      />
      {text && n === null ? <Text style={[typo('small', ct('Choose a number from 1 to 100,000')), { color: t.sub, marginTop: 6 }]}>{ct('Choose a number from 1 to 100,000')}</Text> : null}
      <Row style={{ justifyContent: 'center', marginTop: 10 }}>
        <Pill label={ct('Cancel')} onPress={onCancel} />
        <Button title={ct('Set goal')} onPress={save} disabled={n === null} />
      </Row>
    </View>
  );
}
