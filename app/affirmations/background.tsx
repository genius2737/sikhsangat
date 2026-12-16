// Settings for background affirmations (feat_affirm_everywhere). Every choice is saved on the phone at once.
import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, Screen, SectionTitle, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useOnboarding } from '@/onboarding/store';
import { Choice, Help, Label, Toggle } from '@/affirmations/components';
import { PLACES, SCREEN_GROUPS, SIZES, SPEEDS, STRENGTHS, categoriesOf, cleanRows, cleanUserLines, everySeconds, parseChoice, perHour, planFor, type ScreenGroup } from '@/affirmations/everywhere';
import { EDIT } from '@/affirmations/editText';
import { THEMES, linesFor as playerLines } from '@/affirmations/logic';
import { WORDS } from '@/affirmations/words';
import { THEME_TEXT } from '@/affirmations/strings';
import { useAffirmations } from '@/affirmations/storage';
import { setEverywhere, useEverywhere } from '@/affirmations/everywhereStore';
import { TEXT, t3 } from '@/affirmations/everywhereText';

export default function BackgroundAffirmations() {
  const t = useTheme();
  const { on, content } = useContent();
  const lang = useOnboarding().saved.lang;
  const p = useEverywhere();
  const [asking, setAsking] = useState(false);
  const mine = useAffirmations();
  const editOn = on('affirm_edit');
  const choice = parseChoice(p.list);
  const own = editOn && choice.kind !== 'owner';
  const lines = useMemo(() => {
    if (!own) return cleanRows((content as any).affirm_lines);
    const source = choice.kind === 'theme' ? { kind: 'theme' as const, theme: choice.theme as any } : { kind: 'list' as const, id: (choice as any).id as string };
    return cleanUserLines(playerLines(source, WORDS, mine.lists));
  }, [content, own, p.list, mine.lists]);
  const plan = planFor(p.speed, p.strength);
  const listOptions: [string, string][] = [
    ['', L3t(EDIT.ownerList)],
    ...THEMES.map((th) => [`theme:${th}`, `${L3t(EDIT.readyPrefix)}: ${THEME_TEXT[th].label}`] as [string, string]),
    ...mine.lists.filter((l) => !l.base).map((l) => [`list:${l.id}`, l.name] as [string, string]),
  ];
  function L3t(x: Parameters<typeof t3>[0]) { return t3(x, lang); }
  const L = L3t;
  const enabled = on('affirm_everywhere');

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
        {!enabled ? <Text accessibilityRole="text" style={[type.body, { color: t.ink }]}>{L(TEXT.off)}</Text> : (
          <>
            <Text style={[type.body, { color: t.ink }]}>{L(TEXT.intro)}</Text>
            <Toggle label={L(TEXT.on)} value={p.on} onChange={turnOn} />
            {asking && !p.on ? (
              <Card tone="sand">
                <Text accessibilityRole="header" style={[type.bodyStrong, { color: t.ink }]}>{L(TEXT.noticeTitle)}</Text>
                <Text style={[type.body, { color: t.ink, marginTop: 4 }]}>{L(TEXT.notice)}</Text>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
                  <Button title={L(TEXT.accept)} onPress={() => { setEverywhere({ noticeAccepted: true, on: true, paused: false }); setAsking(false); }} />
                  <Button title={L(TEXT.cancel)} tone="ghost" onPress={() => setAsking(false)} />
                </View>
              </Card>
            ) : null}
            <Toggle label={L(TEXT.pause)} detail={L(TEXT.pauseHelp)} value={p.paused} onChange={(v) => setEverywhere({ paused: v })} />
            {p.on && !p.paused && lines.length ? (
              <Card tone="sand">
                <Text accessibilityRole="header" style={[type.bodyStrong, { color: t.ink }]}>
                  {`${L(EDIT.active)} - ${L(EDIT.showing)} ${lines.length} ${L(EDIT.messages)}, ${L(EDIT.every)} ${everySeconds(plan)} ${L(EDIT.seconds)}`}
                </Text>
                <Text style={[type.body, { color: t.ink, marginTop: 4 }]}>{`${perHour(plan)} ${L(EDIT.perHour)}`}</Text>
                <View style={{ marginTop: 10, alignSelf: 'flex-start' }}><Button title={L(EDIT.stop)} icon="stop" onPress={() => setEverywhere({ on: false })} /></View>
              </Card>
            ) : null}
            {!lines.length ? <Help>{L(own ? EDIT.noneOn : TEXT.noLines)}</Help> : null}
            {editOn ? (
              <>
                <SectionTitle title={L(EDIT.source)} />
                <Choice label={L(EDIT.source)} value={p.list} options={listOptions} onChange={(v) => setEverywhere({ list: v })} />
              </>
            ) : null}

            <SectionTitle title={L(TEXT.speed)} />
            <Choice label={L(TEXT.speed)} value={p.speed} options={SPEEDS.map((s) => [s, L(TEXT.speeds[s])])} onChange={(s) => setEverywhere({ speed: s })} />
            <Help>{L(TEXT.speedHelp)}</Help>
            {editOn ? (
              <>
                <SectionTitle title={L(EDIT.position)} />
                <Choice label={L(EDIT.position)} value={p.place} options={PLACES.map((x) => [x, L(EDIT.places[x])] as [typeof x, string])} onChange={(v) => setEverywhere({ place: v })} />
                <SectionTitle title={L(EDIT.size)} />
                <Choice label={L(EDIT.size)} value={p.size} options={SIZES.map((x) => [x, L(EDIT.sizes[x])] as [typeof x, string])} onChange={(v) => setEverywhere({ size: v })} />
                <SectionTitle title={L(EDIT.strength)} />
                <Choice label={L(EDIT.strength)} value={p.strength} options={STRENGTHS.map((x) => [x, L(EDIT.strengths[x])] as [typeof x, string])} onChange={(v) => setEverywhere({ strength: v })} />
                <Help>{L(EDIT.strengthHelp)}</Help>
                <SectionTitle title={L(EDIT.permTitle)} />
                <Help>{L(EDIT.perm)}</Help>
              </>
            ) : null}

            {!own && categoriesOf(lines).length > 1 ? (
              <>
                <Label>{L(TEXT.list)}</Label>
                <Choice label={L(TEXT.list)} value={p.category}
                  options={[['all', L(TEXT.all)], ...categoriesOf(lines).map((c) => [c, c] as [string, string])]}
                  onChange={(c) => setEverywhere({ category: c })} />
              </>
            ) : null}

            <SectionTitle title={L(TEXT.exclude)} />
            {SCREEN_GROUPS.map((g) => (
              <Toggle key={g} label={L(TEXT.groups[g])} value={p.excluded.includes(g)} onChange={() => toggleGroup(g)} />
            ))}

            <SectionTitle title={L(TEXT.over)} />
            <Toggle label={L(TEXT.over)} value={p.overReader} onChange={(v) => setEverywhere({ overReader: v })} />
            <Help>{L(TEXT.overHelp)}</Help>
          </>
        )}
      </Screen>
    </>
  );
}
