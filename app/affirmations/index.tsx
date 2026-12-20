// Subliminal Affirmation (Chardi Kala): pick a theme or one of your own lists, and it plays short, kind words one at a time.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, ListGroup, ListItem, P, Screen, SectionTitle, type, useTheme, type IconName } from '@/ui';
import { Icon } from '@/art/Icon';
import { useContent } from '@/content';
import { THEMES, countByTheme, type Source, type ThemeId } from '@/affirmations/logic';
import { WORDS } from '@/affirmations/words';
import { update, useAffirmations } from '@/affirmations/storage';
import { AffOff, FirstNote } from '@/affirmations/components';
import { S, THEME_TEXT } from '@/affirmations/strings';

const ICONS: Record<ThemeId, IconName> = {
  calm: 'leaf', confidence: 'star', gratitude: 'heart', health: 'walk', focus: 'eye', sleep: 'moon', courage: 'flame',
};
const COUNTS = countByTheme(WORDS);

const startPlaying =(source: Source) => { update((s) => ({ ...s, source })); router.push('/affirmations/play'); };

export default function Affirmations() {
  const t = useTheme();
  const { on } = useContent();
  const st = useAffirmations();
  if (!on('affirmations')) return <AffOff />;
  const ready = st.prefs.noteSeen;
  return (
    <>
      <Stack.Screen options={{ title: S.title }} />
      <Screen>
        <Text accessibilityRole="header" style={[type.title, { color: t.ink }]}>{S.subtitle}</Text>
        <P muted style={{ marginTop: 4, marginBottom: 12 }}>{S.intro}</P>
        {!ready ? <FirstNote /> : null}

        <SectionTitle title={S.themes} />
        {/* The themes are greyed until the note is read: say why. */}
        {!ready ? <P muted>{S.startAfterNote}</P> : null}
        <View>
          {THEMES.map((th) => (
            <View key={th} style={{ flexDirection: 'row', alignItems: 'stretch', borderBottomWidth: 1, borderBottomColor: t.line }}>
              <Pressable
                onPress={() => startPlaying({ kind: 'theme', theme: th })}
                disabled={!ready}
                accessibilityRole="button"
                accessibilityLabel={`${S.start}: ${THEME_TEXT[th].label}. ${THEME_TEXT[th].detail}`}
                accessibilityState={{ disabled: !ready }}
                style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, paddingVertical: 12, opacity: !ready ? 0.5 : pressed ? 0.85 : 1 })}
              >
                <Icon name={ICONS[th]} size={24} color={t.icon} />
                <View style={{ flex: 1 }}>
                  <Text style={[type.heading, { color: t.ink }]}>{THEME_TEXT[th].label}</Text>
                  <Text style={[type.small, { color: t.sub }]}>{THEME_TEXT[th].detail}</Text>
                </View>
              </Pressable>
              <Pressable
                onPress={() => router.push({ pathname: '/affirmations/list', params: { theme: th } })}
                accessibilityRole="button"
                accessibilityLabel={`${on('affirm_edit') ? S.openEdit : S.open}: ${THEME_TEXT[th].label}`}
                style={({ pressed }) => ({ minWidth: 96, paddingLeft: 12, alignItems: 'flex-end', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
              >
                <Text style={[type.label, { color: t.ink }]}>{on('affirm_edit') ? S.openEdit : S.open}</Text>
                <Text style={[type.small, { color: t.sub }]}>{S.lines(on("affirm_edit") && st.lists.find((l) => l.base === th) ? st.lists.find((l) => l.base === th)!.items.filter((i) => !i.off).length : COUNTS[th])}</Text>
              </Pressable>
            </View>
          ))}
        </View>

        <SectionTitle title={S.myLists} action={S.edit} onAction={() => router.push('/affirmations/lists')} />
        {st.lists.some((l) => !l.base) ? (
          <ListGroup>
            {st.lists.filter((l) => !l.base).map((l) => (
              <ListItem key={l.id} icon="list" label={l.name} detail={S.lines(l.items.length)}
                onPress={() => (ready && l.items.length ? startPlaying({ kind: 'list', id: l.id }) : router.push({ pathname: '/affirmations/list', params: { id: l.id } }))} />
            ))}
          </ListGroup>
        ) : null}
        {/* A new list is always one tap away, not only before the first one is made. */}
        <Button title={S.newList} icon="add" tone="ghost" onPress={() => router.push('/affirmations/lists')} style={{ marginTop: 8, alignSelf: 'flex-start' }} />

        <SectionTitle title={S.soundAndLook} />
        <ListGroup>
          <ListItem icon="options" label={S.soundAndLook} detail={`${S.voice}, ${S.bgSound.toLowerCase()}, ${S.colours.toLowerCase()}, ${S.reminder.toLowerCase()}`} href="/affirmations/settings" />
        </ListGroup>
      </Screen>
    </>
  );
}
