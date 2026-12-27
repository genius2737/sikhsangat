// Subliminal Affirmation (Chardi Kala): pick a theme or one of your own lists, and it plays short, kind words one at a time.
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, IconChip, ListGroup, ListItem, MIN_TOUCH, P, Screen, SectionTitle, raised, space, type, typo, useTheme, type IconName } from '@/ui';
import { Icon } from '@/art/Icon';
import { useContent } from '@/content';
import { useTextScale } from '@/display/lines';
import { LARGE_TEXT } from '@/display/logic';
import { THEMES, countByTheme, type Source, type ThemeId } from '@/affirmations/logic';
import { WORDS } from '@/affirmations/words';
import { update, useAffirmations } from '@/affirmations/storage';
import { AffOff, FirstNote } from '@/affirmations/components';
import { S as EN } from '@/affirmations/strings';
import { useAffText } from '@/affirmations/useText';
import { useChrome, useHeaderTitle } from '@/chrome/useChrome';
import { useAffLayout } from '@/affirmations/layout';
import ComputerCard from '@/affirmations/ComputerCard';

const ICONS: Record<ThemeId, IconName> = {
  calm: 'leaf', confidence: 'star', gratitude: 'heart', health: 'walk', focus: 'eye', sleep: 'moon', courage: 'flame',
};
const COUNTS = countByTheme(WORDS);

// "Start: Calm" really starts (L10): the player plays as it opens.
const startPlaying = (source: Source) => { update((s) => ({ ...s, source })); router.push({ pathname: '/affirmations/play', params: { start: '1' } }); };

export default function Affirmations() {
  const t = useTheme();
  const { S, THEME_TEXT } = useAffText();
  const tr = useHeaderTitle();
  const ct = useChrome();
  const { on } = useContent();
  const st = useAffirmations();
  const layout = useAffLayout();
  const under = useTextScale() >= LARGE_TEXT; // no room side by side: the theme, and "See and change" under it
  if (!on('affirmations')) return <AffOff />;
  const ready = st.prefs.noteSeen;
  const own = st.lists.filter((l) => !l.base).map((l) => (
    <ListItem key={l.id} icon="list" label={l.name} detail={S.lines(l.items.length)}
      onPress={() => (ready && l.items.length ? startPlaying({ kind: 'list', id: l.id }) : router.push({ pathname: '/affirmations/list', params: { id: l.id } }))} />
  ));
  return (
    <>
      <Stack.Screen options={{ title: tr(EN.title) }} />
      <Screen>
        <Text accessibilityRole="header" style={[typo('title', S.subtitle), { color: t.ink }]}>{S.subtitle}</Text>
        <P muted style={{ marginTop: 4, marginBottom: 12 }}>{S.intro}</P>
        {/* On a computer: Start for the small window over other programs, and the Windows program; on a phone one line about it. */}
        <ComputerCard />
        {!ready ? <FirstNote /> : null}

        <SectionTitle title={S.themes} />
        {/* The themes are greyed until the note is read: say why. */}
        {!ready ? <P muted>{S.startAfterNote}</P> : null}
        {/* Affirmations layout (feat_affirm_layout): the themes on one paper card, a round icon seat by each. */}
        <View style={layout ? [raised(t), { paddingHorizontal: space.lg }] : undefined}>
          {THEMES.map((th, i) => (
            <View key={th} style={{ flexDirection: under ? 'column' : 'row', alignItems: 'stretch', borderBottomWidth: layout && i === THEMES.length - 1 ? 0 : 1, borderBottomColor: t.line }}>
              <Pressable
                onPress={() => startPlaying({ kind: 'theme', theme: th })}
                disabled={!ready}
                accessibilityRole="button"
                accessibilityLabel={`${S.start}: ${THEME_TEXT[th].label}. ${THEME_TEXT[th].detail}`}
                accessibilityState={{ disabled: !ready }}
                style={({ pressed }) => ({ ...(under ? null : { flex: 1 }), flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, paddingVertical: 12, opacity: !ready ? 0.5 : pressed ? 0.85 : 1 })}
              >
                {layout ? <IconChip icon={ICONS[th]} size={44} /> : <Icon name={ICONS[th]} size={24} color={t.icon} />}
                <View style={{ flex: 1 }}>
                  <Text style={[typo('heading', THEME_TEXT[th].label), { color: t.ink }]}>{THEME_TEXT[th].label}</Text>
                  <Text style={[typo('small', THEME_TEXT[th].detail), { color: t.sub }]}>{THEME_TEXT[th].detail}</Text>
                </View>
              </Pressable>
              <Pressable
                onPress={() => router.push({ pathname: '/affirmations/list', params: { theme: th } })}
                accessibilityRole="button"
                accessibilityLabel={`${on('affirm_edit') ? S.openEdit : S.open}: ${THEME_TEXT[th].label}`}
                style={({ pressed }) => ({ minWidth: 96, minHeight: MIN_TOUCH, paddingLeft: under ? 58 : 12, alignItems: under ? 'flex-start' : 'flex-end', justifyContent: 'center', opacity: pressed ? 0.6 : 1,
                  ...(layout && !under ? { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: t.line, marginVertical: space.md } : null) })}
              >
                <Text style={[typo('label', on('affirm_edit') ? S.openEdit : S.open), { color: t.ink }]}>{on('affirm_edit') ? S.openEdit : S.open}</Text>
                <Text style={[typo('small', S.lines(on("affirm_edit") && st.lists.find((l) => l.base === th) ? st.lists.find((l) => l.base === th)!.items.filter((i) => !i.off).length : COUNTS[th])), { color: t.sub }]}>{S.lines(on("affirm_edit") && st.lists.find((l) => l.base === th) ? st.lists.find((l) => l.base === th)!.items.filter((i) => !i.off).length : COUNTS[th])}</Text>
              </Pressable>
            </View>
          ))}
        </View>

        <SectionTitle title={S.myLists} action={own.length ? S.edit : undefined} onAction={() => router.push('/affirmations/lists')} />
        {layout ? (
          // One card: your lists, then New list as its last row (always there, not only before the first list is made).
          <ListGroup>
            {own}
            <ListItem icon="add" label={S.newList} onPress={() => router.push('/affirmations/lists')} />
          </ListGroup>
        ) : own.length ? <ListGroup>{own}</ListGroup> : null}
        {/* A new list is always one tap away, not only before the first one is made. */}
        {!layout ? <Button title={S.newList} icon="add" tone="ghost" onPress={() => router.push('/affirmations/lists')} style={{ marginTop: 8, alignSelf: 'flex-start' }} /> : null}

        <View style={{ height: 24 }} />
        <ListGroup>
          <ListItem icon="options" label={S.soundAndLook} detail={ct('{voice}, background sound, colours, daily reminder', { voice: S.voice })} href="/affirmations/settings" />
        </ListGroup>
      </Screen>
    </>
  );
}
