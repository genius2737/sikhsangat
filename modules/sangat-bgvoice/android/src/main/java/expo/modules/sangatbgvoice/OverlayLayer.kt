package expo.modules.sangatbgvoice

import android.content.Context
import android.graphics.Color
import android.graphics.PixelFormat
import android.media.AudioManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.speech.tts.TextToSpeech
import android.util.DisplayMetrics
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.TextView
import org.json.JSONObject
import java.util.Random

// Positive affirmations over other apps (Android "Display over other apps"), and the voice once the app is closed. It lives
// inside the background voice's foreground service (BgVoiceService), so it runs with the notification and its Stop button.
// The app hands over the lines and their timing (src/affirmations/overlay.ts) once, and again every so often while it is
// open; this class then counts the time itself, so it keeps going after the app is closed. It draws one short faint line at
// a time and nothing else. While the app's own JavaScript is alive, the app speaks the voice itself; only when the app has
// been closed does this class speak the same line with the phone's own text-to-speech.
//
// SAFETY LIMITS, the same as the in-app layer (src/affirmations/everywhere.ts CAPS) and checked again here, so nothing the
// app sends can get past them: at most 2 lines a second (in practice one every 4 seconds or more), at least 500 ms apart,
// opacity 0.22 at most, a fade of at least 180 ms in and out, no saturated red, one short line, never a millisecond flash.
// The window takes no tap and no keyboard focus, and is hidden from screen readers.
// NOT verified on a real phone yet: see docs/AFFIRMATIONS.md.
class OverlayLayer(private val context: Context) {
  companion object {
    const val MAX_OPACITY = 0.22f
    const val MIN_FADE_MS = 180L
    const val MIN_GAP_MS = 500L
    const val MAX_PER_SECOND = 2
    const val MIN_SLOT_MS = 4000L // the same floor as the app's "quick" speed
    const val MAX_VOICE_VOLUME = 0.6f // the same calm ceiling as the app's voice slider
  }

  private class Cfg(
    val lines: List<String>, val first: Long, val startedAt: Long, val gap: Long, val fade: Long, val hold: Long,
    val peak: Float, val sizeSp: Float, val colour: Int, val from: Float, val span: Float, val still: Boolean, val draw: Boolean,
    val voiceOn: Boolean, val voiceVolume: Float, val voiceRate: Float, val voiceId: String,
    // Run all day (src/affirmations/bgvoice.ts allDayMayRun): the chosen hours and the battery stop, kept here too so they
    // still hold once the app has been closed and its JavaScript is gone.
    val allDay: Boolean, val schedOn: Boolean, val schedStart: Int, val schedEnd: Int, val stopBelow: Int,
  )

  // Called (on the main thread) when the battery stop is reached, so the service can end itself.
  var onBatteryStop: (() -> Unit)? = null
  private var lastBatteryCheck = 0L
  private var failedAt = 0L

  private val handler = Handler(Looper.getMainLooper())
  private val windows = context.getSystemService(WindowManager::class.java)
  private val rnd = Random()
  private val starts = ArrayList<Long>()
  private var cfg: Cfg? = null
  private var view: TextView? = null
  private var playing = true
  private var released = false
  private var failed = false
  private var nextSlot = 0L
  private var tts: TextToSpeech? = null
  private var ttsReady = false

  private val tick = Runnable {
    val c = cfg
    if (c != null && !released) {
      val now = System.currentTimeMillis()
      if (c.allDay && batteryLow(c, now)) { onBatteryStop?.invoke(); return@Runnable }
      val late = now - (c.startedAt + nextSlot * c.gap)
      // A slot that went by while the phone slept is skipped, never shown late. Outside the chosen hours nothing shows.
      if (late < c.gap / 2 && (!c.allDay || inHours(c, now))) show(c, nextSlot)
      schedule()
    }
  }

  // Called from any thread with the JSON the app built.
  fun configure(json: String) { handler.post { applyConfig(json) } }
  fun setPlaying(on: Boolean) { handler.post { playing = on; if (!on) { hideNow(); try { tts?.stop() } catch (e: Exception) {} } } }
  fun release() {
    handler.post {
      released = true
      handler.removeCallbacks(tick)
      hideNow()
      cfg = null
      try { tts?.stop(); tts?.shutdown() } catch (e: Exception) {}
      tts = null
    }
  }

