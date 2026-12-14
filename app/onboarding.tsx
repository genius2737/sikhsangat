// First-launch tour (feat_onboarding, off by default): language, text size, reminders, a short tour and a word on respect.
// Skip is on every step and ends the tour; Back goes one step back. Shown once, and again from Settings.
import React, { useEffect, useState } from 'react';
import { BackHandler, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, column, GURMUKHI_LINE, MIN_TOUCH, Pill, radius, Row, Screen, SwitchRow, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LearnPhatti, OnboardListen, OnboardRead, OnboardSangat, OnboardWelcome, SangatKirtan, SimranSky } from '@/art';
import { useApp } from '@/store';
import { DEFAULT_REMINDERS, useReminders } from '@/notifications';
import { MAX_FONT, MIN_FONT, FONT_STEP, clampFont } from '@/settings';
import { useOnboarding } from '@/onboarding/store';
import { LANGS, LANG_NAMES, STEPS, meaningSettings, nextStep, prevStep, stepFont, stepIndex, type Step } from '@/onboarding/logic';
import { joinClosingMarks } from '@/reader/closing';

// A line of Gurbani as BaniDB gives it, shown only so the size can be judged.
const SAMPLE = 'ਸੋਚੈ ਸੋਚਿ ਨ ਹੋਵਈ ਜੇ ਸੋਚੀ ਲਖ ਵਾਰ ॥';
const TIMES = [3, 4, 5, 6];
const PICTURE: Record<Step, React.ComponentType<{ style?: object }>> = {
  language: OnboardWelcome, size: OnboardRead, reminders: OnboardWelcome, nitnem: OnboardRead, listen: OnboardListen,
  simran: SimranSky, pothi: SangatKirtan, learn: LearnPhatti, respect: OnboardSangat,
};

