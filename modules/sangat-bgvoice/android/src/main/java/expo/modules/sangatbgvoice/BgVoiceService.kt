package expo.modules.sangatbgvoice

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.session.MediaSession
import android.media.session.PlaybackState
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import org.json.JSONObject

// The foreground service behind Positive affirmations over other apps and the background voice (Android). It does not
// speak while the app is open: the app's JavaScript does. The service keeps the words going over other apps with the
// screen on, after the app is closed or swiped away, until the person turns it Off (in the app or in the notification).
// It shows a notification with Pause / Resume and Turn off, and sends a "tick" twice a second: React Native's own timers
// stop when the app is in the background, so the app counts its beats from these.
// Wake lock: a PARTIAL one, held only while the voice is on and playing (the words alone need no CPU with the screen off:
// they cannot be seen then, and slots that pass while the phone sleeps are skipped).
// Audio focus: asked for only while something is heard and nothing else is playing, so it never stops or lowers another app's sound.
// When other sound is playing or starts, the voice stops (giveWay) and stays stopped until the person presses Play; for a call or a
// spoken direction it stops until that is over. Words alone need no quiet: they carry on under other sound.
// Headset and car keys (tellPhone): only while the voice or a background sound is the thing that is heard. The words alone, and a voice
// that goes on behind other sound (Very soft, Whisper, Completely silent), have no media session, so Pause and Play stay with the kirtan.
// Start again after a restart (opt-in, BootReceiver): the last settings and lines are kept on this phone in private
// SharedPreferences, never sent anywhere.
// Foreground service types (Android 14+): "specialUse" for the words over other apps (the only type Android 15 allows to be
// started after the phone boots), plus "mediaPlayback" while the voice is on, when the build declares both
// (plugins/withAllDay.js). A build without that plugin keeps "mediaPlayback" only, as before.
// NOT verified on a real phone yet: see docs/subliminal-compare.md.
class BgVoiceService : Service() {
  companion object {
    const val CHANNEL = "bgvoice"
    const val ID = 7120
    const val OFF_ID = 7121
    const val ACTION_START = "expo.modules.sangatbgvoice.START"
    const val ACTION_PLAY = "expo.modules.sangatbgvoice.PLAY"
    const val ACTION_PAUSE = "expo.modules.sangatbgvoice.PAUSE"
    const val ACTION_STOP = "expo.modules.sangatbgvoice.STOP"
    // Turn on again from the saved settings: after the phone restarts or the app is updated (BootReceiver, only if the
    // person chose it), or "Turn on" in the Off notification.
    const val ACTION_RESTORE = "expo.modules.sangatbgvoice.RESTORE"
    // Android 14+ lets a person swipe a running service's notification away; it is put back so Turn off stays in reach.
    const val ACTION_REPOST = "expo.modules.sangatbgvoice.REPOST"
    const val PREFS = "sangat_affirm_allday"
    // The wake lock never outlives this; each tick while the voice plays renews it.
    const val WAKE_LOCK_MAX_MS = 10L * 60L * 1000L
    const val TICK_MS = 500L
    // Long enough for the voice's own last sound to be gone and for a call to show as one.
    const val TOOK_OVER_MS = 1500L

    @Volatile var running = false
    @Volatile var onAction: ((String) -> Unit)? = null
    // Positive affirmations over other apps (OverlayLayer): the latest settings from the app, the live service, and whether
    // the app itself is on screen (then the app draws the words itself and the overlay stays out of the way).
    @Volatile var overlayConfig: String? = null
    @Volatile var instance: BgVoiceService? = null
    @Volatile var appForeground = false
    // True while the app's JavaScript is alive (it speaks the voice itself). After the app is closed the service goes on by
    // itself: OverlayLayer then speaks the same lines with the phone's text-to-speech.
    @Volatile var jsAlive = false
    // False while only the words run and nothing is heard: then other sound does not matter. Set by the app; after a restart, or
    // Turn on in the notification with the app closed, it follows the saved voice setting (restore).
    @Volatile var sound = true
    // Whether the voice is on (from the app's settings): only then, or while a background sound is heard, is the wake lock held.
    @Volatile var keepAwake = true

    // From the app, whenever what is heard changes. Nothing heard any more: the headset's keys are not for this (tellPhone).
    fun heard(on: Boolean) {
      sound = on
      val svc = instance
      if (!on && svc != null) svc.handler.post { if (!sound) svc.tellPhone() }
    }

    fun prefs(c: Context): SharedPreferences = c.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun setOverlay(json: String?) {
      overlayConfig = json
      keepAwake = json == null || try { JSONObject(json).optBoolean("keepAwake", true) } catch (e: Exception) { true }
      val svc = instance
      val layer = svc?.layer
      if (json != null) layer?.configure(json) else layer?.configure("{}")
      if (svc != null) { svc.remember(); svc.applyWake() }
    }

    // The words for the notifications and the "start again after a restart" choice, from the app (one JSON text).
    fun setup(c: Context, json: String) {
      try {
        val o = JSONObject(json)
        val e = prefs(c).edit()
        for (k in listOf("title", "text", "pause", "play", "stop", "offTitle", "offText", "turnOn")) o.optString(k, "").takeIf { it.isNotEmpty() }?.let { e.putString("label_$k", it.take(120)) }
        e.putBoolean("restart", o.optBoolean("restart", false))
        e.apply()
      } catch (e: Exception) {}
    }

    // Only Start carries the words. Empty here: with English words as the defaults, every later call put "Stop" and "Pause" over
    // Turn off and the person's own language (seen on Android 12 and 16, 27 December 2026).
    fun intent(context: Context, action: String, title: String = "", text: String = "", pause: String = "", play: String = "", stop: String = ""): Intent =
      Intent(context, BgVoiceService::class.java).setAction(action)
        .putExtra("title", title).putExtra("text", text).putExtra("pause", pause).putExtra("play", play).putExtra("stop", stop)
  }

