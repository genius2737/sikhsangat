// A page whose code is loaded the first time it is opened (H1): on the website it is a file of its own, not part of the script
// that every opening waits for; on a phone it is in the app already. The route file in app/ stays, with the same address:
//   export default lazyPage(() => import('@/learn/allPages').then((m) => m.level));
// Every page of one part is loaded from the part's single allPages.ts, so the part is one file. A file for each page would
// have the build put what they share back into the first script. The other screens that are not opened every day: ./areas.
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useNavigation } from 'expo-router';
import { Card, Screen } from '@/ui';
import { useChrome, useHeaderTitle } from '@/chrome/useChrome';
import { lazy, onItsWay } from '@/offline/lazy';
import { StateNote } from './parts';

export const SAY_LOADING_MS = 250; // a page that is there at once never flashes "Loading"

type Load<P> = () => React.ComponentType<P> | Promise<React.ComponentType<P>>;

// What a page or a piece needs while its file is on its way. On a phone ./areas hands the part over at once, so it is there
// in the first drawing, as before.
function lazyView<P extends object>(load: Load<P>, piece = false) {
  const page = lazy<React.ComponentType<P>>(async () => load());
  const atOnce = () => { if (Platform.OS === 'web') return undefined; const p = load(); return onItsWay(p) ? undefined : p; };
  return function useLazyView() {
    const [Page, setPage] = useState<React.ComponentType<P> | undefined>(() => page.now() ?? atOnce());
    const [slow, setSlow] = useState(false);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
      if (Page) return;
      let live = true;
      setFailed(false);
      const timer = setTimeout(() => setSlow(true), SAY_LOADING_MS);
      page.get().then((p) => { if (live) setPage(() => p); }, () => { if (live) setFailed(true); });
      return () => { live = false; clearTimeout(timer); };
    }, [Page, attempt]);
    // On the website a page can also be missing because a newer version was put up since this one was opened: with internet,
    // Try again reads the same address anew, which brings the new version. A piece first asks once more by itself: what is
    // playing goes on.
    const again = () => { if (Platform.OS === 'web' && navigator.onLine !== false && (!piece || attempt > 0)) window.location.reload(); else setAttempt((n) => n + 1); };
    return { Page, slow, failed, again };
  };
}

// The top bar's name while a page waits. When the page comes it goes back to the app's name (app/_layout.tsx), which the page
// then replaces with its own, or leaves, as one does that is switched off.
function WaitingName({ name }: { name: string }) {
  const bar = useNavigation();
  const appName = useHeaderTitle()('Sangat Saathi');
  useLayoutEffect(() => { bar.setOptions({ title: name }); return () => bar.setOptions({ title: appName }); }, [bar, name, appName]);
  return null;
}

// `title`: the page's name in the top bar while it waits, for a page that app/_layout.tsx gives no name.
export function lazyPage(load: Load<object>, title?: string): React.ComponentType {
  const useLazyView = lazyView(load);
  return function LazyPage() {
    const ct = useChrome();
    const { Page, slow, failed, again } = useLazyView();
    if (Page) return <Page />;
    return (
      <Screen>
        {title ? <WaitingName name={ct(title)} /> : null}
        {failed ? <StateNote kind="offline" body={ct('This page could not be loaded. Check your internet and try again.')} action={ct('Try again')} onAction={again} />
          : slow ? <StateNote kind="loading" body={ct('Loading')} /> : null}
      </Screen>
    );
  };
}

// The same for a piece of a screen that is there from the start (the words of a recording under the player). The screen
// around it draws at once and works; `quiet`: nothing is said while it loads, for a piece that may have nothing to show.
export function lazyPiece<P extends object>(load: Load<P>, quiet = false): React.ComponentType<P> {
  const useLazyView = lazyView(load, true);
  return function LazyPiece(props: P) {
    const ct = useChrome();
    const { Page, slow, failed, again } = useLazyView();
    if (Page) return <Page {...props} />;
    // On a card of its own: the piece may stand on the navy player card, where the page's text colours cannot be read.
    return failed ? <Card style={{ marginTop: 12 }}><StateNote kind="offline" body={ct('This part could not be loaded. Check your internet and try again.')} action={ct('Try again')} onAction={again} /></Card>
      : slow && !quiet ? <Card style={{ marginTop: 12 }}><StateNote kind="loading" body={ct('Loading')} /></Card> : null;
  };
}
