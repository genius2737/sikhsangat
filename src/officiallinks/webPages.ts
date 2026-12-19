// feat_web_hide_pages (off by default), website only: whether a link row stays listed. A row the website can neither
// play nor show (src/inpage/logic.ts webDeadEnd) is left out; everything else, and every row in the phone app, stays.
// Shared by the link lists (OfficialLinks) and Search, so a search never leads to a row its own list has left out.
import { useCallback } from 'react';
import { Platform } from 'react-native';
import { useContent } from '@/content';
import { framedOnWeb, webDeadEnd } from '@/inpage/logic';
import { tapAction, type LinkRow } from './logic';

export function useKeepOnWeb(): (r: LinkRow) => boolean {
  const { on, content } = useContent();
  const hide = on('web_hide_pages');
  const sikhnetLinks = on('sikhnet_links');
  const ownPlayerScreen = content.config.feat_inapp_external_player === 'on';
  return useCallback((r: LinkRow) => !hide
    || !webDeadEnd(Platform.OS, r.url, { plays: tapAction(r) !== 'open', framed: framedOnWeb(r.url, { sikhnetLinks, ownPlayerScreen }) }),
  [hide, sikhnetLinks, ownPlayerScreen]);
}
