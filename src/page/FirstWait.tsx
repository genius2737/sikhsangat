// Around every screen of the root stack (app/_layout.tsx screenLayout): a page opened by its own address, on a first opening
// with a slow server, no longer keeps the splash up. It draws at once when it can, and otherwise waits here, inside the app,
// with its name and Back in the top bar (the rules: ./waitRules.ts). With a saved copy of the settings nothing waits.
import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { Screen } from '@/ui';
import { starterOn, useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { SAY_LOADING_MS } from './LazyPage';
import { StateNote } from './parts';
import { HomeButton } from './WayOn';
import { firstView, ruleOf } from './waitRules';

export function FirstWait({ route, id, children }: { route: string; id?: unknown; children: React.ReactNode }) {
  const { on, word, lists, content } = useContent();
  const rule = ruleOf(route);
  // The short first answer says what is on before the page's own rows are here: until they are, a page goes by the starter settings.
  const view = firstView(rule, { word, lists, on: word === 'in' ? on : starterOn, row: !!rule?.row && content[rule.row].some((r) => r?.id === id) });
  if (view === 'draw') return <>{children}</>;
  return <Waiting title={rule?.title} failed={view === 'failed'} />;
}

// memo: naming the page in the top bar draws the stack again, and this with it, which would name it again without end.
const Waiting = React.memo(function Waiting({ title, failed }: { title?: string; failed: boolean }) {
  const ct = useChrome();
  const { refresh } = useContent();
  const [slow, setSlow] = useState(false);
  const [trying, setTrying] = useState(false);
  useEffect(() => { const h = setTimeout(() => setSlow(true), SAY_LOADING_MS); return () => clearTimeout(h); }, []);
  const again = () => { setTrying(true); refresh().finally(() => setTrying(false)); };
  return (
    <Screen>
      {title ? <Stack.Screen options={{ title: ct(title) }} /> : null}
      {failed && !trying ? (
        <StateNote kind="offline" body={ct('This page could not be loaded. Check your internet and try again.')} action={ct('Try again')} onAction={again}><HomeButton /></StateNote>
      ) : slow ? <StateNote kind="loading" body={ct('Loading')} /> : null}
    </Screen>
  );
});
