package expo.modules.sangatbgvoice

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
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

// The background voice's foreground service (Android). It does not speak: the app's JavaScript does. The service keeps the
// app alive with the screen off and shows a media-style notification with Pause/Play and Stop, and holds a PARTIAL wake
// lock only while the voice is playing. It also sends a "tick" twice a second: React Native's own timers stop when the app
// is in the background, so the app counts its beats from these.
// Audio focus: asked for only when nothing else is playing, so the voice never stops or lowers another app's sound. When
// other sound is playing or starts, the voice stops (giveWay) and stays stopped until the person presses Play; for a call or a
// spoken direction it stops until that is over.
// NOT verified on a real phone yet: see notes/120-background-voice-track.md.
class BgVoiceService : Service() {
  companion object {
    const val CHANNEL = "bgvoice"
    const val ID = 7120
    const val ACTION_START = "expo.modules.sangatbgvoice.START"
    const val ACTION_PLAY = "expo.modules.sangatbgvoice.PLAY"
    const val ACTION_PAUSE = "expo.modules.sangatbgvoice.PAUSE"
    const val ACTION_STOP = "expo.modules.sangatbgvoice.STOP"
    // The wake lock never outlives this; each tick while playing renews it.
    const val WAKE_LOCK_MAX_MS = 10L * 60L * 1000L
    const val TICK_MS = 500L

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
    // False while only the words run and nothing is heard: then other sound does not matter.
    @Volatile var sound = true

    fun setOverlay(json: String?) {
      overlayConfig = json
      val layer = instance?.layer
      if (json != null) layer?.configure(json) else layer?.configure("{}")
    }

    fun intent(context: Context, action: String, title: String = "", text: String = "", pause: String = "Pause", play: String = "Play", stop: String = "Stop"): Intent =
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
  private var stopLabel = "Stop"
  private var playing = false
  val isPlaying: Boolean get() = playing
  private var interrupted = false // a short interruption (a call): keep the focus request so we hear when it ends
  private val handler = Handler(Looper.getMainLooper())
  private val tick = object : Runnable {
    override fun run() {
      if (!running) return
      if (playing) wake?.acquire(WAKE_LOCK_MAX_MS)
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
      ACTION_START -> { begin(); setPlaying(true) }
      // Only a tap on the notification is reported back; the app's own calls are not, or they would overwrite its state.
      ACTION_PLAY -> { interrupted = false; if (intent.getBooleanExtra("tap", false)) onAction?.invoke("play"); setPlaying(true) }
      ACTION_PAUSE -> { val tap = intent.getBooleanExtra("tap", false); if (tap) interrupted = false; setPlaying(false); if (tap) onAction?.invoke("pause") }
      ACTION_STOP -> { if (intent.getBooleanExtra("tap", false)) onAction?.invoke("stop"); end() }
    }
    return START_NOT_STICKY // never restarted by the system: only a tap on Start begins it
  }

  private fun begin() {
    val nm = getSystemService(NotificationManager::class.java)
    if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(NotificationChannel(CHANNEL, title.ifEmpty { "Background voice" }, NotificationManager.IMPORTANCE_LOW))
    // Start pressed again while it already runs (for example after the app was reopened): replace, never double up.
    session?.release()
    layer?.release()
    session = MediaSession(this, "SangatBgVoice").apply { isActive = true }
    running = true
    instance = this
    layer = OverlayLayer(this).also { l -> overlayConfig?.let { l.configure(it) } }
    show(true)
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
    if (on) { if (!sound) dropFocus(); holdWake() } else { if (!interrupted) dropFocus(); releaseWake() }
    session?.setPlaybackState(PlaybackState.Builder()
      .setActions(PlaybackState.ACTION_PLAY or PlaybackState.ACTION_PAUSE or PlaybackState.ACTION_STOP)
      .setState(if (on) PlaybackState.STATE_PLAYING else PlaybackState.STATE_PAUSED, 0, 1f).build())
    show(false)
  }

  private fun pending(action: String, code: Int): PendingIntent =
    PendingIntent.getService(this, code, intent(this, action).putExtra("tap", true), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

  private fun show(first: Boolean) {
    val builder = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, CHANNEL) else @Suppress("DEPRECATION") Notification.Builder(this)
    val toggle = if (playing) Notification.Action.Builder(null, pauseLabel, pending(ACTION_PAUSE, 1)).build()
                 else Notification.Action.Builder(null, playLabel, pending(ACTION_PLAY, 2)).build()
    val stop = Notification.Action.Builder(null, stopLabel, pending(ACTION_STOP, 3)).build()
    val n = builder.setContentTitle(title).setContentText(text).setSmallIcon(applicationInfo.icon)
      .setOngoing(true).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PUBLIC)
      .addAction(toggle).addAction(stop)
      .setStyle(Notification.MediaStyle().setMediaSession(session?.sessionToken).setShowActionsInCompactView(0, 1))
      .build()
    if (first) {
      if (Build.VERSION.SDK_INT >= 29) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK) else startForeground(ID, n)
    } else {
      getSystemService(NotificationManager::class.java).notify(ID, n)
    }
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
            if (playing) { interrupted = true; setPlaying(false); onAction?.invoke("focus-lost") }
          }
          AudioManager.AUDIOFOCUS_GAIN -> {
            if (interrupted) { interrupted = false; setPlaying(true); onAction?.invoke("focus-back") }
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

  private fun end() {
    playing = false
    interrupted = false
    handler.removeCallbacks(tick)
    dropFocus(); releaseWake()
    session?.release(); session = null
    layer?.release(); layer = null
    instance = null
    overlayConfig = null
    running = false
    stopForeground(STOP_FOREGROUND_REMOVE)
    stopSelf()
  }

  override fun onDestroy() {
    handler.removeCallbacks(tick)
    layer?.release(); layer = null
    if (instance === this) instance = null
    if (running) { running = false; dropFocus(); releaseWake(); session?.release(); session = null }
    super.onDestroy()
  }
}
