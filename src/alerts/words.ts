// What the alert switches say when nothing can be switched on here, or when a change did not go through. English; the Punjabi
// and Hindi drafts are in src/chrome/pageStrings.ts ("src/alerts").
import { Platform } from 'react-native';
import { permissionHelp } from '@/notifications';
import type { Changed } from './store';

export function whyNot(c: Changed): string {
  switch (c) {
    case 'iphone': return 'On an iPhone or iPad, first add Sangat Saathi to the Home Screen: tap Share, then Add to Home Screen. Open it from there and switch this on.';
    case 'none': return 'This browser cannot get notifications from a website. Open Sangat Saathi in Chrome, Edge or Firefox for this.';
    case 'build': return 'This copy of the phone app cannot get alerts from our server yet. The website in Chrome can.';
    case 'blocked': return Platform.OS === 'web' ? 'Notifications are blocked for this website, so no alert can reach you. Allow them in the browser’s settings for this website, then come back here.' : permissionHelp();
    case 'denied': return 'You did not allow notifications, so nothing was switched on.';
    case 'failed': return 'This could not be changed just now. Check the internet and try again.';
    default: return '';
  }
}
