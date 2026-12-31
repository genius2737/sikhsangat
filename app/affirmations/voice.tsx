// Background voice settings (feat_bg_voice): the same nine sections as a side menu on a wide screen and as a list of sections
// on a phone. Every choice is saved on the phone at once. Nothing starts until the person presses Start.
import React, { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { Stack } from 'expo-router';
import * as Speech from 'expo-speech';
import { Button, Card, Screen, SectionTitle, fonts, type, typo, useTheme } from '@/ui';
import { radius } from '@/theme';
import { Icon } from '@/art/Icon';
import { useContent } from '@/content';
import { TextBox } from '@/keyboard/Keyboard';
import { useOnboarding } from '@/onboarding/store';
import { Choice, Help, Label, RoundButton, Toggle } from '@/affirmations/components';
import {
  BAND, COLOURS, INTERVAL_RANGE, PLACES, SIZE_RANGE, CAPS, clampInterval, clampOpacity, clampSize, colourFor, categoriesOf,
} from '@/affirmations/everywhere';
import { setEverywhere, useBackgroundLines, useEverywhere } from '@/affirmations/everywhereStore';
import { TEXT } from '@/affirmations/everywhereText';
import { EDIT } from '@/affirmations/editText';
import { listChoices } from '@/affirmations/listChoices';
import { Dropdown } from '@/dropdown/Dropdown';
import {
  BATTERY_STOPS, LOUDS, RATE, VOLUME, VOICE_SPEEDS, capsFor, clampMix, clampVoiceVolume, effectiveVolume, hhmm, isBehind, loudHere, perHour, shownForMs,
} from '@/affirmations/bgvoice';
import { setBgVoice, silentAt, useBgVoice, useSession, useSilentNow, voiceEvent } from '@/affirmations/bgvoiceStore';
import { A } from '@/affirmations/allDayText';
import { CAN_SILENT_LINE } from '@/silent/make';
import { useSilentTest } from '@/silent/useSilentTest';
import { SoundBars } from '@/silent/Bars';
import { AboutSilent, useSilentWarning } from '@/silent/Warning';
import { ASK_BATTERY, native, openPermission, readPermissions, permissionKeys, type PermState } from '@/affirmations/bgvoiceNative';
import { V, helpLines, statusText, t3 } from '@/affirmations/bgvoiceText';
import { useAffirmations } from '@/affirmations/storage';
import { recordingId } from '@/affirmations/logic';
import { langOf, speaks, voiceForText } from '@/affirmations/speak';
import { useVoices } from '@/affirmations/voices';
import { VoiceNote } from '@/affirmations/VoiceNote';
import { useLineLang } from '@/affirmations/useLineLang';
import { lineFace } from '@/affirmations/face';
import { THEME_TEXT } from '@/affirmations/strings';
import type { ThemeId } from '@/affirmations/logic';
import { useChrome } from '@/chrome/useChrome';
import { useDark } from '@/store';
import OverOtherApps from '@/affirmations/OverOtherApps';
import OnOffSwitch from '@/affirmations/OnOffSwitch';
import { StateNote } from '@/page/parts';
import { HomeButton } from '@/page/WayOn';
import { EmptySaved } from '@/art';

type SectionId = 'start' | 'lines' | 'position' | 'look' | 'interval' | 'voice' | 'mixer' | 'guide' | 'allday';
const SECTION_IDS: SectionId[] = ['start', 'lines', 'position', 'look', 'interval', 'voice', 'mixer', 'guide', 'allday'];
const WIDE = 760;
const os = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';

// A number with minus and plus buttons (44 px or more), read out to screen readers.
function Stepper({ label, text, onMinus, onPlus, minusLabel, plusLabel, atMin, atMax }: {
  label: string; text: string; onMinus: () => void; onPlus: () => void; minusLabel: string; plusLabel: string; atMin?: boolean; atMax?: boolean;
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }} accessibilityLabel={`${label} ${text}`}>
      <RoundButton icon="remove-circle-outline" label={`${minusLabel}: ${label}`} disabled={atMin} onPress={onMinus} />
      <Text style={[typo('bodyStrong', text), { color: t.ink, minWidth: 72, textAlign: 'center' }]} accessibilityLiveRegion="polite">{text}</Text>
      <RoundButton icon="add-circle-outline" label={`${plusLabel}: ${label}`} disabled={atMax} onPress={onPlus} />
    </View>
  );
}

