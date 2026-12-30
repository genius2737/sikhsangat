import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { fonts, GURMUKHI_LINE, MIN_TOUCH, radius, type, typo, useA11yPass, useTheme } from '@/ui';
import { Icon, type IconName } from '@/art/Icon';
import { learnSpace, type Experience, type Prompt } from './logic';
import { useLook } from './hooks';
import { mayVoice } from './sacred';
import type { LessonSpeech } from '@/gurmukhi/joinSpeech';
import { decorative, pressedState } from '@/a11y';
import { useChrome, useLesson, useSaid } from '@/chrome/useChrome';

export type BubbleState = 'idle' | 'chosen' | 'right' | 'tried' | 'faded' | 'hint';

// A Gurmukhi (or English) bubble. Floats gently unless motion is off; a right answer grows a little, a miss
// only changes the outline, so nothing ever flashes.
// onPressDone: called when a pale bubble (tried, or hidden by a hint) is tapped, so the game can say why (audit M8).
export function Bubble({ text, gurmukhi, x, state = 'idle', onPress, onPressDone, label, size = 'md', delay = 0 }: {
  text: string; gurmukhi: boolean; x: Experience; state?: BubbleState; onPress?: () => void; onPressDone?: () => void; label?: string; size?: 'sm' | 'md' | 'lg'; delay?: number;
}) {
  const look = useLook(x);
  const { t } = look;
  const ct = useChrome();
  const float = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!x.motion) { float.setValue(0); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: x.floatMs + delay * 170, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: x.floatMs + delay * 170, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [x.motion, x.floatMs, delay, float]);
  useEffect(() => {
    if (state !== 'right' || !x.motion) return;
    Animated.sequence([
      Animated.timing(pop, { toValue: 1.12, duration: 160, useNativeDriver: true }),
      Animated.timing(pop, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
  }, [state, x.motion, pop]);

  const short = Array.from(text).length <= 4;
  const base = { sm: 60, md: 76, lg: 92 }[size] * x.textScale;
  const fontSize = (gurmukhi ? (short ? 34 : 24) : short ? 22 : 17) * x.textScale * (size === 'sm' ? 0.8 : 1);
  const bg = state === 'right' ? t.mint : state === 'chosen' || state === 'hint' ? t.accent : state === 'tried' ? t.card : t.sand;
  const fg = state === 'chosen' || state === 'hint' ? t.onAccent : t.ink;
  const borderColor = state === 'right' ? t.ink : state === 'tried' ? t.icon : state === 'hint' ? t.ink : x.highContrast ? t.ink : t.accent;
  const dy = float.interpolate({ inputRange: [0, 1], outputRange: [0, -5] });
  const done = state === 'tried' || state === 'faded';
  const disabled = !onPress || state === 'right' || done;
  const pressable = !disabled || (done && !!onPressDone);
  const status = state === 'right' ? ', ' + ct('correct') : state === 'tried' ? ', ' + ct('tried already') : state === 'chosen' ? ', ' + ct('selected') : state === 'faded' ? ', ' + ct('hidden by a hint') : '';
  return (
    <Animated.View style={{ transform: [{ translateY: dy }, { scale: pop }], opacity: state === 'faded' ? 0.3 : 1, maxWidth: '100%' }}>
      <Pressable
        onPress={done ? onPressDone : onPress}
        disabled={!pressable}
        accessibilityRole="button"
        accessibilityLabel={(label ?? text) + status}
        accessibilityState={{ disabled, selected: state === 'chosen' }} {...pressedState(state === 'chosen')}
        style={({ pressed }) => ({
          minWidth: Math.max(MIN_TOUCH, short ? base : 0),
          minHeight: Math.max(MIN_TOUCH, base),
          paddingHorizontal: short ? 6 : 18 * x.textScale,
          borderRadius: radius.control,
          backgroundColor: bg,
          borderWidth: state === 'tried' ? 2 : x.highContrast ? 3 : 2,
          borderStyle: state === 'tried' ? 'dashed' : 'solid',
          borderColor,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <Text style={[gurmukhi ? { fontSize, lineHeight: GURMUKHI_LINE(fontSize), fontFamily: fonts.gurmukhiBold } : typo('bodyStrong', text, fontSize, Math.round(fontSize * 1.3)), { color: fg, textAlign: 'center' }]}>{text}</Text>
        {state === 'right' || state === 'tried' ? (
          <Icon name={state === 'right' ? 'checkmark-circle' : 'refresh-circle'} size={18 * x.textScale} color={state === 'right' ? t.ink : t.icon} style={{ position: 'absolute', top: -4, right: -4 }} />
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

// Round "Hear it" button. Hidden when the phone has no Punjabi voice, and always for Gurbani (src/learn/sacred.ts).
export function HearIt({ text, speech, x, label: given }: { text?: string; speech: LessonSpeech; x: Experience; label?: string }) {
  const { t } = useLook(x);
  const ct = useChrome();
  if (!text || !mayVoice(text) || !(speech.can?.(text) ?? speech.available)) return null;
  // A recording that would not open says so on its own button; a tap tries again.
  const label = speech.failed === text ? ct('The recording did not open. Check the internet and try again.') : given ?? ct('Hear it');
  return (
    <Pressable
      onPress={() => speech.speak(text)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: MIN_TOUCH + 4, paddingHorizontal: 16, borderRadius: radius.control, backgroundColor: t.navy, opacity: pressed ? 0.85 : 1 })}
    >
      <Icon name="volume-high" size={20 * x.textScale} color={t.accent} />
      <Text style={[typo('bodyStrong', label, 15 * x.textScale), { color: t.onNavy }]}>{label}</Text>
    </Pressable>
  );
}

// The question, on the page itself: a big picture, the Gurmukhi, the instruction and the meaning.
export function PromptCard({ prompt, x, speech, children }: { prompt: Prompt; x: Experience; speech: LessonSpeech; children?: React.ReactNode }) {
  const look = useLook(x);
  const { t } = look;
  const say = useSaid('learn');
  const sp = learnSpace(x);
  const { clue } = useLesson();
  const text = say(prompt.text), english = prompt.english ? clue(prompt.english) : '';
  return (
    <View style={{ borderBottomColor: look.line, borderBottomWidth: look.border, paddingBottom: x.roomy ? 16 + sp.rowPad : 16, alignItems: 'center', gap: x.roomy ? 10 : 6, marginBottom: x.roomy ? 14 + sp.gap : 14 }}>
      {prompt.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhiBold, color: t.ink, fontSize: 52 * x.textScale, lineHeight: GURMUKHI_LINE(52 * x.textScale), textAlign: 'center' }}>{prompt.gurmukhi}</Text> : null}
      <Text accessibilityRole="header" style={[typo('heading', text, 18 * x.textScale, 26 * x.textScale * sp.line), { color: t.ink, textAlign: 'center' }]}>{text}</Text>
      {english ? <Text style={[typo('body', english, 15 * x.textScale, 22 * x.textScale * sp.line), { color: look.sub, textAlign: 'center' }]}>{english}</Text> : null}
      <HearIt text={prompt.say} speech={speech} x={x} />
      {children}
    </View>
  );
}

// Plain text sized for the learner.
export function LText({ x, children, muted, bold, center, style }: { x: Experience; children: React.ReactNode; muted?: boolean; bold?: boolean; center?: boolean; style?: object }) {
  const look = useLook(x);
  return (
    <Text style={[typo(bold ? 'bodyStrong' : 'body', children, 15 * x.textScale, 22 * x.textScale * learnSpace(x).line), { color: muted ? look.sub : look.ink, textAlign: center ? 'center' : 'left' }, style]}>
      {children}
    </Text>
  );
}

// Small action button used inside games (Hint, Clear, Next), at least 44pt high.
export function GameButton({ title, icon, onPress, x, tone = 'ghost', disabled }: { title: string; icon?: IconName; onPress: () => void; x: Experience; tone?: 'ghost' | 'primary' | 'accent'; disabled?: boolean }) {
  const look = useLook(x);
  const { t } = look;
  const c = tone === 'primary' ? { bg: t.primary, fg: t.onPrimary, b: t.primary } : tone === 'accent' ? { bg: t.accent, fg: t.onAccent, b: t.accent } : { bg: 'transparent', fg: t.ink, b: look.line };
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => ({ minHeight: Math.max(x.roomy ? 56 : 48, 48 * x.textScale * 0.9), paddingHorizontal: x.roomy ? 22 : 18, borderRadius: radius.control, borderWidth: look.border, borderColor: c.b, backgroundColor: c.bg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 })}
    >
      {icon ? <Icon name={icon} size={18 * x.textScale} color={c.fg} /> : null}
      <Text style={[typo('bodyStrong', title, 15 * x.textScale), { color: c.fg, flexShrink: 1, textAlign: 'center' }]}>{title}</Text>
    </Pressable>
  );
}

// A place to go or a thing to read, on the page between hairlines: a mark on the left, words, a chevron.
// `x` sizes the words for the learner and makes the lines dark for high contrast.
export function LearnRow({ x, icon, left, title, extra, detail, children, label, onPress, disabled, right }: {
  x?: Experience; icon?: IconName; left?: React.ReactNode; title: string; extra?: React.ReactNode; detail?: string;
  children?: React.ReactNode; label?: string; onPress?: () => void; disabled?: boolean; right?: React.ReactNode;
}) {
  const t = useTheme();
  const a11y = useA11yPass();
  const s = x?.textScale ?? 1;
  const sub = x?.highContrast ? t.ink : t.sub;
  const sp = learnSpace(x);
  const body = (
    <>
      {left ?? (icon ? <View {...decorative(a11y)} style={{ width: 40, alignItems: 'center' }}><Icon name={icon} size={24} color={t.icon} /></View> : null)}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[typo('bodyStrong', title, 16 * s, 24 * s * sp.line), { color: disabled ? sub : t.ink }]}>{title}{extra}</Text>
        {detail ? <Text style={[typo('small', detail, 14 * s, 20 * s * sp.line), { color: sub }]}>{detail}</Text> : null}
        {children}
      </View>
      {right ?? (onPress && !disabled ? <Icon name="chevron-forward" size={18} color={sub} /> : null)}
    </>
  );
  const row = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12, minHeight: MIN_TOUCH + sp.rowExtra, paddingVertical: sp.rowPad, paddingHorizontal: x?.roomy ? 8 : 4, borderBottomWidth: x?.highContrast ? 2 : 1, borderBottomColor: x?.highContrast ? t.ink : t.line };
  if (!onPress) return <View style={row}>{body}</View>;
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} accessibilityLabel={label ?? (detail ? `${title}. ${detail}` : title)}
      style={({ pressed }) => [row, pressed && { backgroundColor: t.sand }]}>
      {body}
    </Pressable>
  );
}

