// The Volume button and panel (owner request A, 29 Nov 2026), shared by the full player card (NowPlaying), the mini
// player, the Reader and Pothi audio bars and the Amritvela embedded players. Slider, Quieter / Louder, Mute, the current
// percentage, and, folded under More sound settings, Even volume and Louder boost. Everything is saved between sessions by the player (PlayerProvider) and
// changes only the app's sound, never the phone's own volume (src/listen/volume.ts).
// Drawn on navy everywhere. Plain responder events for the slider, like SeekBar, so no extra library.
import React, { useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View, useWindowDimensions, type GestureResponderEvent } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MIN_TOUCH, typo, useTheme, radius } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { sameTr, type Tr } from './say';
import { useListen } from './PlayerProvider';
import { embedVolume } from '@/amritvela/logic';
import { VOLUME_STEP, VOLUME_TEXT, embedSupportOf, percent, stepLevel, volumeLabel, type EmbedWho, type PanelSupport } from './volume';
export type { PanelSupport };

type IconName = React.ComponentProps<typeof Ionicons>['name'];
export const volumeIcon = (level: number, muted: boolean): IconName => (muted || level <= 0 ? 'volume-mute' : level < 0.5 ? 'volume-low' : 'volume-high');

// The button that opens the panel. `compact`: icon only (the mini player, the audio bars); otherwise "Volume 80%".
export function VolumeButton({ open, onPress, compact, support }: { open: boolean; onPress: () => void; compact?: boolean; support?: PanelSupport }) {
  const t = useTheme();
  const { appVolume, muted, volumeSupport } = useListen();
  const ct = useChrome();
  const sup = support ?? volumeSupport;
  const shown = ct(sup === 'full' ? volumeLabel({ level: appVolume, muted }) : sup === 'none' ? 'Phone buttons' : muted ? 'Muted' : 'Phone buttons');
  const words = `${ct(VOLUME_TEXT.button)} ${shown}`; // one face for the whole line: "80%" alone chose one without Hindi letters
  const label = `${ct(VOLUME_TEXT.button)}, ${shown}. ${ct(open ? 'Hide volume controls' : 'Show volume controls')}`;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ expanded: open }} aria-expanded={open} hitSlop={4}
      style={({ pressed }) => [{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, paddingHorizontal: compact ? 0 : 12, borderRadius: radius.chip, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
        borderWidth: compact ? 0 : 1, borderColor: open ? t.accent : t.onNavySub, backgroundColor: !compact && open ? t.accent : 'transparent' }, pressed && { opacity: 0.85 }]}>
      <Ionicons name={volumeIcon(appVolume, muted)} size={compact ? 22 : 18} color={compact ? (open ? t.accent : t.onNavySub) : open ? t.onAccent : t.onNavy} />
      {compact ? null : <Text style={[typo('label', words), { color: open ? t.onAccent : t.onNavy }]}>{words}</Text>}
    </Pressable>
  );
}

