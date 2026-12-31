// Subliminal Affirmation: sound and look. Every choice is saved on the phone at once.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, MIN_TOUCH, Screen, type, typo, useTheme, radius } from '@/ui';
import { useDark } from '@/store';
import { useContent } from '@/content';
import { useChrome, useHeaderTitle } from '@/chrome/useChrome';
import { formatTime, setFeatureDaily, type Permission } from '@/notifications';
import {
  MODES, SCHEME_IDS, SLEEP_OPTIONS, SPEEDS, TEXT_MAX, TEXT_MIN, TEXT_STEP, VOICES, colours, effectiveMode, linesFor, recordingId, voiceIn,
  type Mode, type Reminder, type Speed, type Voice,
} from '@/affirmations/logic';
import { setPrefs, useAffirmations } from '@/affirmations/storage';
import { AffOff, BgPicker, Choice, Help, Label, Toggle, Volume, useBgAvailable } from '@/affirmations/components';
import { S as EN } from '@/affirmations/strings';
import { CAN_SILENT_LINE } from '@/silent/make';
import { AboutSilent, useSilentWarning } from '@/silent/Warning';
import { useAffText } from '@/affirmations/useText';
import { useLineLang } from '@/affirmations/useLineLang';
import { VoiceNote } from '@/affirmations/VoiceNote';
import { WORDS } from '@/affirmations/words';
import { pressedState } from '@/a11y';
import { AffSection } from '@/affirmations/layout';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

const REMINDER_ID = 'affirmations-reminder';

