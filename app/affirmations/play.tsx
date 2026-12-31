// The Subliminal Affirmation player: one line at a time with a gentle fade, the full list of words always on screen below,
// and a What's playing view with everything that is playing and how loud.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, ScrollView, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeKeepAwake } from '@/safeKeepAwake';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StackBack } from '@/StackBack';
import { GURMUKHI_LINE, MIN_TOUCH, column, fonts, type, typo, radius, space } from '@/ui';
import { PlayerGroup, PlayerPanel, useAffLayout } from '@/affirmations/layout';
import { useDark } from '@/store';
import { useDisplay } from '@/display/context';
import { useContent } from '@/content';
import {
  SPEEDS, TEXT_MAX, TEXT_MIN, TEXT_STEP, clampTextSize, colours, flashOpacity, linesFor, percent, playsAtOnce, recordingId, remaining, voiceIn,
  type Line, type Speed,
} from '@/affirmations/logic';
import { WORDS } from '@/affirmations/words';
import { setPrefs, useAffirmations } from '@/affirmations/storage';
import { useAffirmationPlayer, type Player } from '@/affirmations/player';
import { silentAt } from '@/affirmations/bgvoiceStore';
import { SoundBars } from '@/silent/Bars';
import { AffOff, FirstNote, FlashNote } from '@/affirmations/components';
import { S as EN, THEME_TEXT as THEME_EN } from '@/affirmations/strings';
import { useAffText } from '@/affirmations/useText';
import { useChrome, useHeaderTitle } from '@/chrome/useChrome';
import { EDIT } from '@/affirmations/editText';
import { t3 } from '@/affirmations/everywhereText';
import { useOnboarding } from '@/onboarding/store';
import { useLineLang } from '@/affirmations/useLineLang';
import { VoiceNote } from '@/affirmations/VoiceNote';
import { lineFace } from '@/affirmations/face';
import { ownVersion } from '@/words/own';
import { pressedState } from '@/a11y';
import { Icon, type IconName } from '@/art/Icon';

function Awake() { useSafeKeepAwake('affirmations'); return null; }
type Ink = ReturnType<typeof colours>;

