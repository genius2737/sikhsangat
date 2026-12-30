// Guided keyboard and play-along (feat_harm_guided): the controls. Nothing shows while the switch is off.
//   GuidedKeyOptions: both names on the keys, scroll or fit all keys   (play screen and free play)
//   SpeedControl: 0.25x to 1x                                          (play screen)
//   FingerNote: the finger number of the next key, alankar drills only (play screen)
import React from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pill, type, useTheme } from '@/ui';
import { Words } from './Words';
import { useFeel } from './hooks';
import { fitAll, heardBpm, SPEEDS, speedLabel } from './guided';
import { GUTTER } from './landscape';
import { useChromeLang } from '@/chrome/useChrome';
import { useGuided, useGuidedText } from './guidedStore';

function Heading({ children, scale }: { children: React.ReactNode; scale: number }) {
  const t = useTheme();
  return <Words accessibilityRole="header" v="bodyStrong" size={16 * scale} style={{ color: t.ink, marginTop: 14, marginBottom: 6 }}>{children}</Words>;
}
function Note({ children, scale }: { children: React.ReactNode; scale: number }) {
  const t = useTheme();
  return <Words v="small" size={13 * scale} line={19 * scale} style={{ color: t.sub, marginTop: 6 }}>{children}</Words>;
}

// The width the key row can use, as screens.tsx lays it out: upright has 8 points each side, sideways a gutter and the notch.
export function useKeyRowWidth(): number {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return width > height ? width - 2 * GUTTER - insets.left - insets.right : width - 16 - 2 * Math.max(insets.left, insets.right);
}

export function GuidedKeyOptions() {
  const g = useGuided(), tr = useGuidedText();
  const { x } = useFeel();
  const row = useKeyRowWidth();
  const s = Math.min(x.textScale, 1.35);
  if (!g.on) return null;
  const canFit = fitAll(row).possible;
  return (
    <View>
      <Heading scale={s}>{tr('Key names on the keyboard')}</Heading>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <Pill label={tr('One name')} active={!g.prefs.both} onPress={() => g.set({ both: false })} accessibilityLabel={tr('One name')} />
        <Pill label={tr('Sargam and Western')} active={g.prefs.both} onPress={() => g.set({ both: true })} accessibilityLabel={tr('Sargam and Western')} />
      </View>
      <Note scale={s}>{tr('Show the Western note under each sargam name. It follows the Sa you chose.')}</Note>

      <Heading scale={s}>{tr('The keys')}</Heading>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <Pill label={tr('Scroll along')} active={!g.prefs.fit || !canFit} onPress={() => g.set({ fit: false })} accessibilityLabel={tr('Scroll along')} />
        {canFit ? <Pill label={tr('Fit all keys')} active={g.prefs.fit} onPress={() => g.set({ fit: true })} accessibilityLabel={tr('Fit all keys')} /> : null}
      </View>
      <Note scale={s}>{canFit ? tr(g.prefs.fit ? 'Every key on the screen at once, a little smaller.' : 'Big keys, and you move along the keyboard with the strip.') : tr('All the keys only fit on a wider screen. Turn the phone sideways, or use a tablet.')}</Note>
    </View>
  );
}

export function SpeedControl({ speed, bpm, onChange }: { speed: number; bpm: number; onChange: (v: number) => void }) {
  const t = useTheme(), g = useGuided(), tr = useGuidedText(), lang = useChromeLang();
  const { x } = useFeel();
  const s = Math.min(x.textScale, 1.35);
  if (!g.on) return null;
  return (
    <View style={{ marginBottom: 10 }}>
      <Words accessibilityRole="header" v="label" size={14 * s} style={{ color: t.ink }}>{tr('Speed')}</Words>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
        {SPEEDS.map((v) => <Pill key={v} label={speedLabel(v)} active={speed === v} onPress={() => onChange(v)} accessibilityLabel={tr('Speed {v}', { v: speedLabel(v) })} />)}
      </View>
      <Note scale={s}>{`${tr('Slow down a hard part. 0.25x is four times slower than the tune.')} ${tr('{bpm} beats a minute at this speed', { bpm: heardBpm(bpm, speed) })}${lang === 'en' ? '.' : '।'}`}</Note>
    </View>
  );
}

// "Next: Re, finger 2" for the alankar drills. Only when the drill has numbers and the learner has them switched on.
export function FingerNote({ name, finger }: { name: string; finger: number | null }) {
  const t = useTheme(), tr = useGuidedText();
  const { x } = useFeel();
  if (finger == null) return null;
  const s = Math.min(x.textScale, 1.35);
  return (
    <View accessibilityLiveRegion="polite" style={{ marginTop: 10 }}>
      <Words v="bodyStrong" size={16 * s} style={{ color: t.ink }}>{tr('Next: {name}, finger {n}', { name, n: finger })}</Words>
      <Note scale={s}>{tr('Right hand, thumb 1 to little finger 5. A suggestion only: a harmonium teacher may fit your hand differently.')}</Note>
    </View>
  );
}

export function FingerToggle() {
  const g = useGuided(), tr = useGuidedText();
  const { x } = useFeel();
  if (!g.on) return null;
  return (
    <View>
      <Heading scale={Math.min(x.textScale, 1.35)}>{tr('Finger numbers on the drills')}</Heading>
      <Pill label={tr('Show finger numbers (right hand, thumb is 1)')} active={g.prefs.fingers} onPress={() => g.set({ fingers: !g.prefs.fingers })} accessibilityLabel={tr('Show finger numbers (right hand, thumb is 1)')} />
    </View>
  );
}