  @Volatile private var layer: OverlayLayer? = null
  private var session: MediaSession? = null
  private var wake: PowerManager.WakeLock? = null
  private var focus: AudioFocusRequest? = null
  private var title = ""
  private var text = ""
  private var pauseLabel = "Pause"
  private var playLabel = "Play"
  private var stopLabel = "Turn off"
  private var playing = false
  val isPlaying: Boolean get() = playing
  private var fromBoot = false
  private var interrupted = false // a short interruption (a call): keep the focus request so we hear when it ends
  private var lostAt = 0L // when the sound was taken for a moment without "may play quieter"; 0: not, or it was a spoken direction
  private var callSeen = false // a call rang or was spoken while the sound was away
  private val handler = Handler(Looper.getMainLooper())
  private val tick = object : Runnable {
    override fun run() {
      if (!running) return
      if (playing && (keepAwake || sound)) wake?.acquire(WAKE_LOCK_MAX_MS)
      if (interrupted && inCall()) callSeen = true
      if (otherPlayerTookOver()) giveWay()
      onAction?.invoke("tick")
      handler.postDelayed(this, TICK_MS)
    }
  }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val action = intent?.action ?: return START_NOT_STICKY
    // The labels are set by Start. Later calls (Pause, Play, a tap on the notification) carry empty ones and must not blank them.
    fun given(key: String) = intent.getStringExtra(key)?.takeIf { it.isNotEmpty() }
    given("title")?.let { title = it }
    given("pause")?.let { pauseLabel = it }
    given("play")?.let { playLabel = it }
    given("stop")?.let { stopLabel = it }
    if (action == ACTION_START) text = intent.getStringExtra("text") ?: text else given("text")?.let { text = it }
    when (action) {
      ACTION_START -> { fromBoot = false; begin(); setPlaying(true) }
      ACTION_RESTORE -> restore(intent.getBooleanExtra("fromBoot", false))
      // Only a tap on the notification is reported back; the app's own calls are not, or they would overwrite its state.
      ACTION_PLAY -> { interrupted = false; if (intent.getBooleanExtra("tap", false)) onAction?.invoke("play"); setPlaying(true) }
      ACTION_PAUSE -> { val tap = intent.getBooleanExtra("tap", false); if (tap) interrupted = false; setPlaying(false); if (tap) onAction?.invoke("pause") }
      ACTION_STOP -> { val tap = intent.getBooleanExtra("tap", false); if (tap) onAction?.invoke("stop"); end(tap) }
      ACTION_REPOST -> if (running) show(false) else stopSelf()
    }
    // Never restarted by the system on its own: only the person's On (in the app or the notification), or their own
    // "start again after a restart" choice (BootReceiver), begins it.
    return START_NOT_STICKY
  }

  // Turn on from what was kept: the same lines, timing and start time as before, so a reopened app picks it up.
  private fun restore(boot: Boolean) {
    val p = prefs(this)
    fun label(k: String, d: String) = p.getString("label_$k", null) ?: d
    title = label("title", title.ifEmpty { "Positive affirmations are on" })
    text = label("text", text)
    pauseLabel = label("pause", pauseLabel)
    playLabel = label("play", playLabel)
    stopLabel = label("stop", stopLabel)
    val saved = p.getString("config", null)
    fromBoot = boot
    if (saved != null && overlayConfig == null) setOverlay(saved)
    if (!jsAlive) sound = keepAwake // the app is not there to say so: heard only when the voice is on
    begin()
    if (saved == null) { end(false); return } // nothing to show: a started foreground service must still end cleanly
    if (!running) return // Android refused the foreground start
    setPlaying(true)
    onAction?.invoke("on")
  }

  // Kept on this phone only, so "start again after a restart" and "Turn on" in the notification have something to show.
  fun remember() {
    val e = prefs(this).edit().putBoolean("on", running)
    overlayConfig?.let { e.putString("config", it) }
    if (title.isNotEmpty()) e.putString("label_title", title)
    e.apply()
  }

  private fun begin() {
    val nm = getSystemService(NotificationManager::class.java)
    if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(NotificationChannel(CHANNEL, title.ifEmpty { "Positive affirmations" }, NotificationManager.IMPORTANCE_LOW))
    nm.cancel(OFF_ID)
    // Start pressed again while it already runs (for example after the app was reopened): replace, never double up.
    session?.release(); session = null // setPlaying, which follows, makes it anew (tellPhone)
    layer?.release()
    running = true
    instance = this
    layer = OverlayLayer(this).also { l ->
      l.onBatteryStop = { onAction?.invoke("battery"); end(false) }
      overlayConfig?.let { l.configure(it) }
    }
    if (!show(true)) return
    remember()
    handler.removeCallbacks(tick)
    handler.postDelayed(tick, TICK_MS)
  }

  private fun setPlaying(on: Boolean) {
    if (!running) return
    if (on && sound) {
      if (!takeFocus()) { giveWay(); return }
      onAction?.invoke("focus-held")
    }
    playing = on
    layer?.setPlaying(on) // Pause hides the words over other apps too
    applyWake()
    tellPhone()
    show(false)
  }

  // Android gives the key of a headset or a car to one media session of this app: while the app sounds, to the one that said PLAYING
  // last. The words alone said so too, over kirtan that was playing, and the Pause meant for the kirtan came here and was lost (read in
  // Android's MediaSessionStack, 2 January 2027). Sessions that are not active are asked as well, so without sound there is none at all.
  private fun tellPhone() {
    if (!running || !sound) { session?.release(); session = null; return }
    val s = session ?: MediaSession(this, "SangatBgVoice").also { it.setCallback(keys, handler); it.isActive = true; session = it }
    s.setPlaybackState(PlaybackState.Builder()
      .setActions(PlaybackState.ACTION_PLAY or PlaybackState.ACTION_PAUSE or PlaybackState.ACTION_STOP)
      .setState(if (playing) PlaybackState.STATE_PLAYING else PlaybackState.STATE_PAUSED, 0, 1f).build())
  }

  // The same as Pause and Play in the notification. Turning it off stays with the person's own hand: a headset's Stop only pauses.
  private val keys = object : MediaSession.Callback() {
    override fun onPlay() { interrupted = false; onAction?.invoke("play"); setPlaying(true) }
    override fun onPause() { interrupted = false; setPlaying(false); onAction?.invoke("pause") }
    override fun onStop() = onPause()
  }

  fun applyWake() {
    if (!playing) { if (!interrupted) dropFocus(); releaseWake(); return }
    if (sound) { if (!takeFocus()) { giveWay(); return } } else dropFocus()
    if (keepAwake || sound) holdWake() else releaseWake()
  }

  private fun pending(action: String, code: Int): PendingIntent =
    PendingIntent.getService(this, code, intent(this, action).putExtra("tap", true), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

  // A tap on the notification itself opens the app.
  private fun openApp(): PendingIntent? {
    val launch = packageManager.getLaunchIntentForPackage(packageName) ?: return null
    launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    return PendingIntent.getActivity(this, 4, launch, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
  }

  private fun builder(): Notification.Builder =
    if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, CHANNEL) else @Suppress("DEPRECATION") Notification.Builder(this)

  // Which kinds of foreground service to run as (see the note at the top).
  private fun fgsType(): Int {
    val media = ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
    if (Build.VERSION.SDK_INT < 34) return media
    val declared = try {
      @Suppress("DEPRECATION") packageManager.getServiceInfo(ComponentName(this, BgVoiceService::class.java), 0).foregroundServiceType
    } catch (e: Exception) { media }
    val special = ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
    if ((declared and special) == 0) return media
    // Android 15 does not allow a media service to be started by the phone booting, so after a restart it is special use only.
    return if (keepAwake && !fromBoot && (declared and media) != 0) special or media else special
  }

  // Plain, not in the media player's style: Android 13 and newer draw that style from the media session alone, with only
  // Play / Pause, so Turn off was missing there, and older phones showed it without its words.
  // Returns false if Android refused to run it in the foreground (then it ends itself at once).
  private fun show(first: Boolean): Boolean {
    val toggle = if (playing) Notification.Action.Builder(null, pauseLabel, pending(ACTION_PAUSE, 1)).build()
                 else Notification.Action.Builder(null, playLabel, pending(ACTION_PLAY, 2)).build()
    val stop = Notification.Action.Builder(null, stopLabel, pending(ACTION_STOP, 3)).build()
    val b = builder().setContentTitle(title).setContentText(text).setSmallIcon(applicationInfo.icon)
      .setOngoing(true).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PUBLIC)
      .addAction(toggle).addAction(stop)
      .setDeleteIntent(PendingIntent.getService(this, 5, intent(this, ACTION_REPOST), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
    openApp()?.let { b.setContentIntent(it) }
    if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE)
    val n = b.build()
    if (first) {
      try {
        if (Build.VERSION.SDK_INT >= 29) startForeground(ID, n, fgsType()) else startForeground(ID, n)
      } catch (e: Exception) {
        // Android would not let it start (for example a background start it does not allow): end quietly, nothing runs.
        end(false)
        return false
      }
    } else {
      getSystemService(NotificationManager::class.java).notify(ID, n)
    }
    return true
  }

  // After Turn off in the notification: a plain notification the person can swipe away, with Turn on, so the On/Off is
  // in the notification both ways. Turned off inside the app, nothing is left behind.
  private fun showOff() {
    val p = prefs(this)
    if (p.getString("config", null) == null || Build.VERSION.SDK_INT < 26) return
    val on = PendingIntent.getForegroundService(this, 6, Intent(this, BgVoiceService::class.java).setAction(ACTION_RESTORE), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    val b = builder().setContentTitle(p.getString("label_offTitle", null) ?: "Positive affirmations are off")
      .setContentText(p.getString("label_offText", null) ?: "")
      .setSmallIcon(applicationInfo.icon).setAutoCancel(true).setOnlyAlertOnce(true)
      .addAction(Notification.Action.Builder(null, p.getString("label_turnOn", null) ?: "Turn on", on).build())
    openApp()?.let { b.setContentIntent(it) }
    try { getSystemService(NotificationManager::class.java).notify(OFF_ID, b.build()) } catch (e: Exception) {}
  }

  // Ringing or talking, by the phone or by an app such as WhatsApp.
  private fun inCall(): Boolean = getSystemService(AudioManager::class.java).mode != AudioManager.MODE_NORMAL

  // Kirtan in this app (expo-audio), and some other players, take the sound "for a moment" too, exactly as a call does. A
  // call shows in the phone's mode and is not on the music stream. So when music is heard and there is no call, another player
  // has started: the voice then waits for the person's Play, and does not come back in the gap when that player is paused.
  private fun otherPlayerTookOver(): Boolean {
    if (!interrupted || lostAt == 0L || SystemClock.elapsedRealtime() - lostAt < TOOK_OVER_MS) return false
    val am = getSystemService(AudioManager::class.java)
    return am.mode == AudioManager.MODE_NORMAL && am.isMusicActive
  }

  // Other sound is playing: stop, and wait for the person's Play.
  private fun giveWay() {
    interrupted = false
    setPlaying(false)
    onAction?.invoke("other-sound")
  }

  // True when nothing else is playing and the voice may be heard.
  private fun takeFocus(): Boolean {
    if (focus != null) return true
    val am = getSystemService(AudioManager::class.java)
    if (am.isMusicActive) return false // something else is playing: never over it
    if (Build.VERSION.SDK_INT < 26) return true
    val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
      .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
      .setOnAudioFocusChangeListener { change ->
        when (change) {
          AudioManager.AUDIOFOCUS_LOSS -> { focus = null; giveWay() } // another player started
          AudioManager.AUDIOFOCUS_LOSS_TRANSIENT, AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK -> {
            if (playing) { interrupted = true; callSeen = inCall(); lostAt = if (change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) SystemClock.elapsedRealtime() else 0L; setPlaying(false); onAction?.invoke("focus-lost") }
          }
          AudioManager.AUDIOFOCUS_GAIN -> {
            // Back after a call or a spoken direction: go on. Back with no call in between: it was another player, however short.
            if (interrupted && lostAt != 0L && !callSeen) giveWay()
            else if (interrupted) { interrupted = false; setPlaying(true); onAction?.invoke("focus-back") }
          }
        }
      }.build()
    if (am.requestAudioFocus(req) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) return false // for example during a call
    focus = req
    return true
  }

  private fun dropFocus() {
    val req = focus ?: return
    if (Build.VERSION.SDK_INT >= 26) getSystemService(AudioManager::class.java).abandonAudioFocusRequest(req)
    focus = null
  }

  private fun holdWake() {
    if (wake?.isHeld == true) return
    wake = getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "sangatsaathi:bgvoice").apply { setReferenceCounted(false); acquire(WAKE_LOCK_MAX_MS) }
  }

  private fun releaseWake() { wake?.takeIf { it.isHeld }?.release(); wake = null }

  // Off. `fromNotification`: Turn off was tapped in the notification, so the Off notification with Turn on is shown.
  private fun end(fromNotification: Boolean = false) {
    playing = false
    interrupted = false
    handler.removeCallbacks(tick)
    dropFocus(); releaseWake()
    session?.release(); session = null
    layer?.release(); layer = null
    instance = null
    overlayConfig = null
    running = false
    // Off is remembered: a restart never turns it back on after the person turned it off. The lines stay kept for Turn on.
    prefs(this).edit().putBoolean("on", false).apply()
    stopForeground(STOP_FOREGROUND_REMOVE)
    if (fromNotification) showOff()
    stopSelf()
  }

  override fun onDestroy() {
    handler.removeCallbacks(tick)
    layer?.release(); layer = null
    if (instance === this) instance = null
    // Destroyed by the system rather than turned off: "on" stays saved, so the person's restart choice can bring it back.
    if (running) { running = false; dropFocus(); releaseWake(); session?.release(); session = null }
    super.onDestroy()
  }
}
