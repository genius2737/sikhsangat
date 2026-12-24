// The reminder switch on the welcome tour: on -> the two times, why permission is needed, the phone's or browser's own
// question, then a plain result. It saves the same daily reminders that Settings > Reminders shows.
import React, { useState } from 'react';
import { AccessibilityInfo, Platform, Text, View } from 'react-native';
import { Button, SwitchRow, type, typo, useTheme } from '@/ui';
import { TimePicker } from '@/TimePicker';
import { useApp } from '@/store';
import { chromeText } from '@/chrome/strings';
import { formatTime, useReminders, type Reminders } from '@/notifications';
import { askPermission, currentPermission } from '@/calendar/remindStore';
import { reminderWords } from '@/calendar/remindStrings';
import { useOnboarding } from './store';
import { stageAfterAsk, stageOnSwitch, withTourReminders, type ReminderStage as Stage } from './logic';

const isWeb = Platform.OS === 'web';

export function ReminderStep() {
  const th = useTheme();
  const { t, saved } = useOnboarding();
  const s = useApp().state.settings;
  // The same seed as Settings, so an older Hukamnama reminder is not lost when the tour is repeated.
  const { reminders: r, update } = useReminders({ hukam: { enabled: s.hukamReminder, hour: s.reminderHour, minute: s.reminderMinute } });
  const [stage, setStage] = useState<Stage>('idle');
  if (!r) return null;
  const w = reminderWords(saved.lang);
  const enabled = r.amrit.enabled || r.nitnem.enabled;
  const open = enabled || stage !== 'idle';
  const times = `${formatTime(r.amrit.hour, r.amrit.minute)}, ${formatTime(r.nitnem.hour, r.nitnem.minute)}`;
  const both = (on: boolean): Reminders => withTourReminders(r, on);
  const message = stage === 'blocked' ? w.blocked : stage === 'notAllowed' ? w.notAllowed : stage === 'noBrowser' ? w.noBrowser
    : enabled ? w.setFor(times) : '';

  const show = (next: Stage, said: string) => {
    setStage(next);
    // Android and the web read the live region below; iOS has none.
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(said);
  };
  const turnOn = async () => {
    await update(both(true), { ask: false });
    show('set', w.setFor(times));
  };
  const say = (next: Stage | 'turnOn') =>
    next === 'turnOn' ? turnOn()
      : next === 'noBrowser' ? show('noBrowser', w.noBrowser)
      : next === 'blocked' ? show('blocked', w.blocked)
      : next === 'notAllowed' ? show('notAllowed', w.notAllowed)
      : setStage(next);
  const toggle = async (on: boolean) => {
    if (!on) { setStage('idle'); await update(both(false), { ask: false }); return; }
    setStage('ask');
    await say(stageOnSwitch(await currentPermission()));
  };
  // A tap of its own, so the reason above is read before the question appears.
  const allow = async () => {
    let p = await askPermission(false);
    // A browser that was told no will not ask again, so "switch it on again" would be wrong there.
    if (isWeb && p === 'denied' && (await currentPermission()) === 'blocked') p = 'blocked';
    await say(stageAfterAsk(p));
  };
  const setTime = (key: 'amrit' | 'nitnem') => (hour: number, minute: number) =>
    update({ ...r, [key]: { ...r[key], hour, minute } }, { debounce: true });

  return (
    <View style={{ gap: 12 }}>
      <SwitchRow label={t('reminders_amritvela')} value={enabled || stage === 'ask'} onChange={toggle} />
      {open ? (
        <>
          {(['amrit', 'nitnem'] as const).map((key) => {
            // The tour speaks the language chosen on its first step, whatever feat_chrome_i18n says.
            const label = key === 'amrit' ? chromeText(saved.lang, 'Amrit Vela reminder') : t('tour_nitnem_title');
            return (
              <View key={key}>
                <Text style={[typo('label', label), { color: th.ink }]}>{label}</Text>
                <TimePicker label={label} hour={r[key].hour} minute={r[key].minute} onChange={setTime(key)} />
              </View>
            );
          })}
          <Text style={[typo('small', w.why), { color: th.sub }]}>{w.why}</Text>
          {isWeb ? <Text style={[typo('small', w.webNote), { color: th.sub }]}>{w.webNote}</Text> : null}
          {stage === 'ask' ? <Button title={t('perm_continue')} onPress={allow} /> : null}
        </>
      ) : null}
      {/* Always in the page, so a screen reader hears the result when it appears. */}
      <View accessibilityLiveRegion="polite" aria-live="polite">
        {stage !== 'ask' && message ? <Text style={[typo('body', message), { color: th.ink, fontWeight: '600' }]}>{message}</Text> : null}
      </View>
    </View>
  );
}
