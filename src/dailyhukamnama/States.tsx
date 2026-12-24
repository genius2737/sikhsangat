// The two quiet Hukamnama states in the Duet layout (feat_design_polish, job 122): loading as a page-shaped skeleton with
// one kind line, and "not here yet" with our own sunrise drawing and two ways on. Wording comes from logic.ts TEXT.
import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Button, radius, type, typo, useTheme } from '@/ui';
import { tr, type Lang } from './logic';
import { permissionHelp } from '@/notifications';
import { chromeText } from '@/chrome/strings';

export function HukamLoading({ lang }: { lang: Lang }) {
  const t = useTheme();
  const bar = (w: string, h = 14) => <View style={{ height: h, width: w as never, borderRadius: radius.field, backgroundColor: t.track }} />;
  return (
    <View accessible accessibilityLabel={tr('bringing', lang)} accessibilityLiveRegion="polite" style={{ gap: 14, paddingVertical: 12 }}>
      <View style={{ height: 120, borderRadius: radius.card, backgroundColor: t.track }} />
      <View style={{ backgroundColor: t.card, borderRadius: radius.card, padding: 16, gap: 10 }}>{bar('60%', 18)}{bar('40%')}</View>
      {bar('100%')}{bar('92%')}{bar('70%')}{bar('96%')}
      <Text style={[typo('body', tr('bringing', lang)), { color: t.sub, textAlign: 'center', marginTop: 8 }]}>{tr('bringing', lang)}</Text>
    </View>
  );
}

// A low sun over a line: our own drawing, plain shapes only.
function Sunrise({ size = 160 }: { size?: number }) {
  const t = useTheme();
  return (
    <Svg width={size} height={size * 0.6} viewBox="0 0 160 96" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Circle cx={80} cy={72} r={34} fill={t.accent} />
      <Path d="M0 72h160v24H0z" fill={t.bg} />
      <Line x1={10} y1={72} x2={150} y2={72} stroke={t.ink} strokeWidth={3} strokeLinecap="round" />
      {[[80, 20, 80, 8], [42, 34, 34, 24], [118, 34, 126, 24], [22, 56, 10, 52], [138, 56, 150, 52]].map(([a, b, c, d]) => (
        <Line key={`${a}${b}`} x1={a} y1={b} x2={c} y2={d} stroke={t.accent} strokeWidth={4} strokeLinecap="round" />
      ))}
    </Svg>
  );
}

// time: the daily reminder's HH:MM (reminderTime in logic.ts). The button turns on that daily reminder; nothing here
// watches for the Hukamnama arriving, so the words name the time instead of promising "when it arrives".
export function HukamNotYet({ lang, time, onYesterday, onRemind, reminded }: { lang: Lang; time: string; onYesterday: () => void; onRemind: () => void; reminded: boolean | null }) {
  const t = useTheme();
  return (
    <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', gap: 14, paddingVertical: 24 }}>
      <Sunrise />
      <Text accessibilityRole="header" style={[typo('title', tr('title', lang)), { color: t.ink, textAlign: 'center' }]}>{tr('title', lang)}</Text>
      <Text style={[typo('body', tr('notYet', lang)), { color: t.sub, textAlign: 'center', maxWidth: 360 }]}>{tr('notYet', lang)}</Text>
      <Button title={tr('yesterday', lang)} tone="accent" onPress={onYesterday} />
      {reminded ? <Text style={[typo('label', tr('remindOn', lang, { time })), { color: t.ink }]} accessibilityLiveRegion="polite">{tr('remindOn', lang, { time })}</Text> : <Button title={tr('remind', lang, { time })} tone="ghost" onPress={onRemind} />}
      {reminded === false ? <Text style={[typo('body', chromeText(lang, permissionHelp())), { color: t.sub, textAlign: 'center', maxWidth: 360 }]} accessibilityLiveRegion="polite">{chromeText(lang, permissionHelp())}</Text> : null}
    </View>
  );
}
