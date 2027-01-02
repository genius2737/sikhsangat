// Pieces shared by the Subliminal Affirmation screens: the off message, the first-use note, small controls, the background
// sound picker and the voice recorder.
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import { Dropdown } from '@/dropdown/Dropdown';
import { useSheet } from '@/page/sheet';
import { KeyboardArea, TextBox } from '@/keyboard/Keyboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  RecordingPresets, getRecordingPermissionsAsync, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioPlayer, useAudioRecorder,
} from 'expo-audio';
import { Button, Card, MIN_TOUCH, P, Pill, SwitchRow, column, fonts, type, typo, useTheme, type IconName, radius } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { Icon } from '@/art/Icon';
import { explainFirst } from '@/onboarding/explain';
import { API_URL, useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useTracks, searchReady } from '@/library/hooks';
import { cleanBg, percent, stepVolume, type BgTrack } from './logic';
import { CAN_RECORD, deleteRecording, keepRecording, setPrefs, useAffirmations } from './storage';
import { useAffText } from './useText';
import { HomeButton } from '@/page/WayOn';

export function AffOff() {
  const { S } = useAffText();
  return <View style={{ padding: 20 }}><StateNote art={EmptySaved} body={S.notOn}><HomeButton /></StateNote></View>;
}

// Shown once, before anything plays: what this is for, and what it is not.
export function FirstNote() {
  const t = useTheme();
  const { S } = useAffText();
  return (
    <Card tone="sand" accessibilityLabel={S.firstNoteTitle}>
      <Text accessibilityRole="header" style={[typo('heading', S.firstNoteTitle), { color: t.ink, marginBottom: 6 }]}>{S.firstNoteTitle}</Text>
      <P>{S.firstNote}</P>
      <Button title={S.firstNoteOk} icon="checkmark" onPress={() => setPrefs({ noteSeen: true })} style={{ marginTop: 12, alignSelf: 'flex-start' }} />
    </Card>
  );
}

// Shown once, before Silent mode's flashing words ever play: a photosensitivity warning that must be accepted.
export function FlashNote() {
  const t = useTheme();
  const { S } = useAffText();
  return (
    <Card tone="sand" accessibilityLabel={S.flashWarningTitle}>
      <Text accessibilityRole="header" style={[typo('heading', S.flashWarningTitle), { color: t.ink, marginBottom: 6 }]}>{S.flashWarningTitle}</Text>
      <P>{S.flashWarning}</P>
      <Button title={S.flashWarningOk} icon="checkmark" onPress={() => setPrefs({ flashNoteSeen: true })} style={{ marginTop: 12, alignSelf: 'flex-start' }} />
    </Card>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={[typo('label', String(children)), { color: t.ink, marginTop: 16, marginBottom: 8 }]}>{children}</Text>;
}
export function Help({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={[typo('small', React.Children.toArray(children).join('')), { color: t.sub, marginTop: 6 }]}>{children}</Text>;
}

// `titled`: its name stands above it, and only once: a drop-down has the name in its own box.
export function Choice<K extends string | number>({ value, options, onChange, label, titled }: { value: K; options: [K, string][]; onChange: (k: K) => void; label: string; titled?: boolean }) {
  if (options.length > 2) return <Dropdown style={titled ? { marginTop: 12 } : undefined} label={label} value={value} choices={options.map(([k, l]) => ({ value: k, label: l }))} onChange={onChange} />;
  return (
    <>
    {titled ? <Label>{label}</Label> : null}
    <View accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map(([k, l]) => <Pill key={String(k)} label={l} active={k === value} onPress={() => onChange(k)} accessibilityLabel={`${label}: ${l}`} />)}
    </View>
    </>
  );
}

// One named switch per row; the drawn knob is not a second, unnamed switch (audit M10).
export const Toggle = ({ label, value, onChange, detail }: { label: string; value: boolean; onChange: (v: boolean) => void; detail?: string }) =>
  <SwitchRow label={label} detail={detail} value={value} onChange={onChange} />;

export function RoundButton({ icon, label, onPress, disabled, color, size = MIN_TOUCH }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean; color?: string; size?: number }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} hitSlop={4}
      style={({ pressed }) => ({ width: size, height: size, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : pressed ? 0.6 : 1 })}>
      <Icon name={icon} size={Math.round(size * 0.5)} color={color ?? t.icon} />
    </Pressable>
  );
}