export default function BackgroundVoiceSettings() {
  const t = useTheme();
  const dark = useDark();
  const { on } = useContent();
  const lang = useOnboarding().saved.lang;
  const L = (x: Parameters<typeof t3>[0]) => t3(x, lang);
  const ev = useEverywhere();
  const kept = useBgVoice();
  const vp = { ...kept, loud: loudHere(kept.loud, CAN_SILENT_LINE) };
  const silentNow = useSilentNow();
  const session = useSession();
  const { prefs: aff, recordings } = useAffirmations();
  const wide = useWindowDimensions().width >= WIDE;
  const [open, setOpen] = useState<SectionId | null>(null);
  const [search, setSearch] = useState('');
  const [testing, setTesting] = useState(false);
  const test = useSilentTest();
  const warn = useSilentWarning('line');
  const [perms, setPerms] = useState<PermState | null>(null);

  const enabled = on('bg_voice') && on('affirm_everywhere');
  const voices = useVoices(enabled);
  const say = useLineLang();
  const ct = useChrome();
  const caps = capsFor(os, !!native);
  const { own, lines, listed, pool, lists } = useBackgroundLines(ev);
  const gapSec = ev.intervalSec ?? clampInterval(10);
  const ownCount = pool.filter((l) => recordings[recordingId(l)]).length;
  const section: SectionId = open ?? 'start';
  const refreshPerms = useCallback(() => setPerms(readPermissions()), []);

  useEffect(() => { refreshPerms(); }, [refreshPerms, open]);
  useEffect(() => () => { Speech.stop().catch(() => {}); }, []);

  if (!enabled) {
    return (
      <>
        <Stack.Screen options={{ title: L(V.title) }} />
        <Screen><StateNote art={EmptySaved} body={L(V.off)}><HomeButton /></StateNote></Screen>
      </>
    );
  }

  // The test line is said by the voice that would read the lines of this page.
  const sample = V.sampleLine[say], by = voiceForText(sample, voices, vp.voiceId);
  const testVoice = () => {
    if (!by) return;
    Speech.stop().catch(() => {});
    setTesting(true);
    if (vp.loud === 'silent') {
      // The silent sound itself, with its bars; never the voice aloud.
      test.say(sample, by.voice, RATE[vp.speed], () => setTesting(false));
      return;
    }
    Speech.speak(sample, {
      volume: effectiveVolume(vp), rate: RATE[vp.speed], voice: by.voice || undefined, language: by.language,
      onDone: () => setTesting(false), onStopped: () => setTesting(false), onError: () => setTesting(false),
    });
  };

  const shownMs = shownForMs(gapSec);
  const shownText = `${(shownMs / 1000).toFixed(1)} s`;
  // Only voices that can read these lines. For English lines on a phone without an English voice: all of them, as before.
  const langs = Array.from(new Set(pool.length ? pool.map((l) => langOf(l.text)) : [say]));
  const fits = (voices ?? []).filter((v) => langs.some((g) => speaks(v, g)));
  const voiceList = (fits.length || langs.some((g) => g !== 'en') ? fits : voices ?? []).slice(0, 30);
  const toRead = pool.filter((l) => vp.source !== 'mine' || !recordings[recordingId(l)]).map((l) => l.text);
  const shownLines = listed.filter((l) => !search.trim() || l.text.toLowerCase().includes(search.trim().toLowerCase())).slice(0, 100);

  // What is running, and when it is paused why, with Play. Off is the switch above it.
  const running = statusText(pool.length, gapSec, vp.voiceOn, lang);
  const why = L(session.why === 'other' ? V.pausedOther : V.pausedPlain);
  const runState = (
    <View style={{ gap: 8 }}>
      <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', running), { color: t.ink }]}>{running}</Text>
      {session.running && vp.voiceOn && vp.loud === 'silent' ? <SoundBars levels={silentNow?.levels ?? ''} at={() => silentAt(silentNow)} label={L(V.bars)} /> : null}
      {vp.voiceOn && toRead.length ? <VoiceNote texts={toRead} /> : null}
      {session.paused ? (
        <>
          <Text accessibilityLiveRegion="polite" style={[typo('body', why), { color: t.ink }]}>{why}</Text>
          <View style={{ alignSelf: 'flex-start' }}><Button title={L(V.play)} onPress={() => voiceEvent('play')} /></View>
        </>
      ) : null}
    </View>
  );

  // ----- the sections -----
  const sectionBody = (id: SectionId) => {
    switch (id) {
      case 'start':
        return (
          <>
            <Text style={[typo('body', L(V.intro)), { color: t.ink }]}>{L(V.intro)}</Text>
            {/* The one On/Off (with the photosensitivity notice before the first On); Turn off in the notification is the same Off. */}
            <OnOffSwitch />
            {session.running ? runState : null}
            {session.running && session.waiting ? <Text style={[typo('body', L(V.waitingSchedule)), { color: t.ink }]}>{L(V.waitingSchedule)}</Text> : null}
            {caps.minimise ? <Toggle label={L(V.minimise)} value={vp.minimiseOnStart} onChange={(v) => setBgVoice({ minimiseOnStart: v })} /> : null}
            <Help>{L(os === 'android' ? V.screenOffAndroid : os === 'ios' ? V.screenOffIos : V.screenOffWeb)}</Help>
            <OverOtherApps />
          </>
        );
      case 'lines': {
        const cats = categoriesOf(lines);
        return (
          <>
            <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', `${L(V.selected)}: ${pool.length}`), { color: t.ink }]}>{`${L(V.selected)}: ${pool.length}`}</Text>
            {on('affirm_edit') ? (
              <>
                <Dropdown label={L(EDIT.source)} value={ev.list} choices={listChoices(lists, lang).map(([value, label]) => ({ value, label }))} onChange={(v) => setEverywhere({ list: v })} />
              </>
            ) : null}
            {!own && cats.length > 1 ? (
              <Choice label={L(TEXT.list)} value={ev.category} options={[['all', L(TEXT.all)], ...cats.map((c) => [c, c in THEME_TEXT ? ct(THEME_TEXT[c as ThemeId].label) : c] as [string, string])]} onChange={(c) => setEverywhere({ category: c })} />
            ) : null}
            {!lines.length ? <Help>{L(V.noLines)}</Help> : (
              <>
                <TextBox value={search} onChangeText={setSearch} placeholder={L(V.searchLines)} accessibilityLabel={L(V.searchLines)} placeholderTextColor={t.sub}
                  style={[type.body, { color: t.ink, borderWidth: 1, borderColor: t.line, borderRadius: radius.control, paddingHorizontal: 12, minHeight: 48 }]} />
                {!shownLines.length ? <Help>{L(V.noMatch)}</Help> : shownLines.map((l) => (
                  <Toggle key={l.id} label={l.text} value={!ev.unticked.includes(l.id)}
                    onChange={(v) => setEverywhere({ unticked: v ? ev.unticked.filter((x) => x !== l.id) : [...ev.unticked, l.id] })} />
                ))}
              </>
            )}
          </>
        );
      }
      case 'position':
        return (
          <>
            <Help>{L(V.positionHelp)}</Help>
            <View accessible accessibilityLabel={L(V.sections.position)} style={{ alignSelf: 'flex-start', width: 120, height: 200, borderRadius: radius.tile, borderWidth: 2, borderColor: t.line, backgroundColor: t.card, overflow: 'hidden' }}>
              {(() => {
                const [from, span] = BAND[ev.place];
                return <View style={{ position: 'absolute', left: 10, right: 10, top: `${from}%`, height: `${span}%`, borderRadius: radius.control, backgroundColor: t.accent, opacity: 0.35 }} />;
              })()}
            </View>
            <Choice label={L(V.sections.position)} value={ev.place} options={PLACES.map((p) => [p, L(EDIT.places[p])])} onChange={(p) => setEverywhere({ place: p })} />
          </>
        );
      case 'look': {
        const op = clampOpacity(ev.opacity);
        const sz = clampSize(ev.size);
        return (
          <>
            <Label>{L(V.preview)}</Label>
            <View accessible accessibilityLabel={`${L(V.preview)}: ${L(V.sampleLine)}`} style={{ padding: 20, borderRadius: radius.control, backgroundColor: t.card, borderWidth: 1, borderColor: t.line }}>
              <Text style={{ color: colourFor(ev.colour, dark), opacity: Math.max(op, 0.6), ...lineFace(L(V.sampleLine), sz, { face: fonts.body, line: 1.9 }) }}>{L(V.sampleLine)}</Text>
            </View>
            <Label>{L(V.size)}</Label>
            <Stepper label={L(V.size)} text={`${sz}`} minusLabel={L(V.smaller)} plusLabel={L(V.bigger)} atMin={sz <= SIZE_RANGE.min} atMax={sz >= SIZE_RANGE.max}
              onMinus={() => setEverywhere({ size: sz - 2 })} onPlus={() => setEverywhere({ size: sz + 2 })} />
            <Label>{L(V.colour)}</Label>
            <Choice label={L(V.colour)} value={ev.colour} options={COLOURS.map((c) => [c, L(V.colours[c])])} onChange={(c) => setEverywhere({ colour: c })} />
            <Label>{L(V.transparency)}</Label>
            <Stepper label={L(V.transparency)} text={`${Math.round(op * 100)}%`} minusLabel={L(V.fainter)} plusLabel={L(V.clearer)} atMin={op <= 0.04} atMax={op >= CAPS.maxOpacity}
              onMinus={() => setEverywhere({ opacity: Math.max(0.04, op - 0.02) })} onPlus={() => setEverywhere({ opacity: Math.min(CAPS.maxOpacity, op + 0.02) })} />
            <Help>{L(V.transparencyHelp)}</Help>
          </>
        );
      }
      case 'interval':
        return (
          <>
            <Label>{L(V.everyN)}</Label>
            <Stepper label={L(V.everyN)} text={`${gapSec} ${L(V.secondsUnit)}`} minusLabel={L(V.shorter)} plusLabel={L(V.longer)} atMin={gapSec <= INTERVAL_RANGE.min} atMax={gapSec >= INTERVAL_RANGE.max}
              onMinus={() => setEverywhere({ intervalSec: clampInterval(gapSec - (gapSec > 60 ? 10 : 1)) })} onPlus={() => setEverywhere({ intervalSec: clampInterval(gapSec + (gapSec >= 60 ? 10 : 1)) })} />
            <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', `${perHour(gapSec)} ${L(V.perHour)}`), { color: t.ink }]}>{`${perHour(gapSec)} ${L(V.perHour)}`}</Text>
            <Text style={[typo('body', `${L(V.shownFor)} ${shownText}`), { color: t.ink }]}>{`${L(V.shownFor)} ${shownText}`}</Text>
            <Help>{L(V.shownForFloor)}</Help>
          </>
        );
      case 'voice':
        return (
          <>
            <Toggle label={L(V.enableVoice)} value={vp.voiceOn} onChange={(v) => setBgVoice({ voiceOn: v })} />
            <Label>{L(V.loud)}</Label>
            <Choice label={L(V.loud)} value={vp.loud} options={LOUDS.filter((x) => x !== 'silent' || CAN_SILENT_LINE).map((x) => [x, L(V.louds[x])])} onChange={(x) => { const go = () => setBgVoice(x === 'heard' ? { loud: x } : { loud: x, voiceOn: true }); if (x === 'silent') warn.before(go); else go(); }} />
            {isBehind(vp) ? <Help>{L(V.behindNote)}</Help> : null}
            {vp.loud === 'silent' ? <><Help>{L(V.silentWhat)}</Help><AboutSilent onPress={warn.read} /></> : null}
            {warn.sheet}
            <Label>{L(V.voiceSource)}</Label>
            <Choice label={L(V.voiceSource)} value={vp.source} options={[['device', L(wide ? V.sources.device : V.sources.phone)], ['mine', L(V.sources.mine)]]} onChange={(s) => setBgVoice({ source: s })} />
            <Help>{vp.source === 'device' ? L(V.computerVoiceNote) : `${L(V.mineNote)} ${ownCount}/${pool.length}`}</Help>
            {vp.source === 'device' ? (
              voices && !voices.length ? <Help>{L(V.noSpeech)}</Help> : !voiceList.length ? null : (
                <>
                  <Label>{L(V.chooseVoice)}</Label>
                  <Choice label={L(V.chooseVoice)} value={voiceList.some((v) => v.identifier === vp.voiceId) ? vp.voiceId : ''} options={[['', L(V.defaultVoice)], ...voiceList.map((v) => [v.identifier, `${v.name} (${v.language})`] as [string, string])]} onChange={(id) => setBgVoice({ voiceId: id })} />
                </>
              )
            ) : null}
            {vp.voiceOn && toRead.length && voices?.length ? <VoiceNote texts={toRead} /> : null}
            <Label>{L(V.voiceSpeed)}</Label>
            <Choice label={L(V.voiceSpeed)} value={vp.speed} options={VOICE_SPEEDS.map((s) => [s, L(V.speeds[s])])} onChange={(s) => setBgVoice({ speed: s })} />
            {testing && vp.loud === 'silent' ? <SoundBars levels={test.levels} at={test.at} label={L(V.bars)} /> : null}
            <Button title={testing ? L(V.testing) : L(V.testVoice)} tone="ghost" onPress={testVoice} disabled={testing || !by || (voices !== null && !voices.length)} />
          </>
        );
      case 'mixer': {
        const pct = (v: number) => `${Math.round(v * 100)}%`;
        return (
          <>
            <Label>{L(V.mixVoice)}</Label>
            <Stepper label={L(V.mixVoice)} text={pct(vp.volume)} minusLabel={L(V.quieter)} plusLabel={L(V.louder)} atMin={vp.volume <= VOLUME.min} atMax={vp.volume >= VOLUME.max}
              onMinus={() => setBgVoice({ volume: clampVoiceVolume(vp.volume - VOLUME.step) })} onPlus={() => setBgVoice({ volume: clampVoiceVolume(vp.volume + VOLUME.step) })} />
            <Label>{L(V.mixOwn)}</Label>
            <Stepper label={L(V.mixOwn)} text={pct(vp.ownVolume)} minusLabel={L(V.quieter)} plusLabel={L(V.louder)} atMin={vp.ownVolume <= 0} atMax={vp.ownVolume >= 1}
              onMinus={() => setBgVoice({ ownVolume: clampMix(vp.ownVolume - 0.1, 1) })} onPlus={() => setBgVoice({ ownVolume: clampMix(vp.ownVolume + 0.1, 1) })} />
            <Label>{L(V.mixBg)}</Label>
            {aff.bg ? (
              <Stepper label={L(V.mixBg)} text={pct(vp.bgSoundVolume)} minusLabel={L(V.quieter)} plusLabel={L(V.louder)} atMin={vp.bgSoundVolume <= 0} atMax={vp.bgSoundVolume >= 1}
                onMinus={() => setBgVoice({ bgSoundVolume: clampMix(vp.bgSoundVolume - 0.1, 0.3) })} onPlus={() => setBgVoice({ bgSoundVolume: clampMix(vp.bgSoundVolume + 0.1, 0.3) })} />
            ) : <Help>{L(V.mixBgNone)}</Help>}
            <Help>{L(isBehind(vp) ? V.behindNote : V.duckNote)}</Help>
            {os !== 'android' && !isBehind(vp) ? <Help>{L(V.otherAppsNote)}</Help> : null}
          </>
        );
      }
      case 'guide':
        return <>{helpLines(lang).map((h, i) => <Text key={i} style={[typo('body', h), { color: t.ink, marginBottom: 8 }]}>{h}</Text>)}</>;
      case 'allday': {
        const a = vp.allDay;
        const setAll = (c: Partial<typeof a>) => setBgVoice({ allDay: { ...a, ...c } });
        if (os === 'web') return <><Text style={[typo('body', L(V.webAllDay)), { color: t.ink }]}>{L(V.webAllDay)}</Text></>;
        if (os === 'ios') return <><Text style={[typo('body', L(V.iosAllDay)), { color: t.ink }]}>{L(V.iosAllDay)}</Text></>;
        if (!native) return <><Text style={[typo('body', L(V.androidNoNative)), { color: t.ink }]}>{L(V.androidNoNative)}</Text></>;
        const keys = permissionKeys();
        const step = (m: number, d: number) => (((m + d) % 1440) + 1440) % 1440;
        return (
          <>
            <Text style={[typo('body', L(V.allDayIntro)), { color: t.ink }]}>{L(V.allDayIntro)}</Text>
            <Card tone="sand"><Text accessibilityLiveRegion="polite" style={[typo('body', L(V.batteryWarn)), { color: t.ink }]}>{L(V.batteryWarn)}</Text></Card>
            <Toggle label={L(V.allDayOn)} value={a.on} onChange={(v) => setAll({ on: v, warningSeen: true })} />
            <SectionTitle title={L(V.permsTitle)} />
            {keys.map((k) => {
              const ok = perms ? perms[k] : false;
              // Battery is the phone's own setting for the app, not a permission this build asks for (plugins/withBgVoice.js).
              const setting = k === 'battery' && !ASK_BATTERY;
              const now = `${L(V.perms[k].name)}: ${L(setting ? (ok ? V.batteryFree : V.batteryLimited) : ok ? V.granted : V.denied)}`;
              const why = L(setting && !ok ? A.batteryHow : V.perms[k].why);
              return (
                <Card key={k}>
                  <Text style={[typo('bodyStrong', now), { color: t.ink }]}>{now}</Text>
                  <Text style={[typo('body', why), { color: t.ink, marginTop: 4 }]}>{why}</Text>
                  {!ok && !setting ? <View style={{ marginTop: 10 }}><Button title={L(V.openSettings)} tone="ghost" onPress={() => openPermission(k)} /></View> : null}
                </Card>
              );
            })}
            <Button title={L(V.recheck)} tone="ghost" onPress={refreshPerms} />
            <SectionTitle title={L(V.scheduleTitle)} />
            <Toggle label={L(V.scheduleOn)} value={a.schedule.on} onChange={(v) => setAll({ schedule: { ...a.schedule, on: v } })} />
            {a.schedule.on ? (
              <>
                <Button title={L(V.nightPreset)} tone="ghost" onPress={() => setAll({ schedule: { on: true, start: 21 * 60, end: 6 * 60 } })} />
                <Label>{L(V.from)}</Label>
                <Stepper label={L(V.from)} text={hhmm(a.schedule.start)} minusLabel={L(V.earlier)} plusLabel={L(V.later)}
                  onMinus={() => setAll({ schedule: { ...a.schedule, start: step(a.schedule.start, -30) } })} onPlus={() => setAll({ schedule: { ...a.schedule, start: step(a.schedule.start, 30) } })} />
                <Label>{L(V.to)}</Label>
                <Stepper label={L(V.to)} text={hhmm(a.schedule.end)} minusLabel={L(V.earlier)} plusLabel={L(V.later)}
                  onMinus={() => setAll({ schedule: { ...a.schedule, end: step(a.schedule.end, -30) } })} onPlus={() => setAll({ schedule: { ...a.schedule, end: step(a.schedule.end, 30) } })} />
              </>
            ) : null}
            <Label>{L(V.stopBelow)}</Label>
            <Choice label={L(V.stopBelow)} value={a.stopBelow} options={BATTERY_STOPS.map((n) => [n, n === 0 ? L(V.noBatteryStop) : `${n}%`] as [number, string])} onChange={(n) => setAll({ stopBelow: n })} />
          </>
        );
      }
    }
  };

  const ids = SECTION_IDS;
  const title = (id: SectionId) => L(V.sections[id]);

  return (
    <>
      <Stack.Screen options={{ title: L(V.title) }} />
      {/* A section starts at its top, not where the list of sections was scrolled to. */}
      <Screen key={wide ? 'wide' : open ?? 'list'}>
        {wide ? (
          <View style={{ flexDirection: 'row', gap: 24, alignItems: 'flex-start' }}>
            <View accessibilityRole="tablist" style={{ width: 200, gap: 6 }}>
              {ids.map((id) => (
                <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: section === id }} aria-selected={section === id} accessibilityLabel={title(id)} onPress={() => setOpen(id)}
                  style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.control, backgroundColor: section === id ? t.card : 'transparent', borderWidth: 1, borderColor: section === id ? t.line : 'transparent' }}>
                  <Text style={[typo(section === id ? 'bodyStrong' : 'body', title(id)), { color: t.ink }]}>{title(id)}</Text>
                </Pressable>
              ))}
            </View>
            <View style={{ flex: 1, gap: 12 }}>
              <Text accessibilityRole="header" style={[typo('title', title(section)), { color: t.ink }]}>{title(section)}</Text>
              {sectionBody(section)}
            </View>
          </View>
        ) : open === null ? (
          <View style={{ gap: 8 }}>
            <OnOffSwitch />
            {session.running ? runState : null}
            <Text accessibilityRole="header" style={[typo('title', L(V.menu)), { color: t.ink }]}>{L(V.menu)}</Text>
            {ids.map((id) => (
              <Pressable key={id} accessibilityRole="button" accessibilityLabel={title(id)} onPress={() => setOpen(id)}
                style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, borderRadius: radius.control, backgroundColor: t.card, borderWidth: 1, borderColor: t.line }}>
                <Text style={[typo('bodyStrong', title(id)), { color: t.ink, flex: 1 }]}>{title(id)}</Text>
                <Icon name="chevron-forward" size={18} color={t.sub} />
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            <Button title={L(V.back)} tone="ghost" onPress={() => setOpen(null)} accessibilityLabel={L(V.back)} />
            <Text accessibilityRole="header" style={[typo('title', title(open)), { color: t.ink }]}>{title(open)}</Text>
            {sectionBody(open)}
          </View>
        )}
      </Screen>
    </>
  );
}
