// The props every WebView in the app spreads (owner, 19 Dec 2026: nothing may open another app or a browser). They close
// the ways out that never pass through onShouldStartLoadWithRequest:
//  - the long-press link preview and action sheet (iPhone: Open in Safari, Share): allowsLinkPreview off and the
//    page's touch callout turned off in every frame;
//  - phone numbers, addresses and dates turned into system links (iPhone: Call, Message, Maps): dataDetectorTypes none;
//  - the text-selection menu (Share, Search Web, Web search, other apps' actions): replaced by one item, Copy, which
//    copies inside the app, in the app's language.
import { useMemo } from 'react';
import * as Clipboard from 'expo-clipboard';
import { useAppLang } from '@/onboarding/store';

export const CALLOUT_OFF = "(function(){try{var s=document.createElement('style');s.textContent='*{-webkit-touch-callout:none!important}';(document.head||document.documentElement).appendChild(s);}catch(e){}})();true;";

export const COPY = { en: 'Copy', pa: 'ਕਾਪੀ ਕਰੋ', hi: 'कॉपी करें' } as Record<'en' | 'pa' | 'hi', string>;

type MenuEvent = { nativeEvent: { key?: string; selectedText?: string } };
const makeNoWayOut = (copy: string) => ({
  allowsLinkPreview: false,
  dataDetectorTypes: 'none' as const,
  menuItems: [{ label: copy, key: 'copy' }],
  onCustomMenuSelection: (e: MenuEvent) => {
    const { key, selectedText } = e.nativeEvent || {};
    if (key === 'copy' && selectedText) Clipboard.setStringAsync(String(selectedText).slice(0, 20000)).catch(() => {});
  },
  injectedJavaScriptBeforeContentLoaded: CALLOUT_OFF,
  injectedJavaScriptBeforeContentLoadedForMainFrameOnly: false,
});

export function useNoWayOut() {
  const lang = useAppLang();
  const copy = COPY[lang as 'en' | 'pa' | 'hi'] || COPY.en;
  return useMemo(() => makeNoWayOut(copy), [copy]);
}
