import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { asciiDigits } from '@/keyboard/logic';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/store';
import { ProgressBar, Row, SwitchRow, fonts, type, useLightStatusBar, useTheme } from '@/ui';
import { GOALS, NOTE_MAX, clampGoal, cleanNote, history, streak } from '@/simran/logic';
import { useKeepAwakeWhileFocused, useReducedMotion, useToday } from '@/simran/hooks';
import { WeekBars } from '@/simran/WeekBars';
import { BreathRing } from '@/simran/BreathRing';
import { useMiniPlayerSpace } from '@/listen/placement';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { pressedState } from '@/a11y';

const LINE = 'rgba(245,239,228,0.35)';

export default function Simran() {
  useKeepAwakeWhileFocused();
  useLightStatusBar(); // this screen is always navy
  const t = useTheme();
  const extra = useMiniPlayerSpace();
  const { state, addSimran, resetSimranToday, setSetting } = useApp();
  const today = useToday();
  const reducedMotion = useReducedMotion();
  const count = state.simran[today] || 0;
  const goal = state.settings.simranGoal;
  const reached = count >= goal;
  const week = history(state.simran, state.simranGoals, goal, today);
  const days = streak(state.simran, state.simranGoals, goal, today);
  const breathing = state.settings.simranBreath && !reducedMotion;

  const { width, height } = useWindowDimensions();
  const ring = Math.round(Math.min(300, width - 64, height * 0.38));
  const disc = ring - 56;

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
    Animated.timing(fade, { toValue: 1, duration: 900, useNativeDriver: true }).start();
  }, [reached, reducedMotion, fade]);

  const custom = !GOALS.includes(goal);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.navy }} contentContainerStyle={{ alignItems: 'center', padding: 24, paddingBottom: 40 + extra }} keyboardShouldPersistTaps="handled">
      <Text style={[type.overline, { color: t.accent }]}>WAHEGURU SIMRAN</Text>
      <Text style={[type.body, { color: t.onNavySub, marginTop: 6 }]}>
        Today's goal: {goal}{days > 0 ? `  ·  ${days} day streak` : ''}
      </Text>

      <View style={{ marginVertical: 24 }}>
        <BreathRing size={ring} breathing={breathing}>
          <Pressable
            onPress={() => add(1)}
            accessibilityRole="button"
            accessibilityLabel={`Count, ${count} of ${goal}`}
            accessibilityHint="Adds one"
            style={({ pressed }) => ({ width: disc, height: disc, borderRadius: disc / 2, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.97 : 1 }] })}
          >
            <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: fonts.serifBold, fontSize: 68, lineHeight: 80, color: t.onAccent }}>{count}</Text>
            <Text style={[type.label, { color: t.onAccent }]}>tap to count</Text>
          </Pressable>
        </BreathRing>
      </View>

      <NoteLine note={state.settings.simranNote} editing={editingNote} setEditing={setEditingNote} onSave={(s) => setSetting('simranNote', s)} />

      <View style={{ width: '100%', maxWidth: 320, marginTop: 14 }}>
        <ProgressBar value={count / goal} track="rgba(245,239,228,0.18)" />
        <View style={{ minHeight: 30, marginTop: 10, marginBottom: 14, alignItems: 'center', justifyContent: 'center' }}>
          {reached ? (
            <Animated.Text accessibilityLiveRegion="polite" style={[type.bodyStrong, { color: t.accent, textAlign: 'center', opacity: fade }]}>Goal reached. Waheguru.</Animated.Text>
          ) : (
            <Text style={[type.body, { color: t.onNavy, textAlign: 'center' }]}>{goal - count} to go</Text>
          )}
        </View>
      </View>

      <Row style={{ justifyContent: 'center', marginBottom: 12 }}>
        <Ghost label="Undo last tap" onPress={undoLast} disabled={count <= 0} />
        <Ghost label="Add 10" onPress={() => add(10)} />
        <Ghost label="Reset today" onPress={() => setConfirmReset(true)} disabled={count <= 0} />
      </Row>
      {confirmReset ? (
        <View accessibilityLiveRegion="polite" style={{ width: '100%', maxWidth: 320, alignItems: 'center', padding: 14, borderRadius: 16, borderWidth: 1, borderColor: LINE, marginBottom: 12 }}>
          <Text style={[type.body, { color: t.onNavy, textAlign: 'center', marginBottom: 10 }]}>Reset today's count of {count} to 0?</Text>
          <Row style={{ justifyContent: 'center' }}>
            <Ghost label="Cancel" onPress={() => setConfirmReset(false)} />
            <Solid label="Reset" onPress={() => { resetSimranToday(); undo.current = []; setConfirmReset(false); Haptics.selectionAsync().catch(() => {}); }} />
          </Row>
        </View>
      ) : null}

      <View style={{ width: '100%', maxWidth: 340, marginTop: 12, marginBottom: 24 }}>
        <Text style={[type.overline, { color: t.onNavySub, marginBottom: 10 }]}>LAST 7 DAYS</Text>
        <WeekBars days={week} today={today} />
        <Text style={[type.small, { color: t.onNavySub, marginTop: 10, textAlign: 'center' }]}>
          {days === 0 ? 'Reach your goal today to start a streak.' : `Streak: ${days} ${days === 1 ? 'day' : 'days'} at goal`}
        </Text>
      </View>

      <Text style={[type.overline, { color: t.onNavySub, marginBottom: 10 }]}>GOAL</Text>
      <Row style={{ justifyContent: 'center', marginBottom: 12 }}>
        {GOALS.map((n) => (
          <GoalPill key={n} label={String(n)} active={goal === n} onPress={() => { setSetting('simranGoal', n); setEditingGoal(false); }} />
        ))}
        <GoalPill label={custom ? `Custom ${goal}` : 'Custom'} active={custom || editingGoal} onPress={() => setEditingGoal(true)} />
      </Row>
      {editingGoal ? <GoalEditor initial={custom ? goal : undefined} onCancel={() => setEditingGoal(false)} onSave={(n) => { setSetting('simranGoal', n); setEditingGoal(false); }} /> : null}

      <SwitchRow
        label="Breathing ring"
        detail={reducedMotion ? 'Off while your phone has Reduce Motion on' : 'A slow ring to breathe with'}
        value={breathing}
        disabled={reducedMotion}
        onChange={(v) => setSetting('simranBreath', v)}
        labelStyle={[type.label, { color: t.onNavy }]}
        detailColor={t.onNavySub}
        knob={{ on: t.accent, off: 'rgba(245,239,228,0.25)', thumb: t.onNavy }}
        style={{ width: '100%', maxWidth: 320, marginTop: 8 }}
      />
      <FeedbackLink screen="simran" onNavy />
    </ScrollView>
  );
}