// A volume with Quieter / Louder buttons, in 10% steps, never above the safe cap.
// Disabled: the quiet colour, not a fade over the whole row (the buttons fade by themselves; twice faded they were 1.2:1).
// When `disabled`, `reason` says why in one line (shown and read out), so a greyed control is never silent.
export function Volume({ label, value, onChange, disabled, reason }: { label: string; value: number; onChange: (v: number) => void; disabled?: boolean; reason?: string }) {
  const t = useTheme();
  const { S } = useAffText();
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} accessibilityLabel={`${label} ${percent(value)}${disabled && reason ? `. ${reason}` : ''}`}>
        <RoundButton icon="remove-circle-outline" label={`${S.volumeDown}: ${label}`} disabled={disabled || value <= 0} onPress={() => onChange(stepVolume(value, -1))} />
        <Text style={[type.bodyStrong, { color: disabled ? t.sub : t.ink, minWidth: 56, textAlign: 'center' }]} accessibilityLiveRegion="polite">{percent(value)}</Text>
        <RoundButton icon="add-circle-outline" label={`${S.volumeUp}: ${label}`} disabled={disabled || value >= 0.8} onPress={() => onChange(stepVolume(value, 1))} />
      </View>
      {disabled && reason ? <Text style={[typo('small', reason), { color: t.sub, marginTop: 4 }]}>{reason}</Text> : null}
    </View>
  );
}

// ---------- background sound ----------
export const useBgAvailable = () => {
  const { on } = useContent();
  // The dashboard's kirtan list is Gurbani, so it is never offered as a background (audit H1).
  return { library: on('library') && !!API_URL, any: on('library') && !!API_URL };
};

