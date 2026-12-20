// feat_web_hide_pages (always on since 19 Dec 2026), website only: whether a link row stays listed. A row the website can neither
// play nor show (src/inpage/logic.ts webDeadEnd) is left out; everything else, and every row in the phone app, stays.
// Shared by the link lists (OfficialLinks) and Search, so a search never leads to a row its own list has left out.
import { isDeadHere } from '@/links/useWebDead';
import { useCallback } from 'react';
import { Platform } from 'react-native';
import { useContent } from '@/content';
import { webDeadEnd } from '@/inpage/logic';
import { useSavedPages } from '@/savedpages/store';
import { tapAction, type LinkRow } from './logic';

// A page with a saved copy (src/savedpages) stays listed: the app's own reader shows it on the website too.
export function useKeepOnWeb(): (r: LinkRow) => boolean {
  const { on } = useContent();
  const hide = on('web_hide_pages');
  // A row whose page the app keeps a saved copy of, or opens as its own screen, stays (isDeadHere, 20 Dec 2026). has: the
  // list of saved pages, so the rows are worked out again when it arrives.
  const { has } = useSavedPages();
  return useCallback((r: LinkRow) => !hide
    || !webDeadEnd(Platform.OS, r.url, { plays: tapAction(r) !== 'open', saved: has(r.url) })
    || !isDeadHere(r.url),
  [hide, has]);
}