function Ctl({ icon, label, onPress, ink, big, disabled }: { icon: IconName; label: string; onPress: () => void; ink: Ink; big?: boolean; disabled?: boolean }) {
  const size = big ? 72 : MIN_TOUCH + 4;
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => ({ width: size, height: size, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', borderWidth: big ? 0 : 1, borderColor: ink.sub, backgroundColor: big ? ink.fg : 'transparent', opacity: disabled ? 0.35 : pressed ? 0.7 : 1 })}>
      <Icon name={icon} size={big ? 34 : 22} color={big ? ink.bg : ink.fg} />
    </Pressable>
  );
}

function Chip({ label, active, onPress, ink, a11y }: { label: string; active?: boolean; onPress: () => void; ink: Ink; a11y?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y ?? label} accessibilityState={{ selected: !!active }} {...pressedState(active)}
      style={({ pressed }) => ({ minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: active ? ink.fg : ink.sub, backgroundColor: active ? ink.fg : 'transparent', alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
      <Text style={[typo('label', label), { color: active ? ink.bg : ink.fg }]}>{label}</Text>
    </Pressable>
  );
}

export default function Play() {
  const { MODE_TEXT, S, THEME_TEXT } = useAffText();
  const tr = useHeaderTitle();
  const { on } = useContent();
  const st = useAffirmations();
  const { prefs, recordings, source, lists } = st;
  const appDark = useDark(); // the player follows the app theme: a dark app never opens a light player
  const dark = prefs.dark || appDark;
  const ink = colours(prefs.scheme, dark);
  const insets = useSafeAreaInsets();
  const say = useLineLang();
  const lines = useMemo(() => linesFor(source, WORDS, lists, say), [source, lists, say, ownVersion()]); // ready lines in the page's language
  const p = useAffirmationPlayer(lines, prefs, recordings);
  // What the phone's voice is asked to read, for the note when it has no Punjabi or Hindi voice.
  const voice = voiceIn(p.volumes.mode, prefs.voice);
  const toRead = voice === 'off' ? [] : lines.filter((l) => voice !== 'mine' || !recordings[recordingId(l)]).map((l) => l.text);
  const [panel, setPanel] = useState(false);
  const layout = useAffLayout();
  const name = source.kind === 'theme' ? THEME_TEXT[source.theme].label : lists.find((l) => l.id === source.id)?.name ?? S.myLists;

  // Edit beside a line (feat_affirm_edit; your own lists can always be changed): opens the list with that line ready to change.
  const editLine = on('affirm_edit') || source.kind === 'list'
    ? (id: string) => router.push({ pathname: '/affirmations/list', params: { ...(source.kind === 'theme' ? { theme: source.theme } : { id: source.id }), edit: id } })
    : undefined;

  // The fade: in at the start of a line, out before it ends (Silent mode flashes it briefly, softly, at the moment the
  // quiet voice starts). Off with Reduce Motion. While paused the line stays shown.
  const [still, setStill] = useState(false);
  const stillChosen = useDisplay().reduceMotion; // Settings > Display
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setStill).catch(() => {}); }, []);
  const opacity = useRef(new Animated.Value(1)).current;
  const silent = p.volumes.mode === 'silent';
  const target = !p.line ? 0 : !p.playing ? 1 : flashOpacity(p.volumes.mode, p.into, p.duration, still || stillChosen);
  // Silent mode's flashing words wait for the photosensitivity warning to be accepted (once).
  const needFlashNote = silent && !prefs.flashNoteSeen;
  useEffect(() => { if (needFlashNote && p.playing) p.stop(); }, [needFlashNote, p.playing]);
  // Opened by a Start button: play once, as soon as the lines are here. The mark is taken off the address, so a reload or a way
  // back to this page does not start it again.
  const { start } = useLocalSearchParams() as { start?: string };
  const startNow = on('affirmations') && playsAtOnce(start, { lines: lines.length, noteSeen: prefs.noteSeen, needFlashNote });
  useEffect(() => { if (startNow) { router.setParams({ start: undefined }); p.play(); } }, [startNow]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { Animated.timing(opacity, { toValue: target, duration: 250, useNativeDriver: true }).start(); }, [target]);

  if (!on('affirmations')) return <AffOff />;
  const size = clampTextSize(prefs.textSize);
  const status = p.slept ? S.sleptNote : p.done ? S.finished : !p.playing && p.line ? S.paused : '';
  const under = `${lines.length ? S.line(p.index + 1, lines.length) : ''}${status ? ` · ${status}` : ''}${p.sleepLeftMs != null && p.playing ? ` · ${S.sleepLeft(remaining(p.sleepLeftMs))}` : ''}`;
  // The player's own controls, made once and set out by the layout below (grouped under labels with feat_affirm_layout).
  const speedChips = (Object.keys(SPEEDS) as Speed[]).map((sp) => <Chip key={sp} label={S[sp]} active={prefs.speed === sp} onPress={() => setPrefs({ speed: sp })} ink={ink} a11y={`${S.speed}: ${S[sp]}`} />);
  const smaller = <Chip label="A−" onPress={() => setPrefs({ textSize: Math.max(TEXT_MIN, size - TEXT_STEP) })} ink={ink} a11y={S.smaller} />;
  const bigger = <Chip label="A+" onPress={() => setPrefs({ textSize: Math.min(TEXT_MAX, size + TEXT_STEP) })} ink={ink} a11y={S.bigger} />;
  const darkChip = appDark ? null : <Chip label={S.darkMode} active={prefs.dark} onPress={() => setPrefs({ dark: !prefs.dark })} ink={ink} />;
  const nowChip = <Chip label={S.nowPlaying} onPress={() => setPanel(true)} ink={ink} />;
  const settingsChip = <Chip label={S.soundAndLook} onPress={() => router.push('/affirmations/settings')} ink={ink} />;

  return (
    <>
      <Stack.Screen options={{ title: source.kind === 'theme' ? tr(THEME_EN[source.theme].label) : lists.find((l) => l.id === source.id)?.name ?? tr(EN.myLists), headerStyle: { backgroundColor: ink.bg }, headerTintColor: ink.fg, headerLeft: ({ canGoBack }) => (canGoBack ? <StackBack color={ink.fg} /> : null), contentStyle: { backgroundColor: ink.bg } }} />
      <StatusBar style={dark || prefs.scheme === 'navy' ? 'light' : 'dark'} />
      {p.playing && prefs.keepAwake ? <Awake /> : null}
      <ScrollView style={{ flex: 1, backgroundColor: ink.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: insets.bottom + 40 }]}>
        {!prefs.noteSeen ? <><FirstNote /><Text style={[typo('small', S.startAfterNote), { color: ink.fg, textAlign: 'center', marginTop: 8 }]}>{S.startAfterNote}</Text></> : null}
        {needFlashNote ? <FlashNote /> : null}
        {p.volumes.mode === 'silent' ? <Text style={[typo('small', `${MODE_TEXT.silent.label}. ${S.silentLabel}`), { color: ink.sub, textAlign: 'center', marginBottom: 8 }]}>{`${MODE_TEXT.silent.label}. ${S.silentLabel}`}</Text> : null}

        <View style={{ minHeight: 260, justifyContent: 'center', alignItems: 'center', paddingVertical: 24 }} accessibilityLiveRegion="polite">
          {lines.length ? (
            <Animated.View style={{ opacity, alignItems: 'center' }}>
              <Text style={{ ...lineFace(p.line?.text ?? '', size, { face: fonts.serif, line: 1.3 }), color: ink.fg, textAlign: 'center' }}>{p.line?.text}</Text>
              {prefs.showPunjabi && p.line?.pa ? (
                <Text style={{ fontFamily: fonts.gurmukhi, fontSize: Math.round(size * 0.7), lineHeight: GURMUKHI_LINE(Math.round(size * 0.7)), color: ink.fg, textAlign: 'center', marginTop: 12 }}>{p.line.pa}</Text>
              ) : null}
            </Animated.View>
          ) : <Text style={[typo('body', S.empty), { color: ink.fg, textAlign: 'center' }]}>{S.empty}</Text>}
        </View>

        {toRead.length ? <VoiceNote texts={toRead} colour={ink.fg} /> : null}
        {p.playing && p.volumes.mode === 'still' ? <View style={{ marginBottom: 12 }}><SoundBars levels={p.silentNow?.levels ?? ''} at={() => silentAt(p.silentNow)} label={S.bars} colour={ink.fg} /></View> : null}

        <Text style={[typo('small', under || S.play), { color: ink.sub, textAlign: 'center' }]}>
          {under}
        </Text>

        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 16 }}>
          <Ctl icon="play-skip-back" label={S.previous} onPress={p.previous} ink={ink} disabled={!lines.length || (!p.playing && p.index === 0 && p.into === 0)} />
          <Ctl icon={p.playing ? 'pause' : 'play'} label={p.playing ? S.pause : S.play} onPress={p.toggle} ink={ink} big disabled={!lines.length || !prefs.noteSeen || needFlashNote} />
          <Ctl icon="play-skip-forward" label={S.next} onPress={p.next} ink={ink} disabled={!lines.length} />
          {/* Stop is never disabled: it silences everything at once and goes back to the first line. */}
          <Ctl icon="stop" label={S.stop} onPress={p.stop} ink={ink} />
        </View>

        {layout ? (
          // Affirmations layout (feat_affirm_layout): the same controls, grouped under small labels on one quiet panel.
          <PlayerPanel ink={ink} style={{ marginTop: 20, paddingTop: 0 }}>
            <PlayerGroup label={S.speed} ink={ink}>{speedChips}</PlayerGroup>
            <PlayerGroup label={S.textSize} ink={ink}>
              {smaller}
              <Text style={[type.bodyStrong, { color: ink.fg, minWidth: 40, textAlign: 'center' }]} accessibilityLabel={`${S.textSize} ${size}`}>{size}</Text>
              {bigger}
            </PlayerGroup>
            <PlayerGroup label={S.more} ink={ink}>{darkChip}{nowChip}{settingsChip}</PlayerGroup>
          </PlayerPanel>
        ) : (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 20 }}>
              {speedChips}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 8 }}>
              {smaller}{bigger}{darkChip}{nowChip}{settingsChip}
            </View>
          </>
        )}

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 28, marginBottom: 6 }}>
          <Text accessibilityRole="header" style={[typo('heading', S.allWords), { color: ink.fg, flexShrink: 1 }]}>{S.allWords}</Text>
          {/* Change the words of the list that is playing (feat_affirm_edit; your own lists can always be changed). */}
          {on('affirm_edit') || source.kind === 'list' ? (
            <Chip label={S.editList} a11y={`${S.editList}: ${name}`} ink={ink}
              onPress={() => router.push(source.kind === 'theme' ? { pathname: '/affirmations/list', params: { theme: source.theme } } : { pathname: '/affirmations/list', params: { id: source.id } })} />
          ) : null}
        </View>
        {layout ? (
          <PlayerPanel ink={ink} style={{ padding: space.sm }}>
            <WordList order={p.order.length ? p.order : lines} current={p.line?.id} ink={ink} punjabi={prefs.showPunjabi} onEdit={editLine} />
          </PlayerPanel>
        ) : <WordList order={p.order.length ? p.order : lines} current={p.line?.id} ink={ink} punjabi={prefs.showPunjabi} onEdit={editLine} />}
      </ScrollView>
      <NowPlaying visible={panel} onClose={() => setPanel(false)} p={p} name={name} lines={lines} ink={ink} onEdit={editLine} />
    </>
  );
}

