// Google's keyless map answers only inside a frame ("must be used in an iframe", seen 26 Dec 2026), so a phone's WebView
// loads this small page of our own, which holds the frame and says when it loaded or could not be reached. Its own rules
// (the CSP) let nothing else in, and the frame has the shared sandbox: no popups, no top navigation. Pure, so Node can test it (maps.test.mjs).
import { FRAME_REFERRER, FRAME_SANDBOX, GOOGLE_MAP_SRC, isGoogleMapEmbed } from '../links/embed.ts';

export const GOOGLE_LOAD_MS = 20000;
export const GOOGLE_REACH = 'https://www.google.com/generate_204'; // an empty answer, asked with nothing in it

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function googlePage(url: string, title: string): string {
  if (!isGoogleMapEmbed(url)) return '';
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src ${GOOGLE_REACH}; frame-src ${GOOGLE_MAP_SRC}">
<style>html,body,iframe{margin:0;padding:0;border:0;width:100%;height:100%;display:block;overflow:hidden}</style></head><body>
<script>function say(m){try{window.ReactNativeWebView.postMessage(m)}catch(e){}}
fetch('${GOOGLE_REACH}',{mode:'no-cors',cache:'no-store',credentials:'omit'}).catch(function(){say('failed')});</script>
<iframe title="${attr(title)}" src="${attr(url)}" onload="say('loaded')" sandbox="${FRAME_SANDBOX}" referrerpolicy="${FRAME_REFERRER}" allowfullscreen></iframe></body></html>`;
}
