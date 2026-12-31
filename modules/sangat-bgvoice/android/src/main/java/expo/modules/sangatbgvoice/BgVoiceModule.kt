package expo.modules.sangatbgvoice

import android.app.AlarmManager
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioManager
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import androidx.core.content.ContextCompat
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.sharedobjects.SharedRef
import kotlinx.coroutines.runBlocking

// JavaScript's door to the foreground service and the three permission screens. Every function that changes something is
// called only from a button the person taps (Start, a permission "Open settings", Stop); nothing runs on its own.
class BgVoiceModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("SangatBgVoice")
    Events("onAction")

    OnStartObserving { BgVoiceService.onAction = { a -> sendEvent("onAction", mapOf("action" to a)) } }
    OnStopObserving { BgVoiceService.onAction = null }

    // True only in a build that asks for "show over other apps" (the overlay feature); otherwise that row is not offered.
    Function("overlayInBuild") {
      @Suppress("DEPRECATION")
      val info = context.packageManager.getPackageInfo(context.packageName, PackageManager.GET_PERMISSIONS)
      info.requestedPermissions?.contains("android.permission.SYSTEM_ALERT_WINDOW") == true
    }
    // Asked just before a line is spoken: "incall", "other" (something else is playing) or "free".
    Function("soundState") {
      val am = context.getSystemService(AudioManager::class.java)
      if (am.mode != AudioManager.MODE_NORMAL) "incall" else if (am.isMusicActive) "other" else "free"
    }
    Function("canDrawOverlays") { Settings.canDrawOverlays(context) }
    Function("notificationsAllowed") {
      val nm = context.getSystemService(NotificationManager::class.java)
      nm.areNotificationsEnabled()
    }
    Function("batteryOptimisationIgnored") {
      context.getSystemService(PowerManager::class.java).isIgnoringBatteryOptimizations(context.packageName)
    }
    Function("isRunning") { BgVoiceService.running }
    Function("isPlaying") { BgVoiceService.instance?.isPlaying == true }
    // Whether anything is heard (the voice or a background sound). Words alone need no quiet, so they carry on under other sound.
    Function("setSound") { on: Boolean -> BgVoiceService.sound = on; true }

    Function("openOverlaySettings") {
      open(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:${context.packageName}")))
    }
    Function("openNotificationSettings") {
      if (Build.VERSION.SDK_INT >= 26) open(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName))
      else open(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:${context.packageName}")))
    }
    // The system's own "stop optimising this app?" question; the person answers it. Nothing is changed without that answer.
    Function("openBatterySettings") {
      open(Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:${context.packageName}")))
    }

    // For the Gurbani alarm (src/alarm/exact.ts): may this app ring at an exact minute? Only read; the person changes it in the
    // phone's own settings ("Alarms & reminders").
    Function("exactAlarmsAllowed") {
      Build.VERSION.SDK_INT < 31 || context.getSystemService(AlarmManager::class.java).canScheduleExactAlarms()
    }
    // "Alarms & reminders" for this app, where the person allows it; on a phone that has no such page, the app's own page.
    Function("openExactAlarmSettings") {
      val app = Uri.parse("package:${context.packageName}")
      (Build.VERSION.SDK_INT >= 31 && open(Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, app))) || open(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, app))
    }

    Function("batteryInfo") {
      val bm = context.getSystemService(BatteryManager::class.java)
      val pct = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
      mapOf("level" to (if (pct in 0..100) pct / 100.0 else -1.0), "charging" to bm.isCharging)
    }

    Function("start") { title: String, text: String, pause: String, play: String, stop: String ->
      val i = BgVoiceService.intent(context, BgVoiceService.ACTION_START, title, text, pause, play, stop)
      // Already running (turned on from the notification, or after a restart, and the app picked it up): an ordinary start
      // call reaches it, which Android allows from the background, unlike a second foreground start.
      val ok = try { if (BgVoiceService.running) context.startService(i) else ContextCompat.startForegroundService(context, i); true } catch (e: Exception) { false }
      ok
    }
    Function("setPlaying") { on: Boolean, text: String ->
      if (BgVoiceService.running) context.startService(BgVoiceService.intent(context, if (on) BgVoiceService.ACTION_PLAY else BgVoiceService.ACTION_PAUSE, text = text))
      BgVoiceService.running
    }
    Function("stop") {
      if (BgVoiceService.running) context.startService(BgVoiceService.intent(context, BgVoiceService.ACTION_STOP))
      true
    }
    // Positive affirmations over other apps (OverlayLayer inside the service). The app hands over the lines and their timing
    // as one JSON text; the service draws them itself, also after the app is closed. Only used while a session runs.
    Function("overlayConfigure") { json: String -> BgVoiceService.setOverlay(json); true }
    Function("overlayClear") { BgVoiceService.setOverlay(null); true }
    // What the running session was started with (its JSON), so a reopened app can pick the session up instead of starting a second.
    Function("overlaySession") { BgVoiceService.overlayConfig }
    // The words for the notifications (On, Off, Turn on) and the person's "start again after the phone restarts" choice.
    Function("allDaySetup") { json: String -> BgVoiceService.setup(context, json); true }
    // True only in a build that has the restart helper (plugins/withAllDay.js); otherwise that choice is not offered.
    Function("restartInBuild") {
      val i = Intent(Intent.ACTION_BOOT_COMPLETED).setPackage(context.packageName)
      @Suppress("DEPRECATION")
      context.packageManager.queryBroadcastReceivers(i, 0).isNotEmpty()
    }
    OnCreate { BgVoiceService.jsAlive = true }
    OnDestroy { BgVoiceService.jsAlive = false }
    // While the app is on screen it draws the words itself, so the overlay stays out of the way.
    Function("setAppForeground") { on: Boolean -> BgVoiceService.appForeground = on; true }
    OnActivityEntersForeground { BgVoiceService.appForeground = true }
    OnActivityEntersBackground { BgVoiceService.appForeground = false }
    OnActivityDestroys { BgVoiceService.appForeground = false }

    // Completely silent (SilentVoice.kt): a recording on the phone, or a line in the phone's own voice, as { uri, levels, seconds }.
    AsyncFunction("silentFile") { path: String, promise: Promise -> silently(promise) { SilentVoice.ofFile(it, path) } }
    AsyncFunction("silentLine") { text: String, voice: String, rate: Double, promise: Promise -> silently(promise) { SilentVoice.ofLine(it, text, voice, rate) } }

    // Silent while it plays (SilentProcessor.kt), for a recording of any length. `player` is one of expo-audio. The answer is true when
    // the player is as asked; the app loads the recording only then. silentBars: how strong the voice is at that second.
    Function("silentLive") { player: SharedRef<*>, on: Boolean ->
      runBlocking(appContext.mainQueue.coroutineContext) { SilentPlayers.set(player.ref, on) }
    }
    Function("silentBars") { player: SharedRef<*>, seconds: Double, count: Int -> SilentPlayers.bars(player.ref, seconds, count.coerceIn(1, 64)) }

    // "Minimise when started": send the app to the back, like pressing Home.
    Function("minimise") { appContext.currentActivity?.moveTaskToBack(true) ?: false }
  }

  private fun silently(promise: Promise, make: (Context) -> Map<String, Any>) {
    val c = context
    SilentVoice.work.execute {
      try { promise.resolve(make(c)) } catch (e: Throwable) { promise.reject("ERR_SILENT", e.message ?: "the silent sound could not be made", e) }
    }
  }

  private fun open(i: Intent): Boolean {
    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    return try { context.startActivity(i); true } catch (e: Exception) { false }
  }
}
