// Normal sound or Silent (feat_silent_sound; owner, 31 Dec 2026), for the recording that is in the shared player: in the full
// player, in the bars of the readers, and under the recording on the pages that have no full player. Nothing is drawn when
// there is no choice (live radio, a phone that cannot, a recording over 20 minutes on the website). Rules: src/silent/choice.ts.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, MIN_TOUCH, radius, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { SoundBars } from '@/silent/Bars';
import { AboutSilent, useSilentWarning } from '@/silent/Warning';
import { FAIL_TEXT, SILENT_TEXT as T, canTryAgain } from '@/silent/choice';
import { trackEnv } from '@/silent/trackEnv';
import { useListen } from './PlayerProvider';

// again: with its own Try again and Play the next recording (the pages that do not show them for a recording that failed).
export default function SilentChoice({ navy, again = true, style }: { navy?: boolean; again?: boolean; style?: object }) {
  const t = useTheme();
  const ct = useChrome();
  const { silent, phase, retry, item } = useListen();
  const warn = useSilentWarning(item?.kind === 'sehaj' ? 'paath' : 'recording');
  if (!item || !silent.offered) return warn.sheet;
  const { step } = silent, ink = navy ? t.onNavy : t.ink, sub = navy ? t.onNavySub : t.sub;
  const line = (s: string, strong = false) => <Text accessibilityLiveRegion={strong ? 'polite' : undefined} style={[typo(strong ? 'label' : 'small', s), { color: strong ? ink : sub, textAlign: 'center' }]}>{s}</Text>;
  const choice = (on: boolean) => {
    const sel = !!step === on, words = ct(on ? T.silent : T.normal);
    const fill = navy ? t.accent : t.primary, fg = sel ? (navy ? t.onAccent : t.onPrimary) : ink;
    return (
      <Pressable onPress={() => { if (!sel) { if (on) warn.before(() => silent.set(true)); else silent.set(false); } }} accessibilityRole="radio" accessibilityState={{ checked: sel }} aria-checked={sel} accessibilityLabel={words}
        style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH, paddingHorizontal: 10, paddingVertical: 4, alignItems: 'center', justifyContent: 'center', borderRadius: radius.control, borderWidth: 1, borderColor: sel ? fill : navy ? t.onNavySub : t.line, backgroundColor: sel ? fill : 'transparent', opacity: pressed ? 0.85 : 1 })}>
        <Text style={[typo('label', words), { color: fg, textAlign: 'center' }]}>{words}</Text>
      </Pressable>
    );
  };
  return (
    <View testID="silent-choice" style={[{ width: '100%', maxWidth: 440, alignSelf: 'center', gap: 8 }, style]}>
      {/* After a failure the two ways on stand below in words, so the choice is not there twice. */}
      {step === 'failed' ? null : <View accessibilityRole="radiogroup" accessibilityLabel={ct(T.group)} style={{ flexDirection: 'row', gap: 8 }}>{choice(false)}{choice(true)}</View>}
      {step === 'making' ? <>{line(ct(T.making), true)}{line(ct(phase === 'paused' ? T.makingHeld : T.makingNote))}</> : null}
      {step === 'on' && phase !== 'error' ? (
        <>
          <SoundBars levels={silent.levels} at={silent.at} label={ct(T.bars)} colour={navy ? t.accent : undefined} />
          {line(ct(phase === 'paused' ? T.held : T.playing), true)}
          {line(ct(T.volume))}
        </>
      ) : null}
      {step === 'failed' ? (
        <>
          {line(ct(FAIL_TEXT[silent.why ?? 'read'], { n: trackEnv.most / 60 }), true)}
          {again && canTryAgain(silent.why) ? <Button title={ct('Try again')} icon="refresh" tone={navy ? 'accent' : 'ghost'} onPress={retry} /> : null}
          <Button title={ct(T.playNormal)} icon="play" tone={navy ? 'accent' : 'primary'} onPress={() => silent.set(false)} />
        </>
      ) : null}
      {step ? <View style={{ alignItems: 'center' }}><AboutSilent navy={navy} onPress={warn.read} /></View> : null}
      {warn.sheet}
    </View>
  );
}
