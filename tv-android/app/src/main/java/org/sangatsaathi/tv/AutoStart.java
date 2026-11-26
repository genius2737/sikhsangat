package org.sangatsaathi.tv;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.provider.Settings;

import org.json.JSONObject;

/**
 * The records behind "Start when the TV turns on", and what the page is told (MainActivity.Bridge.autoStart):
 *   on       the setting (default true);
 *   overlay  "allowed" | "ask" | "unsupported": the "Display over other apps" state (Overlay.status);
 *   last     what happened at the last power-on (see status below).
 */
final class AutoStart {
    static final String PREFS = "autostart";
    static final String ON = "on";
    static final String FIRST_OPEN = "firstOpen";   // when the app was first opened (ms, wall clock)
    static final String BOOT_SEEN = "bootSeen";     // when BootReceiver last ran (ms)
    static final String BOOT_STARTED = "bootStarted"; // when MainActivity last opened because of a power-on (ms)
    static final String EXTRA_BOOT = "boot";
    /** The wall clock and the time since boot are read a moment apart, and the clock may be set at start-up. */
    static final long SLACK_MS = 120_000L;

    private AutoStart() { }

    static SharedPreferences prefs(Context ctx) {
        return ctx.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static boolean isBootAction(String a) {
        return Intent.ACTION_BOOT_COMPLETED.equals(a)
                || "android.intent.action.QUICKBOOT_POWERON".equals(a) || "com.htc.intent.action.QUICKBOOT_POWERON".equals(a);
    }

    /** When this power-on happened, by the wall clock. */
    static long bootTime(long nowMs, long elapsedSinceBootMs) {
        return nowMs - elapsedSinceBootMs - SLACK_MS;
    }

    /**
     * What happened at the last power-on, from the records alone (kept as a plain function so it is easy to test):
     *   "none"        no power-on since the app was first opened (or it is off);
     *   "noBroadcast" the TV turned on after the first open, but BootReceiver never ran: the box blocks it;
     *   "blocked"     BootReceiver ran, but the app's screen never opened: the TV refused to start it;
     *   "started"     the app opened by itself.
     */
    static String status(long firstOpen, long bootSeen, long bootStarted, long bootTime) {
        if (firstOpen == 0 || firstOpen >= bootTime) return "none";
        if (bootSeen < bootTime) return "noBroadcast";
        if (bootStarted < bootSeen) return "blocked";
        return "started";
    }

    /** MainActivity.onCreate: note the first open, and a start that came from a power-on. */
    static void noteOpen(Context ctx, boolean fromBoot) {
        SharedPreferences p = prefs(ctx);
        SharedPreferences.Editor e = p.edit();
        if (p.getLong(FIRST_OPEN, 0) == 0) e.putLong(FIRST_OPEN, System.currentTimeMillis());
        if (fromBoot) e.putLong(BOOT_STARTED, System.currentTimeMillis());
        e.apply();
    }

    static String json(Context ctx, String overlay, long elapsedSinceBootMs) {
        SharedPreferences p = prefs(ctx);
        long bt = bootTime(System.currentTimeMillis(), elapsedSinceBootMs);
        boolean on = p.getBoolean(ON, true);
        String last = on ? status(p.getLong(FIRST_OPEN, 0), p.getLong(BOOT_SEEN, 0), p.getLong(BOOT_STARTED, 0), bt) : "none";
        try {
            return new JSONObject().put("on", on).put("overlay", overlay).put("last", last).toString();
        } catch (Exception ex) {
            return "{}";
        }
    }

    static void set(Context ctx, boolean on) {
        prefs(ctx).edit().putBoolean(ON, on).apply();
    }

    /** "allowed" when the app may draw over other apps (which also lets it open itself at power-on on most TVs). */
    static String overlay(Context ctx) {
        if (Settings.canDrawOverlays(ctx)) return "allowed";
        String s = Overlay.status(ctx);
        return "running".equals(s) ? "allowed" : s;
    }
}
