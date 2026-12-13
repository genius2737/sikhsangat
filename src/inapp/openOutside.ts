// The ONE place feat_inapp_external_player may send the person to another site, and only from the secondary button
// labelled "Open on SoundCloud" / "Open on SikhNet" that appears after a track cannot play inside the app.
// The address must be https on SoundCloud or SikhNet; it opens with no opener and no referrer.
import { Linking, Platform } from 'react-native';

import { mayOpenOutside } from './logic';
export function openOutside(url: string): boolean {
  if (!mayOpenOutside(url)) return false;
  if (Platform.OS === 'web') { window.open(url, '_blank', 'noopener,noreferrer'); return true; }
  Linking.openURL(url).catch(() => {});
  return true;
}