export default function AffirmationSettings() {
  const t = useTheme();
  const { MODE_TEXT, S, SCHEME_TEXT, VOICE_TEXT } = useAffText();
  const tr = useHeaderTitle();
  const appDark = useDark();
  const { on } = useContent();
  const ct = useChrome(); // the notification is in the app language
  const hideDev = useHideDevNotes(); // no native speaker review note on release
  const { prefs, source, lists, recordings } = useAffirmations();
  const say = useLineLang();
  const avail = useBgAvailable();
  const [picker, setPicker] = useState(false);
  const warn = useSilentWarning('line');
  const [askSilent, setAskSilent] = useState(false);
  const [perm, setPerm] = useState<Permission>('granted');
  if (!on('affirmations')) return <AffOff />;
  const mode = effectiveMode(prefs), voice = voiceIn(mode, prefs.voice);
  // The lines the phone's voice would read, for the note when it has no Punjabi or Hindi voice.
  const toRead = voice === 'off' ? [] : linesFor(source, WORDS, lists, say).filter((l) => voice !== 'mine' || !recordings[recordingId(l)]).map((l) => l.text);

  const setReminder = async (r: Reminder) => {
    setPrefs({ reminder: r });
    const res = await setFeatureDaily(REMINDER_ID, r, ct(EN.title), ct(EN.reminderBody), '/affirmations', true);
    setPerm(res);
    if (r.enabled && res !== 'granted') setPrefs({ reminder: { ...r, enabled: false } });
  };
  const shift = (mins: number) => {
    const total = (prefs.reminder.hour * 60 + prefs.reminder.minute + mins + 1440) % 1440;
    setReminder({ ...prefs.reminder, hour: Math.floor(total / 60), minute: total % 60 });
  };
  const pickMode = (m: Mode) => { if (m === 'still') warn.before(() => setPrefs({ mode: m })); else setPrefs({ mode: m }); };

  return (
    <>
      <Stack.Screen options={{ title: tr(EN.soundAndLook) }} />
      <Screen>
        {/* ---------- sound ---------- */}
        <AffSection title={S.voice}>
        <Choice<Voice> label={S.voice} value={prefs.voice} options={VOICES.map((v) => [v, VOICE_TEXT[v].label])} onChange={(v) => setPrefs({ voice: v })} />
        <Help>{VOICE_TEXT[prefs.voice].detail}</Help>
        {toRead.length ? <VoiceNote texts={toRead} /> : null}
        <Label>{S.voiceVolume}</Label>
        <Volume label={S.voiceVolume} value={prefs.voiceVolume} onChange={(v) => setPrefs({ voiceVolume: v })} disabled={prefs.voice === 'off'} reason={S.needVoice} />
        </AffSection>

        <AffSection title={S.bgSound}>
        {avail.any ? (
          <>
            <Text style={[typo('body', prefs.bg ? prefs.bg.title : S.bgNone), { color: t.ink }]}>{prefs.bg ? prefs.bg.title : S.bgNone}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
              <Button title={prefs.bg ? S.bgChange : S.bgChoose} icon="musical-notes" tone="ghost" onPress={() => setPicker(true)} />
              {prefs.bg ? <Button title={S.bgRemove} icon="close" tone="ghost" onPress={() => setPrefs({ bg: null })} /> : null}
            </View>
            <Label>{S.bgVolume}</Label>
            <Volume label={S.bgVolume} value={prefs.bgVolume} onChange={(v) => setPrefs({ bgVolume: v })} disabled={!prefs.bg} reason={S.needBg} />
            <Help>{S.bgHelp}</Help>
          </>
        ) : <Help>{S.bgNeedsLibrary}</Help>}
        </AffSection>

        <AffSection title={S.mode}>
        <Choice<Mode> label={S.mode} value={prefs.mode} options={MODES.filter((m) => (m === 'still' ? CAN_SILENT_LINE : m !== 'silent' || prefs.silentUnlocked)).map((m) => [m, MODE_TEXT[m].label])} onChange={pickMode} />
        {warn.sheet}{mode === 'still' ? <AboutSilent onPress={warn.read} /> : null}
        <Help>{MODE_TEXT[prefs.mode].detail}</Help>
        {mode === 'silent' && !prefs.bg ? <Help>{S.silentNoiseBed}</Help> : null}
        {prefs.silentUnlocked || prefs.mode === 'silent' ? <Text style={[typo('small', S.silentLabel), { color: t.ink, marginTop: 6 }]}>{S.silentLabel}</Text> : null}
        <Help>{S.volumeCap}</Help>

        {/* Silent mode is off by default and chosen deliberately: a switch, then a plain confirmation. */}
        <Toggle label={S.silentSwitch} value={prefs.silentUnlocked}
          onChange={(v) => { if (v) setAskSilent(true); else { setAskSilent(false); setPrefs({ silentUnlocked: false, mode: prefs.mode === 'silent' ? 'normal' : prefs.mode }); } }} />
        {askSilent && !prefs.silentUnlocked ? (
          <Card tone="sand">
            <Text style={[typo('bodyStrong', MODE_TEXT.silent.label), { color: t.ink }]}>{MODE_TEXT.silent.label}</Text>
            <Text style={[typo('body', MODE_TEXT.silent.detail), { color: t.ink, marginTop: 4 }]}>{MODE_TEXT.silent.detail}</Text>
            <Text style={[typo('body', S.silentLabel), { color: t.ink, marginTop: 4 }]}>{S.silentLabel}</Text>
            <Text style={[typo('bodyStrong', S.flashWarningTitle), { color: t.ink, marginTop: 10 }]}>{S.flashWarningTitle}</Text>
            <Text style={[typo('body', S.flashWarning), { color: t.ink, marginTop: 4 }]}>{S.flashWarning}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
              <Button title={S.silentConfirm} onPress={() => { setPrefs({ silentUnlocked: true, flashNoteSeen: true }); setAskSilent(false); }} />
              <Button title={S.cancel} tone="ghost" onPress={() => setAskSilent(false)} />
            </View>
          </Card>
        ) : null}
        </AffSection>

        {/* ---------- playing ---------- */}
        <AffSection title={S.speed}>
        <Choice<Speed> label={S.speed} value={prefs.speed} options={(Object.keys(SPEEDS) as Speed[]).map((s) => [s, S[s]])} onChange={(s) => setPrefs({ speed: s })} />
        <Label>{S.order}</Label>
        <Choice<'in' | 'shuffle'> label={S.order} value={prefs.shuffle ? 'shuffle' : 'in'} options={[['in', S.inOrder], ['shuffle', S.shuffle]]} onChange={(o) => setPrefs({ shuffle: o === 'shuffle' })} />
        <Toggle label={S.loop} value={prefs.loop} onChange={(v) => setPrefs({ loop: v })} />
        <Label>{S.sleepTimer}</Label>
        <Choice<number> label={S.sleepTimer} value={prefs.sleepMinutes} options={SLEEP_OPTIONS.map((m) => [m, m ? S.minutes(m) : S.sleepOff])} onChange={(m) => setPrefs({ sleepMinutes: m })} />
        <Toggle label={S.keepAwake} value={prefs.keepAwake} onChange={(v) => setPrefs({ keepAwake: v })} />
        <Help>{S.backgroundNote}</Help>
        </AffSection>

        {/* ---------- look ---------- */}
        <AffSection title={S.colours}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {SCHEME_IDS.map((id) => {
            const c = colours(id, prefs.dark || appDark);
            const sel = prefs.scheme === id;
            return (
              <Pressable key={id} onPress={() => setPrefs({ scheme: id })} accessibilityRole="button" accessibilityState={{ selected: sel }} {...pressedState(sel)} accessibilityLabel={`${S.colours}: ${SCHEME_TEXT[id]}`}
                style={{ minWidth: 88, minHeight: MIN_TOUCH + 12, borderRadius: radius.control, borderWidth: sel ? 3 : 1, borderColor: sel ? t.primary : t.line, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 }}>
                <Text style={[typo('label', SCHEME_TEXT[id]), { color: c.fg }]}>{SCHEME_TEXT[id]}</Text>
              </Pressable>
            );
          })}
        </View>
        {appDark ? null : <Toggle label={S.darkMode} value={prefs.dark} onChange={(v) => setPrefs({ dark: v })} />}
        <Label>{S.textSize}</Label>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Button title="A−" tone="ghost" accessibilityLabel={S.smaller} disabled={prefs.textSize <= TEXT_MIN} onPress={() => setPrefs({ textSize: prefs.textSize - TEXT_STEP })} />
          <Text style={[typo('bodyStrong', prefs.textSize), { color: t.ink, minWidth: 40, textAlign: 'center' }]}>{prefs.textSize}</Text>
          <Button title="A+" tone="ghost" accessibilityLabel={S.bigger} disabled={prefs.textSize >= TEXT_MAX} onPress={() => setPrefs({ textSize: prefs.textSize + TEXT_STEP })} />
        </View>
        {/* On a Punjabi page the lines are in Punjabi already. */}
        {say === 'pa' ? null : <Toggle label={S.showPunjabi} value={prefs.showPunjabi} onChange={(v) => setPrefs({ showPunjabi: v })} detail={hideDev ? undefined : S.punjabiNote} />}
        </AffSection>

        {/* ---------- reminder ---------- */}
        <AffSection title={S.reminder}>
        <Toggle label={S.reminderOn} value={prefs.reminder.enabled} onChange={(v) => setReminder({ ...prefs.reminder, enabled: v })} />
        {prefs.reminder.enabled ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Button title={S.earlier} tone="ghost" icon="remove" onPress={() => shift(-15)} />
            <Text style={[type.heading, { color: t.ink, minWidth: 64, textAlign: 'center' }]} accessibilityLabel={`${S.reminderTime} ${formatTime(prefs.reminder.hour, prefs.reminder.minute)}`}>
              {formatTime(prefs.reminder.hour, prefs.reminder.minute)}
            </Text>
            <Button title={S.later} tone="ghost" icon="add" onPress={() => shift(15)} />
          </View>
        ) : null}
        {perm === 'blocked' ? <Help>{S.reminderBlocked}</Help> : null}
        </AffSection>
      </Screen>
      <BgPicker visible={picker} onClose={() => setPicker(false)} />
    </>
  );
}
