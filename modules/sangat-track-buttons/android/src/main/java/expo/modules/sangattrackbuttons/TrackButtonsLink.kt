package expo.modules.sangattrackbuttons

import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Log
import androidx.annotation.OptIn
import androidx.media3.common.ForwardingPlayer
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.session.MediaSession
import androidx.media3.session.SessionCommand
import expo.modules.audio.AudioPlayer
import expo.modules.audio.service.AudioControlsService

// Puts Next and Previous into the ONE media session that expo-audio's playback service already has. It makes no second
// session, service or notification. It uses only public parts of expo-audio 57.0.5 and Media3 1.9.0:
//   1. player.serviceConnection.playbackServiceBinder.service.getSessions(): expo-audio's session for this player;
//   2. session.setPlayer(TrackButtonsPlayer): the same player with the two commands added;
//   3. session.setAvailableCommands(): expo-audio's session refuses the two commands to everyone (its
//      AudioMediaSessionCallback takes them away), so they are allowed again for the phone's own media controls. Media3
//      passes that on to the lock screen, the notification and the headset keys.
// expo-audio makes a new session on every setActiveForLockScreen(), so set() is called after each of those.
@OptIn(UnstableApi::class)
internal class TrackButtonsLink(private val tell: (String) -> Unit) {
  private class Want(val player: AudioPlayer, val next: Boolean, val previous: Boolean)

  private val main = Handler(Looper.getMainLooper())
  private val oldPhones = OldPhoneNotification(main)
  private var want: Want? = null
  private var allowed: MediaSession? = null
  private var tries = 0
  private val again = Runnable { attach() }
  private val check = Runnable { attach() }

  // expo-audio has queued the making of its session on the main thread before JavaScript gets here, so this comes after it.
  fun set(player: AudioPlayer, next: Boolean, previous: Boolean) {
    main.post {
      want = Want(player, next, previous)
      tries = 0
      main.removeCallbacks(again)
      main.removeCallbacks(check)
      attach()
      main.postDelayed(check, CHECK_MS)
    }
  }

  fun release() {
    main.post {
      want = null
      allowed = null
      main.removeCallbacks(again)
      main.removeCallbacks(check)
      oldPhones.stop()
    }
  }

  private fun attach() {
    main.removeCallbacks(again)
    val w = want ?: return
    // Another player of the app holds the lock screen now, or nothing does: its session is left alone.
    if (!w.player.isActiveForLockScreen) { allowed = null; oldPhones.stop(); return }
    try {
      val service = w.player.serviceConnection.playbackServiceBinder?.service
      val session = service?.sessions?.firstOrNull { soundOf(it.player) === w.player.ref }
      if (service == null || session == null) { later(); return }
      IdleSessions.close()
      var buttons = session.player as? TrackButtonsPlayer
      if (buttons == null) {
        buttons = TrackButtonsPlayer(session.player, w.player.ref, tell)
        buttons.setButtons(w.next, w.previous)
        session.player = buttons
        // A recording on its own, or radio: no button is added and expo-audio's own stay as they are. Its player is still
        // wrapped, so that Play from the lock screen asks the phone for the sound (TrackButtonsPlayer.play).
        if (!w.next && !w.previous) { oldPhones.stop(); return }
      } else {
        buttons.setButtons(w.next, w.previous)
      }
      oldPhones.show(service, session, w.player, w.next, w.previous)
      if (allowed !== session) {
        // The phone's own controls connect to a new session a moment after it is made.
        val controls = session.mediaNotificationControllerInfo ?: run { later(); return }
        (session.connectedControllers + controls).distinct().forEach { session.setAvailableCommands(it, SESSION, PLAYER) }
        allowed = session
      }
    } catch (e: Exception) {
      Log.w(TAG, "Next and Previous could not be put on the lock screen", e)
      giveUp()
    }
  }

  private fun later() {
    if (++tries > MAX_TRIES) giveUp() else main.postDelayed(again, TRY_MS)
  }

  // The app then shows expo-audio's own Back and Forward 10 seconds, as before this module.
  private fun giveUp() {
    want = null
    main.removeCallbacks(check)
    oldPhones.stop()
    tell("unavailable")
  }

  // expo-audio wraps its player once or twice before it gives it to the session.
  private fun soundOf(player: Player): Player {
    var p = player
    while (p is ForwardingPlayer) p = p.wrappedPlayer
    return p
  }

  private companion object {
    const val TAG = "SangatTrackButtons"
    const val TRY_MS = 50L
    const val MAX_TRIES = 200 // 10 seconds: the first play also starts the playback service
    const val CHECK_MS = 500L

    // What expo-audio's AudioMediaSessionCallback allows, with next and previous track not taken away.
    val SESSION = MediaSession.ConnectionResult.DEFAULT_SESSION_COMMANDS.buildUpon()
      .add(SessionCommand(AudioControlsService.ACTION_SEEK_BACKWARD, Bundle.EMPTY))
      .add(SessionCommand(AudioControlsService.ACTION_SEEK_FORWARD, Bundle.EMPTY))
      .build()
    val PLAYER: Player.Commands = MediaSession.ConnectionResult.DEFAULT_PLAYER_COMMANDS.buildUpon()
      .remove(Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM)
      .remove(Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM)
      .add(Player.COMMAND_SEEK_TO_PREVIOUS)
      .add(Player.COMMAND_SEEK_TO_NEXT)
      .build()
  }
}
