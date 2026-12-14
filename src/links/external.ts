// Job 102 (feat_inapp_links): the ONE place that may open a website outside the app, only on the web, only for a page
// the website cannot show inside the app, only from the button labelled "Open the website" (src/links/Viewer.web.tsx).
// Phones never come here: their viewer shows every page. The address must be a plain web address; opened with no
// opener and no referrer.
import { linkKind } from './logic';

export function openWebsite(url: string): boolean {
  if (linkKind(url) !== 'web' || typeof window === 'undefined') return false;
  window.open(url, '_blank', 'noopener,noreferrer');
  return true;
}