  private fun applyConfig(json: String) {
    if (released) return
    handler.removeCallbacks(tick)
    try {
      val o = JSONObject(json)
      val arr = o.getJSONArray("lines")
      val lines = ArrayList<String>()
      for (i in 0 until arr.length()) {
        val s = arr.getString(i).replace(Regex("\\s+"), " ").trim().take(60)
        if (s.isNotEmpty()) lines.add(s)
      }
      if (lines.isEmpty()) { cfg = null; hideNow(); return }
      val fade = maxOf(MIN_FADE_MS, o.optLong("fadeMs", 1200L))
      val hold = maxOf(0L, o.optLong("holdMs", 1800L))
      // A line's whole life is fade in + hold + fade out, and the next one never starts before that is over.
      val gap = maxOf(MIN_SLOT_MS, MIN_GAP_MS, fade * 2 + hold, o.optLong("gapMs", MIN_SLOT_MS))
      val reduced = o.optBoolean("still", false) || Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f
      val v = o.optJSONObject("voice")
      val ad = o.optJSONObject("allDay")
      val sc = ad?.optJSONObject("schedule")
      cfg = Cfg(
        lines, o.optLong("first", 0L), o.getLong("startedAt"), gap, fade, hold,
        o.optDouble("peak", 0.18).toFloat().coerceIn(0f, MAX_OPACITY), o.optDouble("sizeSp", 22.0).toFloat().coerceIn(16f, 40f),
        safeColour(o.optString("colour", "#F5EFE4")), o.optDouble("bandFrom", 18.0).toFloat().coerceIn(0f, 90f), o.optDouble("bandSpan", 56.0).toFloat().coerceIn(0f, 60f),
        reduced, o.optBoolean("draw", false),
        v != null && v.optBoolean("on", false), (v?.optDouble("volume", 0.25) ?: 0.25).toFloat().coerceIn(0.05f, MAX_VOICE_VOLUME),
        (v?.optDouble("rate", 0.95) ?: 0.95).toFloat().coerceIn(0.5f, 1.5f), v?.optString("voiceId", "") ?: "",
        ad != null && ad.optBoolean("on", false), sc != null && sc.optBoolean("on", false),
        (sc?.optInt("start", 0) ?: 0).coerceIn(0, 1439), (sc?.optInt("end", 0) ?: 0).coerceIn(0, 1439),
        (ad?.optInt("stopBelow", 20) ?: 20).coerceIn(0, 100),
      )
      failed = false
      if (!cfg!!.draw) hideNow()
      schedule()
    } catch (e: Exception) { cfg = null; hideNow() }
  }

  // Cream, navy or gold are what the app sends; anything that is a strong red becomes cream.
  private fun safeColour(s: String): Int {
    val c = try { Color.parseColor(s) } catch (e: Exception) { Color.parseColor("#F5EFE4") }
    return if (Color.red(c) > 170 && Color.green(c) < 90 && Color.blue(c) < 90) Color.parseColor("#F5EFE4") else c
  }

  // The next line starts on the next time slot since Start: the same slots the app's voice speaks on, so they match.
  private fun schedule() {
    val c = cfg ?: return
    val now = System.currentTimeMillis()
    nextSlot = maxOf(1L, (now - c.startedAt) / c.gap + 1)
    handler.postDelayed(tick, maxOf(0L, c.startedAt + nextSlot * c.gap - now))
  }

  // The same rule as inSchedule() in src/affirmations/bgvoice.ts: minutes after midnight, overnight allowed, start == end
  // means the whole day.
  private fun inHours(c: Cfg, now: Long): Boolean {
    if (!c.schedOn || c.schedStart == c.schedEnd) return true
    val cal = java.util.Calendar.getInstance().apply { timeInMillis = now }
    val m = cal.get(java.util.Calendar.HOUR_OF_DAY) * 60 + cal.get(java.util.Calendar.MINUTE)
    return if (c.schedStart < c.schedEnd) m >= c.schedStart && m < c.schedEnd else m >= c.schedStart || m < c.schedEnd
  }

  // The same rule as batteryStops() in src/affirmations/bgvoice.ts: below the chosen level and not charging; an unknown
  // level never stops it; 0 means never. Looked at twice a minute.
  private fun batteryLow(c: Cfg, now: Long): Boolean {
    if (c.stopBelow <= 0 || now - lastBatteryCheck < 30_000L) return false
    lastBatteryCheck = now
    return try {
      val bm = context.getSystemService(android.os.BatteryManager::class.java)
      val pct = bm.getIntProperty(android.os.BatteryManager.BATTERY_PROPERTY_CAPACITY)
      !bm.isCharging && pct in 0..100 && pct < c.stopBelow
    } catch (e: Exception) { false }
  }

