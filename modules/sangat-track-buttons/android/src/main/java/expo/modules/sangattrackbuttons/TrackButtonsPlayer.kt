package expo.modules.sangattrackbuttons

import androidx.annotation.OptIn
import androidx.media3.common.AudioAttributes
import androidx.media3.common.DeviceInfo
import androidx.media3.common.ForwardingPlayer
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.PlaybackParameters
import androidx.media3.common.Player
import androidx.media3.common.Timeline
import androidx.media3.common.TrackSelectionParameters
import androidx.media3.common.Tracks
import androidx.media3.common.util.UnstableApi
import java.util.IdentityHashMap

// What the phone's media session sees instead of expo-audio's player: the same player with "next track" and "previous
// track" added while the app's list has them. expo-audio plays one recording at a time and knows no list, so a press is
// handed to the app (pressed) and never to the player itself. Everything else goes to expo-audio's player unchanged.
//
// titled: the player expo-audio gave the session (it carries the lock screen's title). sound: the real player under it.
// Main thread only, like every media session player.
@OptIn(UnstableApi::class)
internal class TrackButtonsPlayer(
  private val titled: Player,
  private val sound: Player,
  private val pressed: (String) -> Unit
) : ForwardingPlayer(titled) {
  private var next = false
  private var previous = false
  private val listeners = IdentityHashMap<Player.Listener, Pair<Player.Listener, Player.Listener>>()

  fun setButtons(next: Boolean, previous: Boolean) {
    if (this.next == next && this.previous == previous) return
    this.next = next
    this.previous = previous
    val commands = getAvailableCommands()
    listeners.keys.toList().forEach { it.onAvailableCommandsChanged(commands) }
  }

  override fun getAvailableCommands(): Player.Commands = withButtons(super.getAvailableCommands())

  override fun isCommandAvailable(command: Int): Boolean = getAvailableCommands().contains(command)

  // Play from the lock screen, the notification or a headset starts expo-audio's player directly. expo-audio asks the phone
  // for the sound (audio focus) only when the app calls play, so without this the recording went on through a phone call and
  // over other music once it had been paused and played from there. The app is told, and calls play itself. It is told before the
  // player plays, so that it hears of the press before the player's own report of it (soundHold in src/listen/trackButtons.ts).
  override fun play() { pressed("play"); super.play() }
  override fun setPlayWhenReady(playWhenReady: Boolean) { if (playWhenReady) pressed("play"); super.setPlayWhenReady(playWhenReady) }

  override fun seekToNext() { if (next) pressed("next") }
  override fun seekToNextMediaItem() { if (next) pressed("next") }
  override fun seekToPrevious() { if (previous) pressed("previous") }
  override fun seekToPreviousMediaItem() { if (previous) pressed("previous") }

  private fun withButtons(from: Player.Commands): Player.Commands = from.buildUpon()
    .remove(Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM)
    .remove(Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM)
    .remove(Player.COMMAND_SEEK_TO_NEXT)
    .remove(Player.COMMAND_SEEK_TO_PREVIOUS)
    .addIf(Player.COMMAND_SEEK_TO_NEXT, next)
    .addIf(Player.COMMAND_SEEK_TO_PREVIOUS, previous)
    .build()

  // The session's listener hears the title from expo-audio's player and everything else from the real player. It cannot
  // hear all of it from expo-audio's player: in version 57.0.5 that one passes on only the title (its listener is written
  // with Kotlin's "by", which does not pass on the default methods of a Java interface; seen in its compiled class).
  // The same two objects are handed back when the listener goes, or the old session would stay on the player for good.
  override fun addListener(listener: Player.Listener) {
    if (listeners.containsKey(listener)) return
    val title = Title(listener)
    val rest = Rest(listener)
    listeners[listener] = Pair(title, rest)
    titled.addListener(title)
    sound.addListener(rest)
  }

  override fun removeListener(listener: Player.Listener) {
    val (title, rest) = listeners.remove(listener) ?: return
    titled.removeListener(title)
    sound.removeListener(rest)
  }

  private class Title(private val to: Player.Listener) : Player.Listener {
    override fun onMediaMetadataChanged(mediaMetadata: MediaMetadata) = to.onMediaMetadataChanged(mediaMetadata)
  }

  // Every event a media session listens to (Media3 1.9.0, MediaSessionImpl.PlayerListener) that a sound can have; the
  // picture and subtitle ones are left out.
  private inner class Rest(private val to: Player.Listener) : Player.Listener {
    override fun onAvailableCommandsChanged(availableCommands: Player.Commands) =
      to.onAvailableCommandsChanged(this@TrackButtonsPlayer.getAvailableCommands())
    override fun onPlayerError(error: PlaybackException) = to.onPlayerError(error)
    override fun onMediaItemTransition(mediaItem: MediaItem?, reason: Int) = to.onMediaItemTransition(mediaItem, reason)
    override fun onPlayWhenReadyChanged(playWhenReady: Boolean, reason: Int) = to.onPlayWhenReadyChanged(playWhenReady, reason)
    override fun onPlaybackSuppressionReasonChanged(playbackSuppressionReason: Int) =
      to.onPlaybackSuppressionReasonChanged(playbackSuppressionReason)
    override fun onPlaybackStateChanged(playbackState: Int) = to.onPlaybackStateChanged(playbackState)
    override fun onIsPlayingChanged(isPlaying: Boolean) {
      to.onIsPlayingChanged(isPlaying)
      IdleSessions.close() // of a player made since this recording started
    }
    override fun onIsLoadingChanged(isLoading: Boolean) = to.onIsLoadingChanged(isLoading)
    override fun onPositionDiscontinuity(oldPosition: Player.PositionInfo, newPosition: Player.PositionInfo, reason: Int) =
      to.onPositionDiscontinuity(oldPosition, newPosition, reason)
    override fun onPlaybackParametersChanged(playbackParameters: PlaybackParameters) =
      to.onPlaybackParametersChanged(playbackParameters)
    override fun onSeekBackIncrementChanged(seekBackIncrementMs: Long) = to.onSeekBackIncrementChanged(seekBackIncrementMs)
    override fun onSeekForwardIncrementChanged(seekForwardIncrementMs: Long) =
      to.onSeekForwardIncrementChanged(seekForwardIncrementMs)
    override fun onMaxSeekToPreviousPositionChanged(maxSeekToPreviousPositionMs: Long) =
      to.onMaxSeekToPreviousPositionChanged(maxSeekToPreviousPositionMs)
    override fun onTimelineChanged(timeline: Timeline, reason: Int) = to.onTimelineChanged(timeline, reason)
    override fun onPlaylistMetadataChanged(mediaMetadata: MediaMetadata) = to.onPlaylistMetadataChanged(mediaMetadata)
    override fun onRepeatModeChanged(repeatMode: Int) = to.onRepeatModeChanged(repeatMode)
    override fun onShuffleModeEnabledChanged(shuffleModeEnabled: Boolean) = to.onShuffleModeEnabledChanged(shuffleModeEnabled)
    override fun onAudioSessionIdChanged(audioSessionId: Int) = to.onAudioSessionIdChanged(audioSessionId)
    override fun onAudioAttributesChanged(audioAttributes: AudioAttributes) = to.onAudioAttributesChanged(audioAttributes)
    override fun onVolumeChanged(volume: Float) = to.onVolumeChanged(volume)
    override fun onDeviceInfoChanged(deviceInfo: DeviceInfo) = to.onDeviceInfoChanged(deviceInfo)
    override fun onDeviceVolumeChanged(volume: Int, muted: Boolean) = to.onDeviceVolumeChanged(volume, muted)
    override fun onTracksChanged(tracks: Tracks) = to.onTracksChanged(tracks)
    override fun onTrackSelectionParametersChanged(parameters: TrackSelectionParameters) =
      to.onTrackSelectionParametersChanged(parameters)
  }
}
