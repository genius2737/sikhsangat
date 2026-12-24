package expo.modules.sangattrackbuttons

import android.app.Notification
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Intent
import android.graphics.drawable.Icon
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.util.Log
import android.view.KeyEvent
import androidx.annotation.OptIn
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.session.MediaSession
import expo.modules.audio.AudioPlayer
import expo.modules.audio.service.AudioControlsService

// Android 12L and older only. There the lock screen draws its buttons from the notification and not from the media session,
// and expo-audio's notification can only hold Back, Play / Pause and Forward by seconds. So its own notification (the same
// one: same id, same channel, same session) is shown again with Previous, Play / Pause and Next. expo-audio shows its version
// again whenever playing changes; this then follows a moment later. Android 13 and newer never come here.
// A press is an ordinary media key sent to expo-audio's service, so it goes the same way as a headset's key.
@OptIn(UnstableApi::class)
internal class OldPhoneNotification(private val main: Handler) {
  private class Now(val service: AudioControlsService, val session: MediaSession, val player: AudioPlayer, val next: Boolean, val previous: Boolean)

  private var now: Now? = null
  private var heard: Player? = null
  private val draw = Runnable { draw() }
  private val listener = object : Player.Listener {
    override fun onIsPlayingChanged(isPlaying: Boolean) = soon()
    override fun onPlaybackStateChanged(playbackState: Int) = soon()
  }

  fun show(service: AudioControlsService, session: MediaSession, player: AudioPlayer, next: Boolean, previous: Boolean) {
    if (Build.VERSION.SDK_INT > Build.VERSION_CODES.S_V2) return
    now = Now(service, session, player, next, previous)
    if (heard !== player.ref) {
      heard?.removeListener(listener)
      player.ref.addListener(listener)
      heard = player.ref
    }
    soon()
  }

  fun stop() {
    now = null
    main.removeCallbacks(draw)
    heard?.removeListener(listener)
    heard = null
  }

  // Once things are quiet (Android drops a notification that is changed many times in one second), and once more a little
  // later in case expo-audio showed its own again in between. The second time does nothing when ours is still there.
  private fun soon() {
    main.removeCallbacks(draw)
    main.postDelayed(draw, QUIET_MS)
    main.postDelayed(draw, AGAIN_MS)
  }

  private fun draw() {
    val n = now ?: return
    if (!n.player.isActiveForLockScreen) return
    try {
      val manager = n.service.getSystemService(NotificationManager::class.java)
      val id = n.player.hashCode() // AudioControlsService.notificationId
      val shown = manager.activeNotifications.firstOrNull { it.id == id }?.notification ?: return
      val playing = n.player.ref.isPlaying
      val mark = "${n.previous} ${n.next} $playing"
      if (shown.extras.getString(MARK) == mark) return
      val actions = mutableListOf<Notification.Action>()
      if (n.previous) {
        actions += action(n.service, androidx.media3.session.R.drawable.media3_icon_previous, androidx.media3.session.R.string.media3_controls_seek_to_previous_description, KeyEvent.KEYCODE_MEDIA_PREVIOUS)
      }
      actions += if (playing) {
        action(n.service, androidx.media3.session.R.drawable.media3_icon_pause, androidx.media3.session.R.string.media3_controls_pause_description, KeyEvent.KEYCODE_MEDIA_PAUSE)
      } else {
        action(n.service, androidx.media3.session.R.drawable.media3_icon_play, androidx.media3.session.R.string.media3_controls_play_description, KeyEvent.KEYCODE_MEDIA_PLAY)
      }
      if (n.next) {
        actions += action(n.service, androidx.media3.session.R.drawable.media3_icon_next, androidx.media3.session.R.string.media3_controls_seek_to_next_description, KeyEvent.KEYCODE_MEDIA_NEXT)
      }
      val style = Notification.MediaStyle()
        .setMediaSession(n.session.platformToken)
        .setShowActionsInCompactView(*actions.indices.toList().toIntArray())
      val built = Notification.Builder.recoverBuilder(n.service, shown)
        .setActions(*actions.toTypedArray())
        .setStyle(style)
        .setOnlyAlertOnce(true)
        .addExtras(Bundle().apply { putString(MARK, mark) })
        .build()
      manager.notify(id, built)
    } catch (e: Exception) {
      Log.w(TAG, "The notification kept expo-audio's own buttons", e)
    }
  }

  private fun action(service: AudioControlsService, icon: Int, words: Int, key: Int): Notification.Action {
    val intent = Intent(Intent.ACTION_MEDIA_BUTTON)
      .setClass(service, AudioControlsService::class.java)
      .putExtra(Intent.EXTRA_KEY_EVENT, KeyEvent(KeyEvent.ACTION_DOWN, key))
    val press = PendingIntent.getService(service, key, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    return Notification.Action.Builder(Icon.createWithResource(service, icon), service.getString(words), press).build()
  }

  private companion object {
    const val TAG = "SangatTrackButtons"
    const val QUIET_MS = 250L
    const val AGAIN_MS = 1200L
    const val MARK = "sangat.trackButtons"
  }
}