// Choose a track from the Library (searched on the server, streamed from its link). Gurbani headings are left out.
export function BgPicker({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  const { S } = useAffText();
  const insets = useSafeAreaInsets();
  const avail = useBgAvailable();
  const [q, setQ] = useState('');
  const ready = avail.library && searchReady(q);
  const { tracks, load } = useTracks({ q }, ready && visible);
  const choose = (b: BgTrack | null) => { if (b) setPrefs({ bg: b }); onClose(); };
  const rows: BgTrack[] = [
    ...(ready ? tracks.map((x) => cleanBg({ key: `library:${x.id}`, title: x.artist ? `${x.title} · ${x.artist}` : x.title, url: x.url, credit: x.credit, heading: x.heading })) : []),
  ].filter((x): x is BgTrack => !!x);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      {/* A Modal draws above the app, so it holds its own in-app keyboard (feat_keyboard). */}
      <KeyboardArea style={{ backgroundColor: t.bg }}>
      <View style={[column, { flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 12, paddingHorizontal: 20 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text accessibilityRole="header" style={[typo('title', S.bgPickerTitle), { color: t.ink, flex: 1 }]}>{S.bgPickerTitle}</Text>
          <RoundButton icon="close" label={S.close} onPress={onClose} />
        </View>
        <Help>{S.bgHelp}</Help>
        {avail.library ? (
          <TextBox value={q} onChangeText={setQ} placeholder={S.bgSearchHint} placeholderTextColor={t.sub} accessibilityLabel={S.bgSearch} autoCorrect={false}
            style={{ marginTop: 12, minHeight: MIN_TOUCH + 4, borderRadius: radius.field, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, color: t.ink, fontFamily: fonts.body, fontSize: 16 }} />
        ) : null}
        {ready && load === 'loading' ? <ActivityIndicator style={{ marginTop: 16 }} color={t.icon} /> : null}
        {ready && load === 'offline' ? <Help>{S.bgOffline}</Help> : null}
        <FlatList
          style={{ marginTop: 8 }}
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          data={rows}
          keyExtractor={(x) => x.key}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={ready && load === 'ready' ? <Help>{tracks.length ? S.bgOnlyMusic : S.bgNoResults}</Help> : null}
          renderItem={({ item }) => (
            <Pressable onPress={() => choose(item)} accessibilityRole="button" accessibilityLabel={item.title}
              style={({ pressed }) => ({ minHeight: MIN_TOUCH + 8, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line, opacity: pressed ? 0.7 : 1 })}>
              <Text style={[typo('body', item.title), { color: t.ink }]} numberOfLines={2}>{item.title}</Text>
            </Pressable>
          )}
        />
      </View>
      </KeyboardArea>
    </Modal>
  );
}

// ---------- the person's own voice ----------
// The playback settings the Listen player uses (src/listen/PlayerProvider.tsx), put back when recording stops.
const PLAYBACK = { playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix', interruptionModeAndroid: 'doNotMix', allowsRecording: false, shouldRouteThroughEarpiece: false } as const;

// Record one line in the person's own voice. The file stays in the app's private storage on this phone.
// line.id is where its recording is kept (recordingId in ./logic.ts).
export function RecordSheet({ line, onClose }: { line: { id: string; text: string } | null; onClose: () => void }) {
  const sheet = useSheet();
  const t = useTheme();
  const { S } = useAffText();
  const listen = useListen();
  const st = useAffirmations();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const player = useAudioPlayer(null);
  const [busy, setBusy] = useState<'idle' | 'recording' | 'saving'>('idle');
  const [denied, setDenied] = useState(false);
  const live = useRef(true);
  useEffect(() => () => { live.current = false; }, []);
  const uri = line ? st.recordings[line.id] : undefined;

  const start = async () => {
    if (!line) return;
    setDenied(false);
    try {
      const ok = (await getRecordingPermissionsAsync()).granted || ((await explainFirst('microphone')) && (await requestRecordingPermissionsAsync()).granted);
      if (!ok) { setDenied(true); return; }
      listen.pause();
      player.pause();
      await setAudioModeAsync({ ...PLAYBACK, allowsRecording: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setBusy('recording');
    } catch {
      setDenied(true);
      setAudioModeAsync(PLAYBACK).catch(() => {});
    }
  };
  const stop = async () => {
    if (!line) return;
    setBusy('saving');
    try {
      await recorder.stop();
      if (recorder.uri) await keepRecording(recorder.uri, line.id);
    } catch {}
    await setAudioModeAsync(PLAYBACK).catch(() => {});
    if (live.current) setBusy('idle');
  };
  const close = async () => { if (busy === 'recording') await stop(); player.pause(); onClose(); };
  const hear = () => { if (!uri) return; try { player.replace({ uri }); player.volume = 0.8; player.play(); } catch {} };

  return (
    <Modal visible={!!line} transparent animationType="fade" onRequestClose={close}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', ...sheet.place }}>
        <View style={{ backgroundColor: t.bg, ...sheet.corners, padding: 20, paddingBottom: 36, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text accessibilityRole="header" style={[typo('heading', S.record), { color: t.ink, flex: 1 }]}>{S.record}</Text>
            <RoundButton icon="close" label={S.close} onPress={close} />
          </View>
          <Text style={[typo('title', line?.text), { color: t.ink, marginVertical: 12 }]}>{line?.text}</Text>
          {!CAN_RECORD ? <Help>{S.recordWeb}</Help> : (
            <>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {busy === 'recording' ? (
                  <Button title={S.recording} icon="stop" tone="accent" onPress={stop} accessibilityLabel={S.recording} />
                ) : (
                  <Button title={uri ? S.recordAgain : S.record} icon="mic" onPress={start} disabled={busy === 'saving'} />
                )}
                {uri && busy === 'idle' ? <Button title={S.listen} icon="play" tone="ghost" onPress={hear} /> : null}
                {uri && busy === 'idle' ? <Button title={S.deleteRecording} icon="trash-outline" tone="ghost" onPress={() => line && deleteRecording(line.id)} /> : null}
              </View>
              {busy === 'saving' ? <ActivityIndicator style={{ marginTop: 12 }} color={t.icon} /> : null}
              {uri && busy === 'idle' ? <Help>{S.recorded}</Help> : null}
              {denied ? <Help>{S.micDenied}</Help> : null}
              <Help>{S.recordHelp}</Help>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