// Where a step or level stands: a tick when it is done, its number when open, a lock before that.
export function StepMark({ n, done, open, size = 40 }: { n: number; done: boolean; open: boolean; size?: number }) {
  const t = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: done ? t.gold : open ? t.accent : t.line, backgroundColor: done ? t.sand : open ? t.accent : t.bg }}>
      {done ? <Icon name="checkmark" size={20} color={t.ink} /> : open ? <Text style={[type.bodyStrong, { color: t.onAccent }]}>{n}</Text> : <Icon name="lock-closed" size={18} color={t.sub} />}
    </View>
  );
}

// A heading inside a Learn page, sized for the learner.
export function LHeading({ x, children, style }: { x?: Experience; children: React.ReactNode; style?: object }) {
  const t = useTheme();
  const s = x?.textScale ?? 1;
  const sp = learnSpace(x);
  return <Text accessibilityRole="header" style={[typo('heading', children, 20 * s, 28 * s * sp.line), { color: t.ink, marginTop: sp.section, marginBottom: sp.headingGap }, style]}>{children}</Text>;
}

// One step of a course drawn as a path: its mark on a thread that runs to the step before and after.
export function PathStep({ x, n, title, done, open, current, first, last, label, onPress, children }: {
  x: Experience; n: number; title: string; done: boolean; open: boolean; current?: boolean; first?: boolean; last?: boolean;
  label: string; onPress: () => void; children?: React.ReactNode;
}) {
  const look = useLook(x);
  const { t } = look;
  const s = Math.min(x.textScale, 1.45);
  const sp = learnSpace(x);
  return (
    <Pressable
      disabled={!open}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: !open }}
      accessibilityLabel={label}
      style={({ pressed }) => ({ flexDirection: 'row', gap: 14, minHeight: MIN_TOUCH + sp.rowExtra + 4, paddingHorizontal: 8, borderRadius: radius.chip, backgroundColor: current || pressed ? t.sand : 'transparent' })}
    >
      <View style={{ alignItems: 'center', width: 40 }}>
        <View style={{ width: 1, height: 10, backgroundColor: first ? 'transparent' : look.line }} />
        <StepMark n={n} done={done} open={open} />
        <View style={{ width: 1, flex: 1, minHeight: 10, backgroundColor: last ? 'transparent' : look.line }} />
      </View>
      <View style={{ flex: 1, justifyContent: 'center', paddingVertical: sp.rowPad }}>
        <Text style={[typo('bodyStrong', title, 16 * s, 24 * s * sp.line), { color: open ? t.ink : look.sub }]}>{title}</Text>
        {children}
      </View>
      {open ? <View style={{ alignSelf: 'center' }}><Icon name="chevron-forward" size={18} color={look.sub} /></View> : null}
    </Pressable>
  );
}
