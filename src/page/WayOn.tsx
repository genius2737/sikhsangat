// The way on from a screen that has nothing else to offer (offline audit, 22 Dec 2026; AUDIT-REPORT L5): a switched-off
// screen, or a link to something that is not there, shows its sentence and a button to Home, never only the sentence.
// The words follow the app language when feat_chrome_i18n is on (src/page/wayOnText.ts), English otherwise.
import React from 'react';
import { Stack, router } from 'expo-router';
import { Button, Screen } from '@/ui';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { useChromeLang, useHeaderTitle } from '@/chrome/useChrome';
import { StateNote } from './parts';
import { wayText } from './wayOnText';

// Back to Home: the screens above it close; when Home is not under this screen (an address opened on its own) it opens.
export const goHome = () => router.dismissTo('/');

export function HomeButton() {
  const lang = useChromeLang();
  return <Button title={wayText('home', lang)} icon="home" tone="ghost" onPress={goHome} />;
}

// A whole screen behind its feat_ switch, so an address, a saved item or an old reminder cannot open a feature whose
// tile is hidden. `title` (English) names the screen in the top bar while it is off, in the app language by the same rule
// as every other top bar name (useHeaderTitle: feat_chrome_i18n and feat_header_i18n).
// `or`: a second switch that opens it too, for a page with a part behind each.
export function FeatureGate({ flag, or, title, children }: { flag: string; or?: string; title: string; children: React.ReactNode }) {
  const { on } = useContent();
  const lang = useChromeLang();
  const tr = useHeaderTitle(); // the top bar name, as the root layout gives it (src/chrome/headerTitles.ts)
  if (on(flag) || (or && on(or))) return <>{children}</>;
  return (
    <Screen>
      <Stack.Screen options={{ title: tr(title) }} />
      <StateNote art={EmptySaved} body={wayText('off', lang)}><HomeButton /></StateNote>
    </Screen>
  );
}
