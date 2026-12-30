import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, raised, Screen, SwitchKnob, typo } from '@/ui';
import { Icon } from '@/art/Icon';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { AGE_GROUPS, AgeGroup, Experience, lessonsHere } from './logic';
import { useLook } from './hooks';
import { HomeButton } from '@/page/WayOn';
import { useChrome } from '@/chrome/useChrome';
import { FloorLink } from '@/voice/FloorLink';

// Shown instead of a Learn Gurmukhi / Punjabi screen while the feature is switched off (e.g. an old link). On the website
// the words and sentences can still be on their way when a page is opened by its own address (H1): a round made from
// none of them would stop the page, so it says Loading until they are here.
export function GamesGate({ children }: { children: React.ReactNode }) {
  const { on, content } = useContent();
  const ct = useChrome();
  if (on('games')) {
    if (lessonsHere(content.learn_words, content.learn_sentences)) return <><FloorLink />{children}</>;
    return <Screen><StateNote kind="loading" body={ct('Loading')} /></Screen>;
  }
  return (
    <Screen>
      <StateNote art={LearnPhatti} body={ct('Learn Gurmukhi / Punjabi is not switched on yet.')}><HomeButton /></StateNote>
    </Screen>
  );
}

// Asked on first open and changeable later. Stored on this phone only.
export function AgePicker({ value, onPick, x }: { value: AgeGroup | null; onPick: (a: AgeGroup) => void; x: Experience }) {
  const look = useLook(x);
  const { t } = look;
  const ct = useChrome();
  return (
    <View accessibilityRole="radiogroup" style={[raised(t), { overflow: 'hidden' }]}>
      <View style={{ marginBottom: -look.border }}>
      {AGE_GROUPS.map((g) => {
        const on = value === g.id;
        const big = g.id === 'seniors';
        const label = ct(g.label), range = ct(g.range), blurb = ct(g.blurb);
        return (
          <Pressable
            key={g.id}
            onPress={() => onPick(g.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }} aria-checked={on}
            accessibilityLabel={`${label}, ${range}. ${blurb}`}
            style={({ pressed }) => ({
              flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 8, paddingVertical: 8, paddingHorizontal: 8,
              borderBottomWidth: look.border, borderBottomColor: look.line, backgroundColor: on || pressed ? t.sand : 'transparent',
            })}
          >
            <Icon name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? t.ink : t.sub} />
            <View style={{ flex: 1 }}>
              <Text style={[typo('bodyStrong', label, big ? 18 : 16), { color: t.ink }]}>{label} <Text style={[typo('body', range), { color: look.sub }]}>{range}</Text></Text>
              <Text style={[typo('small', blurb, big ? 16 : 14, big ? 22 : 20), { color: look.sub }]}>{blurb}</Text>
            </View>
          </Pressable>
        );
      })}
      </View>
    </View>
  );
}

// An on/off row for the Learn Gurmukhi / Punjabi settings.
export function SwitchRow({ label, detail, value, onChange, x }: { label: string; detail?: string; value: boolean; onChange: (v: boolean) => void; x: Experience }) {
  const look = useLook(x);
  const { t } = look;
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }} aria-checked={value}
      accessibilityLabel={label}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8, opacity: pressed ? 0.85 : 1 })}
    >
      <View style={{ flex: 1 }}>
        <Text style={[typo('bodyStrong', label, 15 * x.textScale), { color: t.ink }]}>{label}</Text>
        {detail ? <Text style={[typo('small', detail, 14 * x.textScale, 20 * x.textScale), { color: look.sub }]}>{detail}</Text> : null}
      </View>
      <SwitchKnob value={value} />
    </Pressable>
  );
}
