// Job 102: hands the feat_inapp_links switch and the player to openLink / playMedia (src/links/open.ts). Draws nothing.
import { useEffect, useRef } from 'react';
import { useGlobalSearchParams, usePathname } from 'expo-router';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { setInAppLinks, setLinkPlayer } from './linkState';
import { pageAddress } from '@/listen/home';
import { setInPagePlay } from '@/inpage/store';

export function LinksBridge() {
  const { on } = useContent();
  const { play } = useListen();
  const enabled = on('inapp_links');
  useEffect(() => { setInAppLinks(enabled); return () => setInAppLinks(false); }, [enabled]);
  const inPage = on('inpage_play');
  useEffect(() => { setInPagePlay(inPage); return () => setInPagePlay(false); }, [inPage]);
  // The page a link was tapped on, so Open player and Continue listening come back to it (src/listen/home.ts).
  const here = useRef('');
  here.current = pageAddress(usePathname(), useGlobalSearchParams());
  useEffect(() => { setLinkPlayer((it) => play({ ...it, home: here.current })); return () => setLinkPlayer(null); }, [play]);
  return null;
}

