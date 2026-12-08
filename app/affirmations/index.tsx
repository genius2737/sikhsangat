// Subliminal Affirmation (Chardi Kala): pick a theme or one of your own lists, and it plays short, kind words one at a time.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, IconChip, ListGroup, ListItem, P, Screen, SectionTitle, type, useIconText, useTheme, type IconName } from '@/ui';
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
  const it = useIconText();
  const { on } = useContent();
  const st = useAffirmations();
  if (!on('affirmations')) return <AffOff />;
  const ready = st.prefs.noteSeen;
  return (
    <>
      <Stack.Screen options={{ title: S.title }} />
      <Screen>
        <Text style={[type.overline, { color: it }]}>{S.subtitle.toUpperCase()}</Text>
        <P muted style={{ marginTop: 4, marginBottom: 12 }}>{S.intro}</P>
        {!ready ? <FirstNote /> : null}

        <SectionTitle title={S.themes} />
        {/* The themes are greyed until the note is read: say why. */}
        {!ready ? <P muted>{S.startAfterNote}</P> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
          {THEMES.map((th) => (
            <View key={th} style={{ width: '48%', borderRadius: 20, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, overflow: 'hidden' }}>
              <Pressable
                onPress={() => startPlaying({ kind: 'theme', theme: th })}
                disabled={!ready}
                accessibilityRole="button"
                accessibilityLabel={`${S.start}: ${THEME_TEXT[th].label}. ${THEME_TEXT[th].detail}`}
                accessibilityState={{ disabled: !ready }}
                style={({ pressed }) => ({ padding: 16, minHeight: 120, opacity: !ready ? 0.5 : pressed ? 0.85 : 1 })}
              >
                <IconChip icon={ICONS[th]} tone={th === 'sleep' || th === 'calm' ? 'mint' : 'sand'} />
                <Text style={[type.heading, { color: t.ink, marginTop: 10 }]}>{THEME_TEXT[th].label}</Text>
                <Text style={[type.small, { color: t.sub }]}>{THEME_TEXT[th].detail}</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push({ pathname: '/affirmations/list', params: { theme: th } })}
                accessibilityRole="button"
                accessibilityLabel={`${S.open}: ${THEME_TEXT[th].label}`}
                style={({ pressed }) => ({ minHeight: 44, borderTopWidth: 1, borderTopColor: t.line, paddingHorizontal: 16, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
              >
                <Text style={[type.small, { color: t.ink }]}>{S.open} · {S.lines(COUNTS[th])}</Text>
              </Pressable>
            </View>
          ))}
        </View>

        <SectionTitle title={S.myLists} action={S.edit} onAction={() => router.push('/affirmations/lists')} />
        {st.lists.length ? (
          <ListGroup>
            {st.lists.map((l) => (
              <ListItem key={l.id} icon="list" label={l.name} detail={S.lines(l.items.length)}
                onPress={() => (ready && l.items.length ? startPlaying({ kind: 'list', id: l.id }) : router.push({ pathname: '/affirmations/list', params: { id: l.id } }))} />
            ))}
          </ListGroup>
        ) : (
          <Button title={S.newList} icon="add" tone="ghost" onPress={() => router.push('/affirmations/lists')} />
        )}

        <SectionTitle title={S.soundAndLook} />
        <ListGroup>
          <ListItem icon="options" label={S.soundAndLook} detail={`${S.voice}, ${S.bgSound.toLowerCase()}, ${S.colours.toLowerCase()}, ${S.reminder.toLowerCase()}`} href="/affirmations/settings" />
        </ListGroup>
      </Screen>
    </>
  );
}
