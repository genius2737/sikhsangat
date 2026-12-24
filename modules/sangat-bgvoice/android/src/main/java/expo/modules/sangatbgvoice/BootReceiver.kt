package expo.modules.sangatbgvoice

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat

// "Start again after the phone restarts" (Positive affirmations over other apps, Android). Declared only by
// plugins/withAllDay.js. It does something only when ALL of these hold: the person ticked that choice in the app, the words
// were On when the phone went off (Turn off is remembered as Off), and settings were kept from a session the person started
// themselves. Then it turns the service back on with the same lines; the notification with Turn off appears at once.
// After an app update (MY_PACKAGE_REPLACED) Android stops the service, so the same rule brings it back then too.
// No prompt, no dialog, nothing sent anywhere.
class BootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val a = intent.action
    if (a != Intent.ACTION_BOOT_COMPLETED && a != Intent.ACTION_MY_PACKAGE_REPLACED) return
    val p = BgVoiceService.prefs(context)
    if (!p.getBoolean("restart", false) || !p.getBoolean("on", false) || p.getString("config", null) == null) return
    if (BgVoiceService.running) return
    try {
      ContextCompat.startForegroundService(context, Intent(context, BgVoiceService::class.java).setAction(BgVoiceService.ACTION_RESTORE).putExtra("fromBoot", true))
    } catch (e: Exception) {}
  }
}
