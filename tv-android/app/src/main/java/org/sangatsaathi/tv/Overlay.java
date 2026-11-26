package org.sangatsaathi.tv;

import android.app.ActivityManager;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.Settings;
import android.util.DisplayMetrics;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * EXPERIMENTAL, off by default: the same small, faint affirmations as the page, drawn over other apps with Android's
 * "Display over other apps" permission (SYSTEM_ALERT_WINDOW). Android TV only; a web page cannot do this.
 *
 * Safety, the same rules as the page (tv/app/js/logic.js), applied again here:
 *  - at most 3 words start in any one second (an interval of at least 334 ms, and a guard on the start times);
 *  - soft fades, small (at most 8% of the screen height) and faint (at most 0.9 visible) cream words, no sound;
 *  - the window never takes focus or touches, so the remote keeps working in the other app;
 *  - it always ends: at the session timer (at most 60 minutes), with Stop in the app (also the red button), or when
 *    the permission is taken away.
 * If the TV does not allow overlays, nothing is drawn and the page says so.
 */
final class Overlay {
    static final int MIN_INTERVAL_MS = 334;
    static final float MAX_OPACITY = 0.9f;
    static final float MAX_SIZE_PCT = 8f;
    static final int MAX_MINUTES = 60;

    private static Overlay running;

    private final Context app;
    private final WindowManager wm;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ArrayDeque<Long> starts = new ArrayDeque<>();
    private final Random rnd = new Random();
    private FrameLayout root;
    private TextView word;
    private List<String> lines;
    private int interval, fade, hold, index, lastCell = -1;
    private float opacity, sizePct;
    private long endsAt;

    private Overlay(Context ctx) {
        app = ctx.getApplicationContext();
        wm = (WindowManager) app.getSystemService(Context.WINDOW_SERVICE);
    }

    // ---------- what the page asks (MainActivity.Bridge) ----------

    /** "running", "allowed", "ask" (the TV has a screen to allow it) or "unsupported". */
    static String status(Context ctx) {
        if (running != null) return "running";
        if (Settings.canDrawOverlays(ctx)) return "allowed";
        ActivityManager am = (ActivityManager) ctx.getSystemService(Context.ACTIVITY_SERVICE);
        // Low-memory (Android Go) devices never allow it, and many TVs have no screen to allow it.
        if (am != null && am.isLowRamDevice()) return "unsupported";
        return permissionIntent(ctx).resolveActivity(ctx.getPackageManager()) != null ? "ask" : "unsupported";
    }