export function VolumePanel({ showEven = true, note, support, limitText }: { showEven?: boolean; note?: string; support?: PanelSupport; limitText?: string }) {
  const t = useTheme();
  const ct = useChrome();
  const { appVolume, muted, setAppVolume, setMuted, volumeSupport, evenVolume, setEvenVolume, trackGain, item, loudness, boost, setBoost, boostAvailable, boostState } = useListen();
  const mutedWord = ct('Muted');
  const limit = ct(limitText ?? VOLUME_TEXT.iosWeb);
  const evenName = ct(evenVolume ? 'Even volume on' : 'Even volume off');
  const boostName = ct(boost ? 'Louder boost on' : 'Louder boost off');
  const width = useRef(1);
  const [drag, setDrag] = useState<number | null>(null);
  const sup = support ?? volumeSupport;
  const full = sup === 'full';
  const appNote = ct(note ?? VOLUME_TEXT.appOnly);
  const [more, setMore] = useState(false); // Even volume and Louder boost: set once, so they are folded
  const shown = drag ?? (muted ? 0 : appVolume);
  const at = (e: GestureResponderEvent) => Math.max(0, Math.min(1, e.nativeEvent.locationX / width.current));
  // The sound follows the finger while dragging (each step is saved; cheap on the phone and the web).
  const dragTo = (v: number) => { setDrag(v); setAppVolume(v); };
  const square = (icon: IconName, label: string, a11y: string, onPress: () => void, disabled?: boolean, active?: boolean, toggle?: boolean) => (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole={toggle ? 'switch' : 'button'} accessibilityLabel={a11y}
      accessibilityState={toggle ? { disabled: !!disabled, checked: !!active } : { disabled: !!disabled }} {...(toggle ? { 'aria-checked': !!active } : {})}
      style={({ pressed }) => [{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, paddingHorizontal: 10, borderRadius: radius.control, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4,
        borderWidth: 1, borderColor: active ? t.accent : t.onNavySub, backgroundColor: active ? t.accent : 'transparent', opacity: disabled ? 0.4 : 1 }, pressed && { opacity: 0.85 }]}>
      <Ionicons name={icon} size={18} color={active ? t.onAccent : t.onNavy} />
      {label ? <Text style={[typo('label', label), { color: active ? t.onAccent : t.onNavy }]}>{label}</Text> : null}
    </Pressable>
  );
  // Mute is an on / off switch for screen readers ("Mute, on").
  const muteBtn = () => square(muted ? 'volume-mute' : 'volume-high', ct(VOLUME_TEXT.mute), muted ? ct('Mute. On: press to hear it again at {level}', { level: percent(appVolume) }) : ct(VOLUME_TEXT.mute), () => setMuted(!muted), false, muted, true);
  return (
    <View testID="volume-panel" style={{ marginTop: 10, padding: 12, borderRadius: radius.card, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', gap: 10 }}>
      {full ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {square('remove', '', ct('Quieter, now {level}', { level: percent(appVolume) }), () => setAppVolume(stepLevel(appVolume, -1)), appVolume <= 0)}
            <View
              style={{ flex: 1, height: MIN_TOUCH, justifyContent: 'center' }}
              onLayout={(e) => { width.current = Math.max(1, e.nativeEvent.layout.width); }}
              onStartShouldSetResponder={() => true}
              onMoveShouldSetResponder={() => true}
              onResponderTerminationRequest={() => false}
              onResponderGrant={(e) => dragTo(at(e))}
              onResponderMove={(e) => dragTo(at(e))}
              onResponderRelease={(e) => { setAppVolume(at(e)); setDrag(null); }}
              onResponderTerminate={() => setDrag(null)}
              accessible
              accessibilityRole="adjustable"
              accessibilityLabel={ct(VOLUME_TEXT.button)}
              accessibilityValue={{ min: 0, max: 100, now: Math.round(shown * 100), text: muted ? mutedWord : percent(shown) }}
              // The web build needs these spelled out for the slider's value to reach screen readers.
              aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(shown * 100)} aria-valuetext={muted ? mutedWord : percent(shown)}
              accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
              onAccessibilityAction={(e) => setAppVolume(stepLevel(appVolume, e.nativeEvent.actionName === 'increment' ? 1 : -1))}
              // Web: reachable with Tab and moved with the arrow keys, Home and End, like any slider (tester finding).
              {...(Platform.OS === 'web' ? {
                tabIndex: 0, focusable: true,
                onKeyDown: (e: { key?: string; nativeEvent?: { key?: string }; preventDefault?: () => void }) => {
                  const k = e.key ?? e.nativeEvent?.key;
                  const v = k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageUp' ? stepLevel(appVolume, 1)
                    : k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageDown' ? stepLevel(appVolume, -1)
                    : k === 'Home' ? 0 : k === 'End' ? 1 : null;
                  if (v == null) return;
                  e.preventDefault?.();
                  setAppVolume(v);
                },
              } as object : {})}
            >
              <View pointerEvents="none" style={{ height: 6, borderRadius: radius.round, backgroundColor: t.onNavySub }}>
                <View style={{ width: `${shown * 100}%`, height: '100%', borderRadius: radius.round, backgroundColor: t.accent }} />
                <View style={{ position: 'absolute', left: `${shown * 100}%`, top: -7, width: 20, height: 20, marginLeft: -10, borderRadius: radius.round, backgroundColor: t.accent }} />
              </View>
            </View>
            {square('add', '', ct('Louder, now {level}', { level: percent(appVolume) }), () => setAppVolume(stepLevel(appVolume, 1)), appVolume >= 1)}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', mutedWord), { color: t.onNavy, minWidth: 64 }]}>{muted ? mutedWord : percent(shown)}</Text>
            <View style={{ flex: 1 }} />
            {muteBtn()}
          </View>
        </>
      ) : sup === 'mute-only' ? (
        <View style={{ gap: 8 }}>
          <Text style={[typo('small', limit), { color: t.onNavy }]}>{limit}</Text>
          <View style={{ flexDirection: 'row' }}>{muteBtn()}</View>
        </View>
      ) : (
        <Text style={[typo('small', limit), { color: t.onNavy }]}>{limit}</Text>
      )}
      {sup !== 'none' ? <Text style={[typo('small', appNote), { color: t.onNavySub }]}>{appNote}</Text> : null}
      {showEven ? (
        <Pressable onPress={() => setMore(!more)} accessibilityRole="button" accessibilityState={{ expanded: more }} aria-expanded={more}
          style={({ pressed }) => [{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)' }, pressed && { opacity: 0.85 }]}>
          <Text style={[typo('label', ct('More sound settings')), { color: t.onNavy }]}>{ct('More sound settings')}</Text>
          <Ionicons name={more ? 'chevron-up' : 'chevron-down'} size={18} color={t.onNavy} />
        </Pressable>
      ) : null}
      {showEven && more ? (
        <View style={{ borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)', paddingTop: 10, gap: 4 }}>
          <Pressable onPress={() => setEvenVolume(!evenVolume)} accessibilityRole="switch" accessibilityLabel={`${ct(VOLUME_TEXT.evenOn)}. ${ct(VOLUME_TEXT.evenNote)}`} accessibilityState={{ checked: evenVolume }} aria-checked={evenVolume}
            style={({ pressed }) => [{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10 }, pressed && { opacity: 0.85 }]}>
            <View style={{ width: 44, height: 26, borderRadius: radius.round, padding: 3, backgroundColor: evenVolume ? t.accent : 'rgba(255,255,255,0.2)', alignItems: evenVolume ? 'flex-end' : 'flex-start' }}>
              <View style={{ width: 20, height: 20, borderRadius: radius.round, backgroundColor: evenVolume ? t.onAccent : t.onNavy }} />
            </View>
            <Text style={[typo('label', evenName), { color: t.onNavy, flex: 1 }]}>{evenName}</Text>
          </Pressable>
          <Text style={[typo('small', ct(VOLUME_TEXT.evenNote)), { color: t.onNavySub }]}>{ct(VOLUME_TEXT.evenNote)}</Text>
          {item ? <Text testID="even-volume-state" style={[typo('small', ct(VOLUME_TEXT.evenNote)), { color: t.onNavySub }]}>{evenNoteFor(loudness, evenVolume, trackGain, full, ct)}</Text> : null}
        </View>
      ) : null}
      {showEven && more && boostAvailable ? (
        <View style={{ borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)', paddingTop: 10, gap: 4 }}>
          <Pressable onPress={() => setBoost(!boost)} accessibilityRole="switch" accessibilityLabel={`${ct(VOLUME_TEXT.boostName)}. ${ct(VOLUME_TEXT.boostNote)}`} accessibilityState={{ checked: boost }} aria-checked={boost}
            style={({ pressed }) => [{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10 }, pressed && { opacity: 0.85 }]}>
            <View style={{ width: 44, height: 26, borderRadius: radius.round, padding: 3, backgroundColor: boost ? t.accent : 'rgba(255,255,255,0.2)', alignItems: boost ? 'flex-end' : 'flex-start' }}>
              <View style={{ width: 20, height: 20, borderRadius: radius.round, backgroundColor: boost ? t.onAccent : t.onNavy }} />
            </View>
            <Text style={[typo('label', boostName), { color: t.onNavy, flex: 1 }]}>{boostName}</Text>
          </Pressable>
          <Text style={[typo('small', ct(VOLUME_TEXT.boostNote)), { color: t.onNavySub }]}>{ct(VOLUME_TEXT.boostNote)}</Text>
          {boost && item && boostState === 'blocked' ? <Text testID="boost-blocked" style={[typo('small', ct(VOLUME_TEXT.boostBlocked)), { color: t.onNavy }]}>{ct(VOLUME_TEXT.boostBlocked)}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

// The panel inside a bar at the bottom of the screen (mini player, Reader and Pothi audio bars): never taller than the
// room it has, scrolling inside it on a short screen (a phone on its side) instead of running off the top.
export function BoundedVolumePanel({ room }: { room?: number }) {
  const { height } = useWindowDimensions();
  const max = Math.max(160, room ?? height * 0.55);
  // On a short screen the panel scrolls: the scroll bar stays visible so it is plain there is more below.
  return (
    <View style={{ maxHeight: max }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 4 }} keyboardShouldPersistTaps="handled" nestedScrollEnabled persistentScrollbar showsVerticalScrollIndicator>
        <VolumePanel />
      </ScrollView>
    </View>
  );
}

// One line about the recording playing now, so nobody reads "Even volume on" as "this one was adjusted".
export type LoudnessInfo = { state: 'measured'; lufs: number; target: number } | { state: 'not-measured' | 'asking' | 'unavailable' | 'n/a' };
// tr: the app language (useChrome); English as written without it.
export function evenNoteFor(l: LoudnessInfo, on: boolean, gain: number, full: boolean, tr: Tr = sameTr) {
  if (!on) return tr('Off: this recording plays at its own level.');
  if (!full) return tr('Not applied on this browser: it ignores volume settings.');
  if (l.state === 'n/a') return tr('Only Library recordings are measured. This one plays at its own level.');
  if (l.state === 'asking') return tr('Checking this recording…');
  if (l.state === 'unavailable') return tr('Its numbers could not be fetched (offline or no answer), so it plays at its own level.');
  if (l.state !== 'measured') return tr('This recording has not been measured yet, so it plays at its own level.');
  const lv = `${l.lufs.toFixed(1)} LUFS`;
  if (Math.round(gain * 100) < 100) return tr('Measured at {lv}: turned down to {pct}% to match the others ({target} LUFS).', { lv, pct: Math.round(gain * 100), target: l.target });
  if (l.lufs < l.target) return tr('Measured at {lv}: quieter than the others ({target} LUFS). It cannot be made louder here.', { lv, target: l.target });
  return tr('Measured at {lv}: already at the common level.', { lv });
}

const EMBED_LIMIT: Record<EmbedWho, string> = {
  YouTube: "On iPhone and iPad a video does not follow this volume: use the phone's side buttons. Mute works.",
  SoundCloud: "On iPhone and iPad, SoundCloud's player ignores volume set by an app: use its own controls or the phone's side buttons.",
};

// The same Volume for a provider's official embedded player (YouTube, SoundCloud) on a cream screen: a navy box with
// the button and, when open, the panel without Even volume (an embedded player is not measured).
export function EmbedVolume({ who }: { who: EmbedWho }) {
  const t = useTheme();
  const ct = useChrome();
  const { volumeSupport } = useListen();
  const [open, setOpen] = useState(false);
  const support = embedSupportOf(who, Platform.OS, volumeSupport);
  // SoundCloud is a name: it stays as written inside the words.
  const video = who === 'YouTube'; // the app's own words say "video" (owner, 31 Dec 2026)
  const line = video ? ct('Sets the volume of this video.') : support === 'none' ? ct("{who}'s player has its own volume here.", { who }) : ct("Sets {who}'s own player volume.", { who });
  return (
    <View testID={`embed-volume-${who}`} style={{ marginTop: 10, padding: 8, borderRadius: radius.card, backgroundColor: t.navy }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <VolumeButton open={open} onPress={() => setOpen(!open)} support={support} />
        <Text style={[typo('small', line), { color: t.onNavySub, flex: 1 }]}>{line}</Text>
      </View>
      {open ? <VolumePanel showEven={false} support={support} limitText={EMBED_LIMIT[who]}
        note={video ? ct("The volume can also be changed in the video itself. Not your phone's volume.") : ct("Uses {who}'s own volume control. The volume inside {who}'s player can still be changed there. Not your phone's volume.", { who })} /> : null}
    </View>
  );
}

// 0-100 for an embedded player, from the app's Volume (src/amritvela/logic.ts embedVolume).
export function useEmbedVolume(who: EmbedWho) {
  const { appVolume, muted, volumeSupport } = useListen();
  const sup = embedSupportOf(who, Platform.OS, volumeSupport);
  return embedVolume({ level: appVolume, muted, support: sup === 'full' ? 'full' : 'mute-only' });
}
