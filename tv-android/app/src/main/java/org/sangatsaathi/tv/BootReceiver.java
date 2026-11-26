package org.sangatsaathi.tv;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.SystemClock;

/**
 * Start when the TV turns on. ON by default, with no question or prompt in the app (RECEIVE_BOOT_COMPLETED is a
 * normal permission that Android grants at install). The person can turn it off in the app's Settings.
 *
 * What Android allows, plainly:
 *  - an app that was never opened gets no BOOT_COMPLETED (it is in the "stopped" state), so this works only after
 *    Sangat Saathi TV has been opened once;
 *  - from Android 10, an app may open its screen from the background only in some cases. On many TVs that needs the
 *    one-time "Display over other apps" setting, which only the person can allow in the TV's settings;
 *  - some TVs and boxes (including some Jio and Android TV boxes) never send BOOT_COMPLETED to other apps, or kill
 *    them at start-up. Nothing in an app can change that.
 * So each step is written down (AutoStart), and the app checks after every restart whether it worked and says so.
 */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        String a = intent != null ? intent.getAction() : null;
        if (a == null || !AutoStart.isBootAction(a)) return;
        SharedPreferences p = AutoStart.prefs(ctx);
        long now = System.currentTimeMillis();
        // One record per power-on, even if the TV sends more than one of the boot actions.
        if (p.getLong(AutoStart.BOOT_SEEN, 0) >= AutoStart.bootTime(now, SystemClock.elapsedRealtime())) return;
        p.edit().putLong(AutoStart.BOOT_SEEN, now).apply();
        if (!p.getBoolean(AutoStart.ON, true)) return;
        Intent open = new Intent(ctx, MainActivity.class)
                .putExtra(AutoStart.EXTRA_BOOT, true)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        try {
            ctx.startActivity(open);
        } catch (RuntimeException e) {
            // Refused outright (some boxes). MainActivity never records a boot start, so the app reports "blocked".
        }
    }
}
