// Settings for background affirmations (feat_affirm_everywhere). Every choice is saved on the phone at once.
import React, { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, Screen, SectionTitle, type, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useOnboarding } from '@/onboarding/store';
import { Choice, Help, Label, Toggle } from '@/affirmations/components';
import { PLACES, SCREEN_GROUPS, SIZES, SIZE_PX, SPEEDS, STRENGTH, STRENGTHS, categoriesOf, everySeconds, perHour, planFor, statusOf, STATUS_TEXT, type ScreenGroup } from '@/affirmations/everywhere';
import { useChrome } from '@/chrome/useChrome';
import { EDIT } from '@/affirmations/editText';
import { THEME_TEXT } from '@/affirmations/strings';
import type { ThemeId } from '@/affirmations/logic';
import { listChoices } from '@/affirmations/listChoices';
import { setEverywhere, useBackgroundLines, useEverywhere } from '@/affirmations/everywhereStore';
import { TEXT, t3 } from '@/affirmations/everywhereText';
import OverOtherApps from '@/affirmations/OverOtherApps';
import OnOffSwitch from '@/affirmations/OnOffSwitch';
import { native } from '@/affirmations/bgvoiceNative';
import { StateNote } from '@/page/parts';
import { Fold } from '@/reader/Fold';
import { Dropdown } from '@/dropdown/Dropdown';
import { HomeButton } from '@/page/WayOn';
import { EmptySaved } from '@/art';