function NoteLine({ note, editing, setEditing, onSave }: { note: string; editing: boolean; setEditing: (v: boolean) => void; onSave: (s: string) => void }) {
  const t = useTheme();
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
          placeholder="e.g. Waheguru ji"
          placeholderTextColor={t.onNavySub}
          accessibilityLabel="Text under the circle"
          returnKeyType="done"
          onSubmitEditing={() => { onSave(cleanNote(draft)); setEditing(false); }}
          style={[type.body, { width: '100%', minHeight: 44, color: t.onNavy, borderWidth: 1, borderColor: LINE, borderRadius: 12, paddingHorizontal: 14, textAlign: 'center' }]}
        />
        <Row style={{ justifyContent: 'center', marginTop: 10 }}>
          <Ghost label="Cancel" onPress={() => setEditing(false)} />
          {note ? <Ghost label="Remove" onPress={() => { onSave(''); setEditing(false); }} /> : null}
          <Solid label="Save" onPress={() => { onSave(cleanNote(draft)); setEditing(false); }} />
        </Row>
      </View>
    );
  }
  return (
    <Pressable onPress={() => setEditing(true)} accessibilityRole="button" accessibilityLabel={note ? `${note}. Edit text under the circle` : 'Add text under the circle'} style={{ minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' }}>
      <Text style={note ? [{ fontFamily: fonts.serifItalic, fontSize: 18, lineHeight: 26, color: t.onNavy, textAlign: 'center' }] : [type.small, { color: t.onNavySub, textDecorationLine: 'underline' }]}>
        {note || 'Add a line under the circle'}
      </Text>
    </Pressable>
  );
}

function GoalEditor({ initial, onSave, onCancel }: { initial?: number; onSave: (n: number) => void; onCancel: () => void }) {
  const t = useTheme();
  const [text, setText] = useState(initial ? String(initial) : '');
  const n = clampGoal(text);
  const save = () => { if (n !== null) onSave(n); };
  return (
    <View style={{ width: '100%', maxWidth: 320, alignItems: 'center', marginBottom: 12 }}>
      <TextBox
        value={text}
        onChangeText={(s) => setText(asciiDigits(s).replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        maxLength={6}
        autoFocus
        placeholder="Your goal"
        placeholderTextColor={t.onNavySub}
        accessibilityLabel="Custom goal"
        returnKeyType="done"
        onSubmitEditing={save}
        style={[type.bodyStrong, { width: 160, minHeight: 44, color: t.onNavy, borderWidth: 1, borderColor: LINE, borderRadius: 12, paddingHorizontal: 14, textAlign: 'center' }]}
      />
      {text && n === null ? <Text style={[type.small, { color: t.onNavySub, marginTop: 6 }]}>Choose a number from 1 to 100,000</Text> : null}
      <Row style={{ justifyContent: 'center', marginTop: 10 }}>
        <Ghost label="Cancel" onPress={onCancel} />
        <Solid label="Set goal" onPress={save} disabled={n === null} />
      </Row>
    </View>
  );
}

function GoalPill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }} {...pressedState(active)}
      accessibilityLabel={`Goal ${label}`}
      style={{ minHeight: 44, minWidth: 60, paddingHorizontal: 16, borderRadius: 999, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: active ? t.accent : LINE, backgroundColor: active ? t.accent : 'transparent' }}
    >
      <Text style={[type.label, { color: active ? t.onAccent : t.onNavy }]}>{label}</Text>
    </Pressable>
  );
}

function Ghost({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} style={({ pressed }) => ({ minHeight: 44, paddingHorizontal: 18, borderRadius: 999, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : pressed ? 0.7 : 1 })}>
      <Text style={[type.label, { color: t.onNavy }]}>{label}</Text>
    </Pressable>
  );
}

function Solid({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} style={({ pressed }) => ({ minHeight: 44, paddingHorizontal: 20, borderRadius: 999, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : pressed ? 0.8 : 1 })}>
      <Text style={[type.label, { color: t.onAccent }]}>{label}</Text>
    </Pressable>
  );
}
