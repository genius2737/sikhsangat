import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fonts, MIN_TOUCH, radius, type } from '@/ui';
import type { Experience, Prompt } from './logic';
import { useLook } from './hooks';
import { pressedState } from '@/a11y';

export type BubbleState = 'idle' | 'chosen' | 'right' | 'tried' | 'faded' | 'hint';

// A Gurmukhi (or English) bubble. Floats gently unless motion is off; a right answer grows a little, a miss
// only changes the outline, so nothing ever flashes.
// onPressDone: called when a pale bubble (tried, or hidden by a hint) is tapped, so the game can say why (audit M8).
export function Bubble({ text, gurmukhi, x, state = 'idle', onPress, onPressDone, label, size = 'md', delay = 0 }: {
  text: string; gurmukhi: boolean; x: Experience; state?: BubbleState; onPress?: () => void; onPressDone?: () => void; label?: string; size?: 'sm' | 'md' | 'lg'; delay?: number;
}) {
  const look = useLook(x);
  const { t } = look;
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
  const status = state === 'right' ? ', correct' : state === 'tried' ? ', tried already' : state === 'chosen' ? ', selected' : state === 'faded' ? ', hidden by a hint' : '';
  return (
    <Animated.View style={{ transform: [{ translateY: dy }, { scale: pop }], opacity: state === 'faded' ? 0.3 : 1 }}>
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
          borderRadius: radius.pill,
          backgroundColor: bg,
          borderWidth: state === 'tried' ? 2 : x.highContrast ? 3 : 2,
          borderStyle: state === 'tried' ? 'dashed' : 'solid',
          borderColor,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <Text style={{ color: fg, fontSize, lineHeight: Math.round(fontSize * (gurmukhi ? 1.6 : 1.3)), fontFamily: gurmukhi ? fonts.gurmukhiBold : fonts.bold, textAlign: 'center' }}>{text}</Text>
        {state === 'right' || state === 'tried' ? (
          <Ionicons name={state === 'right' ? 'checkmark-circle' : 'refresh-circle'} size={18 * x.textScale} color={state === 'right' ? t.ink : t.icon} style={{ position: 'absolute', top: -4, right: -4 }} />
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

// Round "Hear it" button. Hidden when the phone has no Punjabi voice.
export function HearIt({ text, speech, x, label = 'Hear it' }: { text?: string; speech: { available: boolean; speak: (s: string) => void }; x: Experience; label?: string }) {
  const { t } = useLook(x);
  if (!speech.available || !text) return null;
  return (
    <Pressable
      onPress={() => speech.speak(text)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: MIN_TOUCH + 4, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: t.navy, opacity: pressed ? 0.85 : 1 })}
    >
      <Ionicons name="volume-high" size={20 * x.textScale} color={t.accent} />
      <Text style={[type.bodyStrong, { color: t.onNavy, fontSize: 15 * x.textScale }]}>{label}</Text>
    </Pressable>
  );
}

// The question: a big picture, the Gurmukhi, the instruction and the meaning.
export function PromptCard({ prompt, x, speech, children }: { prompt: Prompt; x: Experience; speech: { available: boolean; speak: (s: string) => void }; children?: React.ReactNode }) {
  const look = useLook(x);
  const { t } = look;
  return (
    <View style={{ backgroundColor: t.card, borderColor: look.line, borderWidth: look.border, borderRadius: radius.card, padding: 16, alignItems: 'center', gap: 6, marginBottom: 14 }}>
      {prompt.emoji ? <Text style={{ fontSize: 56 * x.textScale, lineHeight: 72 * x.textScale }} accessibilityLabel={prompt.english ? `Picture: ${prompt.english}` : undefined}>{prompt.emoji}</Text> : null}
      {prompt.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhiBold, color: t.ink, fontSize: 52 * x.textScale, lineHeight: 84 * x.textScale }}>{prompt.gurmukhi}</Text> : null}
      <Text accessibilityRole="header" style={[type.heading, { color: t.ink, textAlign: 'center', fontSize: 18 * x.textScale, lineHeight: 26 * x.textScale }]}>{prompt.text}</Text>
      {prompt.english ? <Text style={[type.body, { color: look.sub, textAlign: 'center', fontSize: 15 * x.textScale, lineHeight: 22 * x.textScale }]}>{prompt.english}</Text> : null}
      <HearIt text={prompt.say} speech={speech} x={x} />
      {children}
    </View>
  );
}

// Plain text sized for the learner.
export function LText({ x, children, muted, bold, center, style }: { x: Experience; children: React.ReactNode; muted?: boolean; bold?: boolean; center?: boolean; style?: object }) {
  const look = useLook(x);
  return (
    <Text style={[bold ? type.bodyStrong : type.body, { color: muted ? look.sub : look.ink, fontSize: 15 * x.textScale, lineHeight: 22 * x.textScale, textAlign: center ? 'center' : 'left' }, style]}>
      {children}
    </Text>
  );
}

// Small action button used inside games (Hint, Clear, Next), at least 44pt high.
export function GameButton({ title, icon, onPress, x, tone = 'ghost', disabled }: { title: string; icon?: keyof typeof Ionicons.glyphMap; onPress: () => void; x: Experience; tone?: 'ghost' | 'primary' | 'accent'; disabled?: boolean }) {
  const look = useLook(x);
  const { t } = look;
  const c = tone === 'primary' ? { bg: t.primary, fg: t.onPrimary, b: t.primary } : tone === 'accent' ? { bg: t.accent, fg: t.onAccent, b: t.accent } : { bg: 'transparent', fg: t.ink, b: look.line };
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => ({ minHeight: Math.max(48, 48 * x.textScale * 0.9), paddingHorizontal: 18, borderRadius: radius.pill, borderWidth: look.border, borderColor: c.b, backgroundColor: c.bg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 })}
    >
      {icon ? <Ionicons name={icon} size={18 * x.textScale} color={c.fg} /> : null}
      <Text style={[type.bodyStrong, { color: c.fg, fontSize: 15 * x.textScale }]}>{title}</Text>
    </Pressable>
  );
}
