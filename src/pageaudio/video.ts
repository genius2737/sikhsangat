// The phone video player's page: one <video> with the browser's controls on the theme's ink colour (bg), nothing else.
// It is made on the person's press on the video's row, so it starts (owner, 31 Dec 2026: one press, not two).
// It tells the app when the file cannot play. Plain TypeScript, so logic.test.mjs checks it under Node.
export function videoPage(url: string, bg: string): string {
  const src = String(url).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const back = /^#[0-9a-f]{3,8}$/i.test(bg) ? bg : 'black';
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:${back}}video{width:100%;height:100%;display:block;background:${back}}</style></head>
<body><video controls autoplay playsinline preload="metadata" controlsList="nodownload" src="${src}"
onerror="window.ReactNativeWebView&&window.ReactNativeWebView.postMessage('video-error')"></video></body></html>`;
}