function Language() {
  const th = useTheme();
  const { saved, setLang } = useOnboarding();
  const { setSetting } = useApp();
  const pick = (l: (typeof LANGS)[number]) => {
    setLang(l);
    const m = meaningSettings(l);
    setSetting('punjabi', m.punjabi); setSetting('hindi', m.hindi); setSetting('english', m.english);
  };
  return (
    <View style={{ gap: 10 }} accessibilityRole="radiogroup">
      {LANGS.map((l) => (
        <Pressable key={l} onPress={() => pick(l)} accessibilityRole="radio" accessibilityState={{ checked: saved.lang === l }} aria-checked={saved.lang === l} accessibilityLabel={LANG_NAMES[l]}
          style={{ minHeight: MIN_TOUCH + 8, borderRadius: radius.chip, borderWidth: 1, borderColor: saved.lang === l ? th.primary : th.line, backgroundColor: saved.lang === l ? th.sand : th.card, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={[typo('heading', LANG_NAMES[l]), { color: th.ink }]}>{LANG_NAMES[l]}</Text>
          {saved.lang === l ? <Icon name="checkmark" size={22} color={th.icon} /> : null}
        </Pressable>
      ))}
    </View>
  );
}

function Size() {
  const th = useTheme();
  const { t } = useOnboarding();
  const { state, setSetting } = useApp();
  const f = clampFont(state.settings.fontSize);
  return (
    <View style={{ gap: 14 }}>
      <View style={{ borderRadius: radius.card, backgroundColor: th.reader, borderWidth: 1, borderColor: th.line, padding: 16 }}>
        <Text accessibilityLanguage="pa" style={{ fontFamily: type.gurmukhi.fontFamily, fontSize: f, lineHeight: GURMUKHI_LINE(f), color: th.ink }}>{joinClosingMarks(SAMPLE)}</Text>
      </View>
      <Row>
        <Button title={t('size_smaller')} tone="ghost" icon="remove" disabled={f <= MIN_FONT} onPress={() => setSetting('fontSize', stepFont(f, -1, MIN_FONT, MAX_FONT, FONT_STEP))} />
        <Button title={t('size_larger')} tone="ghost" icon="add" disabled={f >= MAX_FONT} onPress={() => setSetting('fontSize', stepFont(f, 1, MIN_FONT, MAX_FONT, FONT_STEP))} />
      </Row>
    </View>
  );
}

function Reminders() {
  const { t } = useOnboarding();
  const { reminders, update } = useReminders();
  if (!reminders) return null;
  const a = reminders.amrit;
  const set = (patch: Partial<typeof a>, ask: boolean) => update({ ...reminders, amrit: { ...a, ...patch } }, { ask });
  return (
    <View style={{ gap: 12 }}>
      <SwitchRow label={t('reminders_amritvela')} value={a.enabled} onChange={(v) => set({ enabled: v, hour: a.enabled ? a.hour : a.hour || DEFAULT_REMINDERS.amrit.hour }, v)} />
      {a.enabled ? (
        <Row>{TIMES.map((h) => <Pill key={h} label={`${h}:00`} active={a.hour === h && a.minute === 0} onPress={() => set({ hour: h, minute: 0 }, false)} />)}</Row>
      ) : null}
    </View>
  );
}

function Respect() {
  const th = useTheme();
  const { t } = useOnboarding();
  return (
    <View style={{ gap: 12 }}>
      {[1, 2, 3, 4].map((n) => (
        <View key={n} style={{ flexDirection: 'row', gap: 10 }}>
          <Icon name="checkmark" size={20} color={th.icon} />
          <Text style={[typo('body', t(`respect_${n}`)), { color: th.ink, flex: 1 }]}>{t(`respect_${n}`)}</Text>
        </View>
      ))}
    </View>
  );
}

export default function Onboarding() {
  const th = useTheme();
  const { t, flagOn, ready, finish } = useOnboarding();
  const [step, setStep] = useState<Step>('language');
  const before = prevStep(step), after = nextStep(step);
  const back = () => { if (before) setStep(before); };
  // The phone's Back button and the keyboard's Escape move one step back; on the first step they do nothing.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (before) { setStep(before); } return true; });
    return () => sub.remove();
  }, [before]);
  useEffect(() => { if (ready && !flagOn) router.replace('/'); }, [ready, flagOn]);
  if (!flagOn) return null;
  const Picture = PICTURE[step];
  const isTour = ['nitnem', 'listen', 'simran', 'pothi', 'learn'].includes(step);
  const title = t(isTour ? `tour_${step}_title` : `${step}_title`);
  const body = isTour ? t(`tour_${step}_body`) : step === 'respect' ? '' : t(`${step}_body`);
  const edge = { minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, justifyContent: 'center' as const };
  return (
    <Screen top>
      <View style={[column, { gap: 16 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={back} disabled={!before} accessibilityRole="button" accessibilityLabel={t('back')} accessibilityState={{ disabled: !before }} style={[edge, { opacity: before ? 1 : 0 }]}>
            <Text style={[type.label, { color: th.ink }]}>{t('back')}</Text>
          </Pressable>
          <Text accessibilityLiveRegion="polite" style={[type.small, { color: th.sub }]}>{t('step', { n: stepIndex(step) + 1, total: STEPS.length })}</Text>
          <Pressable onPress={() => finish(true)} accessibilityRole="button" accessibilityLabel={t('skip')} style={[edge, { alignItems: 'flex-end' }]}>
            <Text style={[type.label, { color: th.ink }]}>{t('skip')}</Text>
          </Pressable>
        </View>
        <Picture style={{ alignSelf: 'center', maxWidth: 320 }} />
        <Text accessibilityRole="header" style={[typo('title', title), { color: th.ink }]}>{title}</Text>
        {body ? <Text style={[typo('reading', body), { color: th.sub }]}>{body}</Text> : null}
        {step === 'language' ? <Language /> : step === 'size' ? <Size /> : step === 'reminders' ? <Reminders /> : step === 'respect' ? <Respect /> : null}
        <Button title={t(after ? 'next' : 'done')} onPress={() => (after ? setStep(after) : finish(true))} />
      </View>
    </Screen>
  );
}
