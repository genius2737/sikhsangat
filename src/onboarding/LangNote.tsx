// Under the language buttons, while a language that was just chosen is being read in (the website loads the words of
// Punjabi and Hindi when they are first needed). The page is still in English then, and so are these two lines: once the
// words are there the page turns and the note is gone.
import React from 'react';
import { View } from 'react-native';
import { P } from '@/ui';
import { LANG_NAMES } from './logic';
import { useOnboarding } from './store';

export function LangNote() {
  const { waiting, late } = useOnboarding();
  if (!waiting) return null;
  return (
    <View accessibilityLiveRegion="polite">
      <P muted style={{ marginBottom: 8 }}>{late ? `${LANG_NAMES[waiting]} could not be loaded yet. Check your internet: the app keeps trying.` : `Loading ${LANG_NAMES[waiting]}`}</P>
    </View>
  );
}
