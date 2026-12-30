// First-launch tour (feat_onboarding, off by default): language, text size, reminders, a short tour and a word on respect.
// Skip is on every step and ends the tour; Back goes one step back. Shown once, and again from Settings.
import React, { useContext, useEffect, useState } from 'react';
import { BackHandler, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button, column, GURMUKHI_LINE, ListGroup, MIN_TOUCH, Pill, radius, Row, Screen, SwitchRow, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LearnPhatti, OnboardListen, OnboardRead, OnboardSangat, OnboardWelcome, SangatKirtan, SimranSky } from '@/art';
import { useApp } from '@/store';
import { useContent } from '@/content';
import { chromeText } from '@/words/words';
import { APP_STEPS } from '@/display/logic';
import { ReminderStep } from '@/onboarding/ReminderStep';
import { MAX_FONT, MIN_FONT, FONT_STEP, clampFont } from '@/settings';
import { EasySwitch } from '@/easy/EasySwitch';
import { useOnboarding } from '@/onboarding/store';
import { useAccount } from '@/accounts/sync';
import { goHome } from '@/page/WayOn';
import { ScrollTop } from '@/scrollTop';
import { LangNote } from '@/onboarding/LangNote';
import { LANGS, LANG_NAMES, STEPS, nextStep, prevStep, stepFont, stepIndex, type Step } from '@/onboarding/logic';
import { joinClosingMarks } from '@/reader/closing';
import { markNoteSeen } from '@/sggsState';

// A line of Gurbani as BaniDB gives it, shown only so the size can be judged.
const SAMPLE = 'ਸੋਚੈ ਸੋਚਿ ਨ ਹੋਵਈ ਜੇ ਸੋਚੀ ਲਖ ਵਾਰ ॥';
const PICTURE: Record<Step, React.ComponentType<{ style?: object }>> = {
  language: OnboardWelcome, size: OnboardRead, reminders: OnboardWelcome, nitnem: OnboardRead, listen: OnboardListen,
  simran: SimranSky, pothi: SangatKirtan, learn: LearnPhatti, respect: OnboardSangat,
};

