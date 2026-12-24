// Open karaoke (feat_karaoke_library): in the player card of a Library track that has word or line timing, a button to
// open the karaoke screen, from the Listen tab, the Kirtan library or anywhere the player card shows. Not shown on the
// karaoke screen itself, nor for tracks with no timing. Says when the timing is not verified.
import React from 'react';
import { Text } from 'react-native';
import { router, usePathname } from 'expo-router';
import { Button, type, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useKirtanLines, useWords } from './hooks';
import { NOT_VERIFIED_LABEL, OPEN_KARAOKE, canOpenKaraoke } from './karaokeLabel';
import { KARAOKE_SCREEN } from './logic';
import { DEBUG } from '@/debug';
import { useChrome } from '@/chrome/useChrome';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

export default function OpenKaraoke() {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  const { item } = useListen();
  const path = usePathname();
  const enabled = on('karaoke_library') && (on('library') || on('kirtan_library')) && item?.kind === 'library';
  const words = useWords(enabled && item ? item.id : null);
  const lines = useKirtanLines(enabled && item ? item.id : null);
  if (!enabled || path === KARAOKE_SCREEN || !canOpenKaraoke(words, lines)) return null;
  const verified = !!words && words.verified;
  return (
    <>
      <Button title={ct(OPEN_KARAOKE)} tone="ghost" icon="mic-outline" onPress={() => router.navigate(KARAOKE_SCREEN)} style={{ marginTop: 12 }} />
      {(DEBUG && !hideDev) && !verified ? <Text style={[typo('small', NOT_VERIFIED_LABEL), { color: t.onNavySub, marginTop: 6 }]}>{NOT_VERIFIED_LABEL}</Text> : null}
    </>
  );
}