    static Intent permissionIntent(Context ctx) {
        return new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + ctx.getPackageName()))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    }

    /** Opens the TV's "Display over other apps" screen for this app. false if the TV has none. */
    static boolean ask(Context ctx) {
        Intent i = permissionIntent(ctx);
        if (i.resolveActivity(ctx.getPackageManager()) == null) return false;
        try {
            ctx.startActivity(i);
            return true;
        } catch (ActivityNotFoundException | SecurityException e) {
            return false;
        }
    }

    /** Starts the words over other apps (replacing any already running). Must run on the main thread. */
    static boolean start(Context ctx, String json) {
        stop();
        if (!Settings.canDrawOverlays(ctx)) return false;
        Overlay o = new Overlay(ctx);
        if (!o.read(json) || !o.attach()) return false;
        running = o;
        o.next();
        return true;
    }

    /** Takes the words away at once. Safe to call at any time, from the main thread. */
    static void stop() {
        Overlay o = running;
        running = null;
        if (o != null) o.detach();
    }

    // ---------- the words ----------

    /** The page's overlayPayload (logic.js), checked and capped again. */
    private boolean read(String json) {
        try {
            JSONObject j = new JSONObject(json);
            JSONArray a = j.getJSONArray("lines");
            lines = new ArrayList<>();
            for (int i = 0; i < a.length() && lines.size() < 100; i++) {
                String s = a.optString(i, "").trim();
                if (s.length() > 140) s = s.substring(0, 140);
                if (!s.isEmpty()) lines.add(s);
            }
            if (lines.isEmpty()) return false;
            interval = Math.max(MIN_INTERVAL_MS, j.optInt("interval", 7000));
            fade = clamp(j.optInt("fade", 600), 100, 600);
            int visible = Math.min(Math.round(interval * 0.8f), 1500 + 2 * fade);
            fade = Math.min(fade, visible / 3);
            hold = Math.max(0, Math.min(j.optInt("hold", 1500), visible - 2 * fade));
            opacity = Math.max(0.05f, Math.min(MAX_OPACITY, (float) j.optDouble("opacity", 0.25)));
            sizePct = Math.max(2f, Math.min(MAX_SIZE_PCT, (float) j.optDouble("size", 3.5)));
            int minutes = clamp(j.optInt("minutes", 10), 1, MAX_MINUTES);
            endsAt = SystemClock.uptimeMillis() + minutes * 60_000L;
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private static int clamp(int v, int lo, int hi) { return Math.max(lo, Math.min(hi, v)); }

    @SuppressWarnings("deprecation")
    private boolean attach() {
        if (wm == null) return false;
        DisplayMetrics dm = app.getResources().getDisplayMetrics();
        root = new FrameLayout(app);
        word = new TextView(app);
        word.setTextColor(Color.parseColor("#F5EFE4"));
        word.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        word.setTextSize(TypedValue.COMPLEX_UNIT_PX, Math.max(12f, dm.heightPixels * sizePct / 100f));
        word.setShadowLayer(4f, 0f, 1f, Color.parseColor("#8012303F")); // readable over light pictures, never a box
        word.setGravity(Gravity.CENTER);
        word.setMaxWidth(Math.round(dm.widthPixels * 0.4f));
        word.setAlpha(0f);
        root.addView(word, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT));
        int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
        WindowManager.LayoutParams p = new WindowManager.LayoutParams(
                WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT, type,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
                        | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                PixelFormat.TRANSLUCENT);
        p.alpha = 0.8f; // Android 12+ only lets touches through windows at most this opaque (the words stay faint anyway)
        p.setTitle("Sangat Saathi TV words");
        try {
            wm.addView(root, p);
            return true;
        } catch (RuntimeException e) { // BadTokenException, SecurityException: the TV said no
            root = null;
            return false;
        }
    }

    private void detach() {
        main.removeCallbacksAndMessages(null);
        if (root != null && wm != null) {
            try { wm.removeView(root); } catch (RuntimeException e) { /* already gone */ }
        }
        root = null;
        word = null;
    }

    /** At most 3 words start in any second, whatever the interval says. */
    private boolean allow(long now) {
        while (!starts.isEmpty() && now - starts.peekFirst() >= 1000) starts.pollFirst();
        if (starts.size() >= 3) return false;
        starts.addLast(now);
        return true;
    }

    private void next() {
        if (running != this || word == null) return;
        long now = SystemClock.uptimeMillis();
        if (now >= endsAt || !Settings.canDrawOverlays(app)) { stop(); return; }
        if (allow(now)) show(lines.get(index++ % lines.size()));
        main.postDelayed(this::next, interval);
    }

    /** One word: a new place (never the same third of the screen twice in a row), fade in, hold, fade out. */
    private void show(String text) {
        final TextView w = word;
        w.animate().cancel();
        w.setAlpha(0f);
        w.setText(text);
        DisplayMetrics dm = app.getResources().getDisplayMetrics();
        int cell;
        do { cell = rnd.nextInt(9); } while (cell == lastCell);
        lastCell = cell;
        float cx = dm.widthPixels * ((0.24f + 0.26f * (cell % 3)) + (rnd.nextFloat() - 0.5f) * 0.1f);
        float cy = dm.heightPixels * ((0.2f + 0.22f * (cell / 3)) + (rnd.nextFloat() - 0.5f) * 0.08f);
        w.measure(View.MeasureSpec.makeMeasureSpec(dm.widthPixels, View.MeasureSpec.AT_MOST),
                View.MeasureSpec.makeMeasureSpec(dm.heightPixels, View.MeasureSpec.AT_MOST));
        w.setX(Math.max(0, Math.min(dm.widthPixels - w.getMeasuredWidth(), cx - w.getMeasuredWidth() / 2f)));
        w.setY(Math.max(0, Math.min(dm.heightPixels - w.getMeasuredHeight(), cy - w.getMeasuredHeight() / 2f)));
        w.animate().alpha(opacity).setStartDelay(0).setDuration(fade).withEndAction(() ->
                w.animate().alpha(0f).setStartDelay(hold).setDuration(fade).withEndAction(null).start()).start();
    }
}
