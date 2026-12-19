// The props every WebView in the app spreads (owner, 19 Dec 2026: nothing may open another app or a browser). They close
// the ways out that never pass through onShouldStartLoadWithRequest:
//  - the long-press link preview and action sheet (iPhone: Open in Safari, Share): allowsLinkPreview off and the
//    page's touch callout turned off in every frame;
//  - phone numbers, addresses and dates turned into system links (iPhone: Call, Message, Maps): dataDetectorTypes none;
//  - the text-selection menu (Share, Search Web, Web search, other apps' actions): replaced by one item, Copy, which
//    copies inside the app.
// Plain TypeScript apart from the clipboard, so logic tests can read CALLOUT_OFF.
import * as Clipboard from 'expo-clipboard';

export const CALLOUT_OFF = "(function(){try{var s=document.createElement('style');s.textContent='*{-webkit-touch-callout:none!important}';(document.head||document.documentElement).appendChild(s);}catch(e){}})();true;";

type MenuEvent = { nativeEvent: { key?: string; selectedText?: string } };
export const noWayOut = {
  allowsLinkPreview: false,
  dataDetectorTypes: 'none' as const,
  menuItems: [{ label: 'Copy', key: 'copy' }],
  onCustomMenuSelection: (e: MenuEvent) => {
    const { key, selectedText } = e.nativeEvent || {};
    if (key === 'copy' && selectedText) Clipboard.setStringAsync(String(selectedText).slice(0, 20000)).catch(() => {});
  },
  injectedJavaScriptBeforeContentLoaded: CALLOUT_OFF,
  injectedJavaScriptBeforeContentLoadedForMainFrameOnly: false,
};