export default function BackgroundAffirmations() {
  const t = useTheme();
  const ct = useChrome();
  const { on, content } = useContent();
  const lang = useOnboarding().saved.lang;
  const p = useEverywhere();
  const [asking, setAsking] = useState(false);
  const editOn = on('affirm_edit');
  const { own, lines, pool, lists } = useBackgroundLines(p);
  const plan = planFor(p.speed, p.intervalSec);
  const L = (x: Parameters<typeof t3>[0]) => t3(x, lang);
  const enabled = on('affirm_everywhere');
  const allDaySwitch = Platform.OS === 'android' && !!native && on('bg_voice');

  const turnOn = (v: boolean) => {
    if (!v) { setAsking(false); setEverywhere({ on: false }); return; }
    if (p.noticeAccepted) setEverywhere({ on: true, paused: false });
    else setAsking(true);
  };
  const toggleGroup = (g: ScreenGroup) =>
    setEverywhere({ excluded: p.excluded.includes(g) ? p.excluded.filter((x) => x !== g) : [...p.excluded, g] });

  return (
    <>
      <Stack.Screen options={{ title: L(TEXT.title) }} />
      <Screen>
        {!enabled ? <StateNote art={EmptySaved} body={L(TEXT.off)}><HomeButton /></StateNote> : (
          <>
            <Text style={[typo('body', L(TEXT.intro)), { color: t.ink }]}>{L(TEXT.intro)}</Text>
            {/* In the Android app the one On/Off runs the words all day, over other apps too; elsewhere this switch is for this app only. */}
            {allDaySwitch ? <OnOffSwitch /> : <Toggle label={L(TEXT.on)} value={p.on} onChange={turnOn} />}
            <Help>{ct(STATUS_TEXT[statusOf(p, pool.length, '/affirmations/background')])}</Help>
            {asking && !p.on ? (
              <Card tone="sand">
                <Text accessibilityRole="header" style={[typo('bodyStrong', L(TEXT.noticeTitle)), { color: t.ink }]}>{L(TEXT.noticeTitle)}</Text>
                <Text style={[typo('body', L(TEXT.notice)), { color: t.ink, marginTop: 4 }]}>{L(TEXT.notice)}</Text>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
                  <Button title={L(TEXT.accept)} onPress={() => { setEverywhere({ noticeAccepted: true, on: true, paused: false }); setAsking(false); }} />
                  <Button title={L(TEXT.cancel)} tone="ghost" onPress={() => setAsking(false)} />
                </View>
              </Card>
            ) : null}
            {/* Nothing to pause while the words are off. */}
            {p.on || allDaySwitch ? <Toggle label={L(TEXT.pause)} detail={L(TEXT.pauseHelp)} value={p.paused} onChange={(v) => setEverywhere({ paused: v })} /> : null}
            {p.on && !p.paused && pool.length ? (
              <Card tone="sand">
                <Text accessibilityRole="header" style={[typo('bodyStrong', L(EDIT.active)), { color: t.ink }]}>
                  {`${L(EDIT.active)} - ${L(EDIT.showing)} ${pool.length} ${L(EDIT.messages)}, ${L(EDIT.every)} ${everySeconds(plan)} ${L(EDIT.seconds)}`}
                </Text>
                <Text style={[typo('body', `${perHour(plan)} ${L(EDIT.perHour)}`), { color: t.ink, marginTop: 4 }]}>{`${perHour(plan)} ${L(EDIT.perHour)}`}</Text>
                {allDaySwitch ? null : <View style={{ marginTop: 10, alignSelf: 'flex-start' }}><Button title={L(EDIT.stop)} icon="stop" onPress={() => setEverywhere({ on: false })} /></View>}
              </Card>
            ) : null}
            {!pool.length ? <Help>{L(own ? EDIT.noneOn : TEXT.noLines)}</Help> : null}
            {editOn ? (
              <>
                <SectionTitle title={L(EDIT.source)} />
                <Dropdown label={L(EDIT.source)} value={p.list} choices={listChoices(lists, lang).map(([value, label]) => ({ value, label }))} onChange={(v) => setEverywhere({ list: v })} />
              </>
            ) : null}

            <SectionTitle title={L(TEXT.speed)} />
            <Choice label={L(TEXT.speed)} value={p.intervalSec === null ? p.speed : ('' as typeof p.speed)} options={SPEEDS.map((s) => [s, L(TEXT.speeds[s])])} onChange={(s) => setEverywhere({ speed: s, intervalSec: null })} />
            <Help>{L(TEXT.speedHelp)}</Help>
            {editOn ? (
              <>
                <SectionTitle title={L(EDIT.position)} />
                <Choice label={L(EDIT.position)} value={p.place} options={PLACES.map((x) => [x, L(EDIT.places[x])] as [typeof x, string])} onChange={(v) => setEverywhere({ place: v })} />
                <SectionTitle title={L(EDIT.size)} />
                <Choice label={L(EDIT.size)} value={p.size} options={SIZES.map((x) => [SIZE_PX[x], L(EDIT.sizes[x])] as [number, string])} onChange={(v) => setEverywhere({ size: v })} />
                <SectionTitle title={L(EDIT.strength)} />
                <Choice label={L(EDIT.strength)} value={p.opacity} options={STRENGTHS.map((x) => [STRENGTH[x], L(EDIT.strengths[x])] as [number, string])} onChange={(v) => setEverywhere({ opacity: v })} />
                <Help>{L(EDIT.strengthHelp)}</Help>
              </>
            ) : null}
            <OverOtherApps showStartLink={on('bg_voice')} />

            {!own && categoriesOf(lines).length > 1 ? (
              <>
                <Label>{L(TEXT.list)}</Label>
                <Choice label={L(TEXT.list)} value={p.category}
                  options={[['all', L(TEXT.all)], ...categoriesOf(lines).map((c) => [c, c in THEME_TEXT ? ct(THEME_TEXT[c as ThemeId].label) : c] as [string, string])]}
                  onChange={(c) => setEverywhere({ category: c })} />
              </>
            ) : null}

            <View style={{ height: 24 }} />
            <Fold label={L(TEXT.where)}>
            <Help>{L(TEXT.whereHelp)}</Help>
            {editOn ? <><SectionTitle title={L(EDIT.permTitle)} /><Help>{L(EDIT.perm)}</Help></> : null}
            <SectionTitle title={L(TEXT.exclude)} />
            {SCREEN_GROUPS.map((g) => (
              <Toggle key={g} label={L(TEXT.groups[g])} value={p.excluded.includes(g)} onChange={() => toggleGroup(g)} />
            ))}
            </Fold>
          </>
        )}
      </Screen>
    </>
  );
}
