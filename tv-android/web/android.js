// Android TV only: links the TV web app (tv/app) to the Android wrapper (MainActivity.Bridge, "SSAndroid").
// sync-web.ps1 copies this file into the APK's assets and loads it before the app's own scripts. It adds no feature:
//   window.close()                  -> leaves the app (the web app calls this for Back on its home screen)
//   navigator.wakeLock.request()    -> keeps the TV screen on during a session (the web app's own wake lock call)
(function () {
  var A = window.SSAndroid;
  if (!A) return;
  window.close = function () { A.exit(); };
  var held = 0;
  function sentinel() {
    var s = {
      type: 'screen', released: false,
      release: function () {
        if (!s.released) { s.released = true; held = Math.max(0, held - 1); if (!held) A.keepScreenOn(false); }
        return Promise.resolve();
      }
    };
    return s;
  }
  var wakeLock = {
    request: function () { held++; A.keepScreenOn(true); return Promise.resolve(sentinel()); }
  };
  try { Object.defineProperty(navigator, 'wakeLock', { value: wakeLock, configurable: true }); } catch (e) { /* keep the WebView's own */ }
})();
