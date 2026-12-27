package expo.modules.sangattrackbuttons

import android.util.Log
import expo.modules.audio.AudioPlayer
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// JavaScript's door to Next and Previous on the lock screen, in the notification and on headsets (docs/LOCK-SCREEN.md).
// The app says for its player which of the two exist now; a press comes back as the event "onTrackButton" with
// action "next" or "previous", and the app moves its own list. "unavailable": the buttons could not be put up. "play": Play
// was pressed there; the app calls play too, which asks the phone for the sound (audio focus).
class TrackButtonsModule : Module() {
  private val link = TrackButtonsLink { action ->
    // The app may hear of it later than it was pressed (src/listen/trackButtons.ts, pressGate).
    Log.i("SangatTrackButtons", action)
    try { sendEvent("onTrackButton", mapOf("action" to action, "at" to System.currentTimeMillis().toDouble())) } catch (e: Exception) { /* the app is closing */ }
  }

  override fun definition() = ModuleDefinition {
    Name("SangatTrackButtons")
    Events("onTrackButton")

    // Call after player.setActiveForLockScreen(), and again whenever what exists changes.
    Function("setTrackButtons") { player: AudioPlayer, next: Boolean, previous: Boolean ->
      link.set(player, next, previous)
    }

    OnDestroy { link.release() }
  }
}
