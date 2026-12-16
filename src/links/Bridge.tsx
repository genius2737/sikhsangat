// Job 102: hands the feat_inapp_links switch and the player to openLink / playMedia (src/links/open.ts). Draws nothing.
import { useEffect } from 'react';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { setInAppLinks, setLinkPlayer } from './linkState';
import { setInPagePlay } from '@/inpage/store';

export function LinksBridge() {
  const { on } = useContent();
  const { play } = useListen();
  const enabled = on('inapp_links');
  useEffect(() => { setInAppLinks(enabled); return () => setInAppLinks(false); }, [enabled]);
  const inPage = on('inpage_play');
  useEffect(() => { setInPagePlay(inPage); return () => setInPagePlay(false); }, [inPage]);
  useEffect(() => { setLinkPlayer(play); return () => setLinkPlayer(null); }, [play]);
  return null;
}

