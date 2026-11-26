package org.sangatsaathi.tv;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.os.SystemClock;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.Callable;
import java.util.concurrent.FutureTask;
import java.util.concurrent.TimeUnit;

/**
 * Sangat Saathi TV on Android TV / Google TV: one full-screen WebView showing the TV web app (tv/app), which
 * sync-web.ps1 copies into the APK's assets. No remote code: pages load only from the bundled assets, and the only
 * network the page may use is the Sangat Saathi backend it was built with (for the TV code lists).
 *
 * The remote's keys (D-pad, OK, Back, colour and media keys) are handed to the page as keydown events with the key
 * names the web app already knows (ArrowUp, Enter, GoBack, ColorF0Red, MediaPlayPause, ...), so the page behaves
 * exactly as on LG webOS and Samsung Tizen. The page's own "exit" (window.close) and "keep the screen awake"
 * (navigator.wakeLock) calls are answered by the small bridge below (see web/android.js).
 */
public class MainActivity extends Activity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + ASSET_HOST + "/assets/tv/index.html";
    private static final String PREFS = "tv";
    private static final String PREF_TEST_API = "testApi";

    private WebView web;
    private WebViewAssetLoader assets;
    /** Origins (scheme://host:port) the page may reach besides the bundled assets: the configured backend only. */
    private final Set<String> allowedOrigins = new HashSet<>();

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (BuildConfig.DEBUG) WebView.setWebContentsDebuggingEnabled(true);

        String backend = readAsset("tv/backend.txt");
        addOrigin(backend);
        // Debug builds only: a test backend can be given when starting the app with adb, for example
        //   adb shell am start -n org.sangatsaathi.tv/.MainActivity --es api http://192.168.1.20:8080
        // It is remembered (the page keeps it too). Release builds ignore this, so no other app can redirect it.
        String testApi = null;
        if (BuildConfig.DEBUG) {
            SharedPreferences prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
            String extra = getIntent() != null ? getIntent().getStringExtra("api") : null;
            if (extra != null && originOf(extra) != null) prefs.edit().putString(PREF_TEST_API, extra.trim()).apply();
            testApi = prefs.getString(PREF_TEST_API, null);
            addOrigin(testApi);
        }

        assets = new WebViewAssetLoader.Builder()
                .setDomain(ASSET_HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#12303F"));
        web.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                 // the page keeps its settings, TV code and lists in localStorage
        s.setMediaPlaybackRequiresUserGesture(false); // the soft sound may start without a click (there is no pointer)
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);    // everything is bundled; lists are fetched fresh by the page
        if (BuildConfig.DEBUG && isHttp(testApi != null ? testApi : backend)) {
            // A plain-http test backend from an https page: allowed in debug builds only (release is https-only).
            s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        } else {
            s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        }
        web.addJavascriptInterface(new Bridge(), "SSAndroid");
        web.setWebViewClient(new Client());
        setContentView(web);

        boolean fromBoot = getIntent() != null && getIntent().getBooleanExtra(AutoStart.EXTRA_BOOT, false);
        AutoStart.noteOpen(this, fromBoot);
        startUrl = START_URL + "?" + (fromBoot ? "boot=1" : "open=1") + (testApi != null ? "&api=" + Uri.encode(testApi) : "");
        web.loadUrl(startUrl);
        web.requestFocus();
    }

    private String startUrl = START_URL;

    // ---------- the remote ----------

    /** The DOM key name the web app expects for an Android key code, or null for keys the page does not use. */
    static String keyName(int keyCode) {
        switch (keyCode) {
            case KeyEvent.KEYCODE_DPAD_UP: return "ArrowUp";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "ArrowDown";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "ArrowLeft";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "ArrowRight";
            case KeyEvent.KEYCODE_DPAD_CENTER:
            case KeyEvent.KEYCODE_ENTER:
            case KeyEvent.KEYCODE_NUMPAD_ENTER:
            case KeyEvent.KEYCODE_BUTTON_A: return "Enter";
            case KeyEvent.KEYCODE_BACK:
            case KeyEvent.KEYCODE_ESCAPE:
            case KeyEvent.KEYCODE_BUTTON_B: return "GoBack";
            case KeyEvent.KEYCODE_PROG_RED: return "ColorF0Red";
            case KeyEvent.KEYCODE_PROG_GREEN: return "ColorF1Green";
            case KeyEvent.KEYCODE_PROG_YELLOW: return "ColorF2Yellow";
            case KeyEvent.KEYCODE_PROG_BLUE: return "ColorF3Blue";
            case KeyEvent.KEYCODE_MEDIA_PLAY: return "MediaPlay";
            case KeyEvent.KEYCODE_MEDIA_PAUSE: return "MediaPause";
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: return "MediaPlayPause";
            case KeyEvent.KEYCODE_MEDIA_STOP: return "MediaStop";
            default: return null;
        }
    }

    private static boolean isArrow(String name) { return name.startsWith("Arrow"); }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        String name = keyName(event.getKeyCode());
        if (name == null || web == null) return super.dispatchKeyEvent(event); // volume, home, ... stay with the system
        // One page event per press; arrows also repeat while held. The key-up is swallowed so nothing happens twice.
        if (event.getAction() == KeyEvent.ACTION_DOWN && (event.getRepeatCount() == 0 || isArrow(name))) {
            web.evaluateJavascript("(function(){var e;try{e=new KeyboardEvent('keydown',{key:'" + name
                    + "',bubbles:true,cancelable:true});}catch(x){return;}"
                    + "(document.activeElement||document).dispatchEvent(e);})();", null);
        }
        return true;
    }

    // ---------- the bridge the page uses (web/android.js) ----------

    final class Bridge {
        /** navigator.wakeLock on Android: keep the TV screen on while a session plays. */
        @JavascriptInterface
        public void keepScreenOn(final boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** window.close on Android: Back on the home screen leaves the app. */
        @JavascriptInterface
        public void exit() {
            runOnUiThread(MainActivity.this::finish);
        }

        // EXPERIMENTAL, off unless the person starts it: the same small, faint words over other apps (Overlay.java).

        /** "running", "allowed", "ask" or "unsupported" (the TV does not allow drawing over other apps). */
        @JavascriptInterface
        public String overlayStatus() {
            String s = onMain(() -> Overlay.status(MainActivity.this));
            return s != null ? s : "unsupported";
        }

        /** Opens the TV's "Display over other apps" screen for this app; false if the TV has none. */
        @JavascriptInterface
        public boolean overlayAsk() {
            return Boolean.TRUE.equals(onMain(() -> Overlay.ask(MainActivity.this)));
        }

        /** Starts the words over other apps; false (and nothing drawn) if the TV does not allow it. */
        @JavascriptInterface
        public boolean overlayStart(String json) {
            return Boolean.TRUE.equals(onMain(() -> Overlay.start(MainActivity.this, json)));
        }

        /** Takes the words away at once. */
        @JavascriptInterface
        public void overlayStop() {
            runOnUiThread(Overlay::stop);
        }

        // Start when the TV turns on (BootReceiver, AutoStart): ON by default, never a prompt.

        /** {"on":true,"overlay":"allowed|ask|unsupported","last":"started|blocked|noBroadcast|none"} */
        @JavascriptInterface
        public String autoStart() {
            String s = onMain(() -> AutoStart.json(MainActivity.this, AutoStart.overlay(MainActivity.this), SystemClock.elapsedRealtime()));
            return s != null ? s : "{}";
        }

        @JavascriptInterface
        public void setAutoStart(boolean on) {
            AutoStart.set(MainActivity.this, on);
        }
    }

    /** Runs on the main thread and waits (at most 3 s) for the answer; the page's bridge calls come on another thread. */
    private <T> T onMain(Callable<T> c) {
        FutureTask<T> t = new FutureTask<>(c);
        runOnUiThread(t);
        try {
            return t.get(3, TimeUnit.SECONDS);
        } catch (Exception e) {
            return null;
        }
    }

    // ---------- what the page may load ----------

    private final class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri u = request.getUrl();
            if (ASSET_HOST.equals(u.getHost()) && "https".equals(u.getScheme())) {
                WebResourceResponse r = assets.shouldInterceptRequest(u);
                return r != null ? r : blocked();
            }
            String origin = originOf(u.toString());
            if (origin != null && allowedOrigins.contains(origin)) return null; // the backend: let the WebView fetch it
            return blocked();
        }

        /**
         * The page's renderer crashed or was killed to free memory: build the screen again instead of letting the app
         * die. The page then carries on its continuous session by itself (it saves it as it starts).
         */
        @android.annotation.TargetApi(26) // Android calls this from 8.0 on; older TVs simply restart the app
        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            if (view == web) {
                web = null;
                try { setContentView(new View(MainActivity.this)); view.destroy(); } catch (RuntimeException e) { /* already gone */ }
                runOnUiThread(MainActivity.this::recreate);
            }
            return true;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri u = request.getUrl();
            // The page never navigates away; anything other than the bundled app is refused.
            return !(ASSET_HOST.equals(u.getHost()) && "https".equals(u.getScheme()));
        }
    }

    private static WebResourceResponse blocked() {
        return new WebResourceResponse("text/plain", "utf-8", 403, "Blocked", null,
                new ByteArrayInputStream(new byte[0]));
    }

    // ---------- helpers ----------

    private void addOrigin(String url) {
        String o = originOf(url);
        if (o != null) allowedOrigins.add(o);
    }

    /** scheme://host[:port] in lower case for an http(s) URL, or null. */
    static String originOf(String url) {
        if (url == null) return null;
        Uri u = Uri.parse(url.trim());
        String scheme = u.getScheme(), host = u.getHost();
        if (scheme == null || host == null || host.isEmpty()) return null;
        scheme = scheme.toLowerCase(Locale.ROOT);
        if (!scheme.equals("https") && !scheme.equals("http")) return null;
        int port = u.getPort();
        if (port == -1) port = scheme.equals("https") ? 443 : 80;
        return scheme + "://" + host.toLowerCase(Locale.ROOT) + ":" + port;
    }

    private static boolean isHttp(String url) {
        return url != null && url.trim().toLowerCase(Locale.ROOT).startsWith("http://");
    }

    private String readAsset(String path) {
        try (BufferedReader r = new BufferedReader(new InputStreamReader(getAssets().open(path), StandardCharsets.UTF_8))) {
            String line = r.readLine();
            return line == null ? "" : line.trim();
        } catch (Exception e) {
            return "";
        }
    }

    // ---------- lifecycle ----------

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    @Override
    protected void onPause() {
        // The page pauses its session itself when it is hidden (visibilitychange).
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.removeJavascriptInterface("SSAndroid");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
