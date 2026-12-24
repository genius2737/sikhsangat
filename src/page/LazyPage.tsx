// A page whose code is loaded the first time it is opened (H1): on the website it is a file of its own, not part of the script
// that every opening waits for; on a phone it is in the app already. The route file in app/ stays, with the same address:
//   export default lazyPage(() => import('@/learn/allPages').then((m) => m.level));
// Every page of one part is loaded from the part's single allPages.ts, so the part is one file. A file for each page would
// have the build put what they share back into the first script.
import React, { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { Screen } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { lazy } from '@/offline/lazy';
import { StateNote } from './parts';

export const SAY_LOADING_MS = 250; // a page that is there at once never flashes "Loading"

export function lazyPage(load: () => Promise<React.ComponentType>): React.ComponentType {
  const page = lazy<React.ComponentType>(load);
  return function LazyPage() {
    const ct = useChrome();
    const [Page, setPage] = useState<React.ComponentType | undefined>(() => page.now());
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
    if (Page) return <Page />;
    // On the website a page can also be missing because a newer version was put up since this one was opened: with internet,
    // Try again reads the same address anew, which brings the new version.
    const again = () => { if (Platform.OS === 'web' && navigator.onLine !== false) window.location.reload(); else setAttempt((n) => n + 1); };
    return (
      <Screen>
        {failed ? <StateNote kind="offline" body={ct('This page could not be loaded. Check your internet and try again.')} action={ct('Try again')} onAction={again} />
          : slow ? <StateNote kind="loading" body={ct('Loading')} /> : null}
      </Screen>
    );
  };
}