function Language() {
  const th = useTheme();
  const { saved, setLang } = useOnboarding();
  // The meaning under Gurbani follows the app language until the person picks meanings in a reader or Settings
  // (useMeaningChoice in src/library/kirtanPrefs.ts), so nothing else is set here.
  const pick = (l: (typeof LANGS)[number]) => setLang(l);
  return (
    <View style={{ gap: 10 }} accessibilityRole="radiogroup">
      {LANGS.map((l) => (
        <Pressable key={l} onPress={() => pick(l)} accessibilityRole="radio" accessibilityState={{ checked: saved.lang === l }} aria-checked={saved.lang === l} accessibilityLabel={LANG_NAMES[l]}
          style={{ minHeight: MIN_TOUCH + 8, borderRadius: radius.chip, borderWidth: 1, borderColor: saved.lang === l ? th.primary : th.line, backgroundColor: saved.lang === l ? th.sand : th.card, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={[typo('heading', LANG_NAMES[l]), { color: th.ink }]}>{LANG_NAMES[l]}</Text>
          {saved.lang === l ? <Icon name="checkmark" size={22} color={th.icon} /> : null}
        </Pressable>
      ))}
      <LangNote />
    </View>
  );
}

function Size() {
  const th = useTheme();
  const { t, saved } = useOnboarding();
  const { state, setSetting } = useApp();
  const display = useContent().on('display_settings');
  const word = (en: string) => chromeText(saved.lang, en); // the tour speaks the language chosen on its first step
  const at = (APP_STEPS as readonly number[]).indexOf(state.settings.appText);
  const f = clampFont(state.settings.fontSize);
  return (
    <View style={{ gap: 14 }}>
      <View style={{ borderRadius: radius.card, backgroundColor: th.reader, borderWidth: 1, borderColor: th.line, padding: 16 }}>
        <Text accessibilityLanguage="pa" style={{ fontFamily: type.gurmukhi.fontFamily, fontSize: f, lineHeight: GURMUKHI_LINE(f), color: th.ink }}>{joinClosingMarks(SAMPLE)}</Text>
      </View>
      <Row style={{ alignItems: 'center' }}>
        {display ? <Text style={[typo('label', word('Gurbani')), { color: th.ink, width: '100%' }]}>{word('Gurbani')}</Text> : null}
        <Button title={t('size_smaller')} tone="ghost" icon="remove" disabled={f <= MIN_FONT} onPress={() => setSetting('fontSize', stepFont(f, -1, MIN_FONT, MAX_FONT, FONT_STEP))} />
        <Button title={t('size_larger')} tone="ghost" icon="add" disabled={f >= MAX_FONT} onPress={() => setSetting('fontSize', stepFont(f, 1, MIN_FONT, MAX_FONT, FONT_STEP))} />
      </Row>
      {/* The words of the app have a size of their own (Settings, Text size and appearance); this page grows with them at once. */}
      {display ? (
        <Row style={{ alignItems: 'center' }}>
          <Text style={[typo('label', word('Words of the app')), { color: th.ink, width: '100%' }]}>{word('Words of the app')}</Text>
          <Button title={t('size_smaller')} accessibilityLabel={`${word('Words of the app')}: ${t('size_smaller')}`} tone="ghost" icon="remove" disabled={at <= 0} onPress={() => setSetting('appText', APP_STEPS[at - 1])} />
          <Button title={t('size_larger')} accessibilityLabel={`${word('Words of the app')}: ${t('size_larger')}`} tone="ghost" icon="add" disabled={at >= APP_STEPS.length - 1} onPress={() => setSetting('appText', APP_STEPS[at + 1])} />
        </Row>
      ) : null}
      {/* Easy mode is offered here, off until switched on (C1). */}
      <ListGroup><EasySwitch /></ListGroup>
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

// Each step is read from its top, also when Next stood below the fold of the one before.
function TopOnStep({ step }: { step: Step }) {
  const toTop = useContext(ScrollTop);
  useEffect(() => { toTop?.(); }, [step, toTop]);
  return null;
}

export default function Onboarding() {
  const th = useTheme();
  const { t, flagOn, ready, again, finish } = useOnboarding();
  const [step, setStep] = useState<Step>('language');
  const before = prevStep(step), after = nextStep(step);
  const { height } = useWindowDimensions(), insets = useSafeAreaInsets();
  const big = useApp().state.settings.appText >= 1.5;
  const { signedIn } = useAccount();
  // Welcome offers ways to sign in: a person who is signed in and took the tour again goes straight to Home.
  const end = () => { finish(!signedIn); if (signedIn) goHome(); };
  const back = () => { if (before) setStep(before); };
  // The phone's Back button and the keyboard's Escape move one step back. On the first step they leave: a tour asked for again
  // ends at Home, and a first opening is left to the phone, which closes the app as Back does on any first page.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (before) setStep(before); else if (again) { finish(false); goHome(); } else return false; return true; });
    return () => sub.remove();
  }, [before, again, finish]);
  useEffect(() => { if (ready && !flagOn) router.replace('/'); }, [ready, flagOn]);
  if (!flagOn) return null;
  const Picture = PICTURE[step];
  const isTour = ['nitnem', 'listen', 'simran', 'pothi', 'learn'].includes(step);
  const title = t(isTour ? `tour_${step}_title` : `${step}_title`);
  const body = isTour ? t(`tour_${step}_body`) : step === 'respect' ? '' : t(`${step}_body`);
  const edge = { minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, justifyContent: 'center' as const };
  return (
    <Screen top>
      <TopOnStep step={step} />
      {/* As tall as the screen (12 above and 48 below, the page's own margins), so Next stays under the thumb in one place. */}
      <View style={[column, { gap: 16, width: '100%', minHeight: height - insets.top - insets.bottom - 12 - 48 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* No earlier step: a spacer of the same size keeps the row in place, and screen readers never find a button that does nothing. */}
          {before ? (
            <Pressable onPress={back} accessibilityRole="button" accessibilityLabel={t('back')} style={edge}>
              <Text style={[typo('label', t('back')), { color: th.ink }]}>{t('back')}</Text>
            </Pressable>
          ) : (
            <View style={[edge, { opacity: 0 }]} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden pointerEvents="none">
              <Text style={[typo('label', t('back')), { color: th.ink }]}>{t('back')}</Text>
            </View>
          )}
          <Text accessibilityLiveRegion="polite" style={[typo('small', t('step', { n: stepIndex(step) + 1, total: STEPS.length })), { color: th.sub }]}>{t('step', { n: stepIndex(step) + 1, total: STEPS.length })}</Text>
          <Pressable onPress={() => { if (step === 'respect') markNoteSeen(); end(); }} accessibilityRole="button" accessibilityLabel={t('skip')} style={[edge, { alignItems: 'flex-end' }]}>
            <Text style={[typo('label', t('skip')), { color: th.ink }]}>{t('skip')}</Text>
          </Pressable>
        </View>
        {/* The size step shows a line of Gurbani of its own and needs the room for its buttons, as large words do on every step. */}
        {step === 'size' || big ? null : <Picture style={{ alignSelf: 'center', maxWidth: 320 }} />}
        <Text accessibilityRole="header" style={[typo('title', title), { color: th.ink }]}>{title}</Text>
        {body ? <Text style={[typo('reading', body), { color: th.sub }]}>{body}</Text> : null}
        {step === 'language' ? <Language /> : step === 'size' ? <Size /> : step === 'reminders' ? <ReminderStep /> : step === 'respect' ? <Respect /> : null}
        {/* The word on respect is asked once: read here (Next, Done or Skip on this step), the Guru Granth Sahib screen does not ask again. */}
        <Button title={t(after ? 'next' : 'done')} style={{ marginTop: 'auto' }} onPress={() => { if (step === 'respect') markNoteSeen(); if (after) setStep(after); else end(); }} />
      </View>
    </Screen>
  );
}