function WordList({ order, current, ink, punjabi, onEdit }: { order: Line[]; current?: string; ink: Ink; punjabi: boolean; onEdit?: (id: string) => void }) {
  const { S } = useAffText();
  const ct = useChrome();
  const lang = useOnboarding().saved.lang;
  return (
    <View>
      {order.map((l, i) => {
        const now = l.id === current;
        return (
          <View key={l.id} accessibilityLabel={`${i + 1}. ${l.text}${now ? `, ${ct('now showing')}` : ''}`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 10, borderRadius: radius.chip, backgroundColor: now ? ink.fg : 'transparent' }}>
            <Text style={[type.small, { color: now ? ink.bg : ink.sub, minWidth: 22 }]}>{i + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[typo('body', l.text), { color: now ? ink.bg : ink.fg }]}>{l.text}</Text>
              {punjabi && l.pa ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 15, lineHeight: GURMUKHI_LINE(15), color: now ? ink.bg : ink.sub }}>{l.pa}</Text> : null}
            </View>
            {/* An Edit button beside every line: it opens the list with this line ready to change. Changes save by themselves. */}
            {onEdit ? (
              <Pressable onPress={() => onEdit(l.id)} accessibilityRole="button" accessibilityLabel={`${S.edit}: ${l.text}`}
                style={({ pressed }) => ({ minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
                <Text style={[typo('label', t3(EDIT.editLine, lang)), { color: now ? ink.bg : ink.fg }]}>{t3(EDIT.editLine, lang)}</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

// Everything that is playing, in plain words: what, which voice and how loud, which sound and how loud, the mode,
// the timer, and the full list of words.
function NowPlaying({ visible, onClose, p, name, lines, ink, onEdit }: { visible: boolean; onClose: () => void; p: Player; name: string; lines: Line[]; ink: Ink; onEdit?: (id: string) => void }) {
  const { MODE_TEXT, S, VOICE_TEXT } = useAffText();
  const { prefs } = useAffirmations();
  const insets = useSafeAreaInsets();
  const row = (k: string, v: string) => (
    <View key={k} style={{ flexDirection: 'row', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: ink.sub + '55' }}>
      <Text style={[typo('label', k), { color: ink.sub, width: 120 }]}>{k}</Text>
      <Text style={[typo('body', v), { color: ink.fg, flex: 1 }]}>{v}</Text>
    </View>
  );
  const mode = p.volumes.mode;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ flex: 1, backgroundColor: ink.bg }} contentContainerStyle={[column, { padding: 20, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <Text accessibilityRole="header" style={[typo('title', S.nowPlaying), { color: ink.fg, flex: 1 }]}>{S.nowPlaying}</Text>
          <Ctl icon="close" label={S.close} onPress={onClose} ink={ink} />
        </View>
        {row(S.playingLabel, `${name} · ${S.lines(lines.length)}`)}
        {row(S.showingNow, p.line ? `${S.line(p.index + 1, lines.length)}: ${p.line.text}` : '—')}
        {row(S.mode, MODE_TEXT[mode].label)}
        {row(S.voice, voiceIn(mode, prefs.voice) === 'off' ? VOICE_TEXT.off.label : `${VOICE_TEXT[voiceIn(mode, prefs.voice)].label}${mode === 'still' ? '' : ` · ${percent(p.volumes.voice)}`}`)}
        {row(S.bgSound, prefs.bg ? `${prefs.bg.title} · ${percent(p.volumes.bg)}` : p.volumes.noise > 0 ? `${S.noiseBed} · ${percent(p.volumes.noise)}` : S.bgNone)}
        {row(S.sleepTimer, p.sleepLeftMs != null ? S.sleepLeft(remaining(p.sleepLeftMs)) : S.sleepOff)}
        {mode === 'silent' ? <Text style={[typo('small', S.silentLabel), { color: ink.fg, marginTop: 12 }]}>{S.silentLabel}</Text> : null}
        <Text style={[typo('small', S.volumeCap), { color: ink.sub, marginTop: 12 }]}>{S.volumeCap}</Text>
        <Text accessibilityRole="header" style={[typo('heading', S.allWords), { color: ink.fg, marginTop: 20, marginBottom: 6 }]}>{S.allWords}</Text>
        <WordList order={p.order.length ? p.order : lines} current={p.line?.id} ink={ink} punjabi={prefs.showPunjabi} onEdit={onEdit ? (id) => { onClose(); onEdit(id); } : undefined} />
      </ScrollView>
    </Modal>
  );
}
