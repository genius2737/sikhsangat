// Settings for background affirmations (feat_affirm_everywhere). Every choice is saved on the phone at once.
import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, Screen, SectionTitle, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useOnboarding } from '@/onboarding/store';
import { Choice, Help, Label, Toggle } from '@/affirmations/components';
import { SCREEN_GROUPS, SPEEDS, categoriesOf, cleanRows, type ScreenGroup } from '@/affirmations/everywhere';
import { setEverywhere, useEverywhere } from '@/affirmations/everywhereStore';
import { TEXT, t3 } from '@/affirmations/everywhereText';

export default function BackgroundAffirmations() {
  const t = useTheme();
  const { on, content } = useContent();
  const lang = useOnboarding().saved.lang;
  const p = useEverywhere();
  const [asking, setAsking] = useState(false);
  const lines = useMemo(() => cleanRows((content as any).affirm_lines), [content]);
  const L = (x: Parameters<typeof t3>[0]) => t3(x, lang);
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
            {!lines.length ? <Help>{L(TEXT.noLines)}</Help> : null}

            <SectionTitle title={L(TEXT.speed)} />
            <Choice label={L(TEXT.speed)} value={p.speed} options={SPEEDS.map((s) => [s, L(TEXT.speeds[s])])} onChange={(s) => setEverywhere({ speed: s })} />
            <Help>{L(TEXT.speedHelp)}</Help>

            {categoriesOf(lines).length > 1 ? (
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