  private fun allowedToDraw(now: Long): Boolean {
    // A window that could not be added (permission taken back for a moment, a system dialog) is tried again a minute later,
    // so one refusal never ends the words for the rest of the day.
    if (failed && now - failedAt > 60_000L) failed = false
    if (failed || BgVoiceService.appForeground) return false // inside the app the app's own layer does it
    if (Build.VERSION.SDK_INT >= 23 && !Settings.canDrawOverlays(context)) return false
    while (starts.isNotEmpty() && now - starts[0] >= 1000) starts.removeAt(0)
    if (starts.isNotEmpty() && now - starts[starts.size - 1] < MIN_GAP_MS) return false
    if (starts.size >= MAX_PER_SECOND) return false
    starts.add(now)
    return true
  }

  private fun show(c: Cfg, slot: Long) {
    if (!playing) return
    val text = c.lines[(((slot - c.first) % c.lines.size) + c.lines.size).toInt() % c.lines.size]
    if (c.voiceOn && !BgVoiceService.jsAlive) speak(c, text)
    if (!c.draw || !allowedToDraw(System.currentTimeMillis())) return
    hideNow()
    val dm: DisplayMetrics = context.resources.displayMetrics
    val tv = TextView(context)
    tv.text = text
    tv.setTextColor(c.colour)
    tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, c.sizeSp)
    tv.setLineSpacing(0f, 1.9f) // Gurmukhi lines need at least 1.9
    tv.maxLines = 2
    tv.maxWidth = (dm.widthPixels * 0.6f).toInt()
    tv.alpha = 0f
    tv.importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
    val type = if (Build.VERSION.SDK_INT >= 26) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else @Suppress("DEPRECATION") WindowManager.LayoutParams.TYPE_PHONE
    val lp = WindowManager.LayoutParams(
      WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT, type,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT,
    )
    lp.gravity = Gravity.TOP or Gravity.START
    lp.x = ((8f + rnd.nextFloat() * 30f) / 100f * dm.widthPixels).toInt()
    lp.y = ((c.from + rnd.nextFloat() * c.span) / 100f * dm.heightPixels).toInt()
    // Android 12 and later block taps that pass through another app's window unless that window's own alpha is at most 0.8.
    // The window itself is therefore made no stronger than the opacity cap, and the text inside fades up to peak / cap, so
    // what is seen is exactly `peak` (never above MAX_OPACITY) and taps on the app underneath always get through.
    lp.alpha = MAX_OPACITY
    val inner = (c.peak / MAX_OPACITY).coerceIn(0f, 1f)
    try { windows.addView(tv, lp) } catch (e: Exception) { failed = true; failedAt = System.currentTimeMillis(); return } // permission taken back, or no window allowed
    view = tv
    if (c.still) {
      tv.alpha = inner // a steady faint line, no fade, for the same total time
      handler.postDelayed({ if (view === tv) hideNow() }, c.fade * 2 + c.hold)
    } else {
      tv.animate().alpha(inner).setDuration(c.fade).withEndAction {
        handler.postDelayed({
          if (view === tv) tv.animate().alpha(0f).setDuration(c.fade).withEndAction { if (view === tv) hideNow() }.start()
        }, c.hold)
      }.start()
    }
  }

  // The phone's own voice, at the chosen low volume, only after the app has been closed (see BgVoiceService.jsAlive). Never
  // over a phone call or any other sound (the service also stops it when another player starts).
  private fun speak(c: Cfg, text: String) {
    val am = context.getSystemService(AudioManager::class.java)
    if (am.mode != AudioManager.MODE_NORMAL) return
    if (tts == null) {
      tts = TextToSpeech(context.applicationContext) { status -> ttsReady = status == TextToSpeech.SUCCESS }
      return // the first line only starts the voice; the next one is spoken
    }
    val t = tts ?: return
    if (!ttsReady) return
    if (am.isMusicActive && !t.isSpeaking) return
    try {
      t.setSpeechRate(c.voiceRate)
      if (c.voiceId.isNotEmpty()) t.voices?.firstOrNull { it.name == c.voiceId }?.let { t.voice = it }
      val params = Bundle()
      params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, c.voiceVolume.coerceAtMost(MAX_VOICE_VOLUME))
      t.speak(text, TextToSpeech.QUEUE_FLUSH, params, "affirmation")
    } catch (e: Exception) {}
  }

  private fun hideNow() {
    val v = view ?: return
    view = null
    try { v.animate().cancel() } catch (e: Exception) {}
    try { windows.removeView(v) } catch (e: Exception) {}
  }
}
