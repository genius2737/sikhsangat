package expo.modules.sangattrackbuttons

import android.util.Log
import androidx.annotation.OptIn
import androidx.media3.common.util.UnstableApi
import androidx.media3.session.MediaSession
import java.lang.reflect.Modifier

// expo-audio gives every player of the app (the voice of a lesson, a bell, a background sound) an empty media session of its
// own from the moment it is made. The phone sends a headset's or a car's key to ONE session of the app, and while a sound is
// just starting or loading it takes the first that is there: a Pause in that moment went to an idle player and the recording
// went on (Android 14, 29 December 2026: "Media button session is changed to ...ExpoAudioBasicMediaSession", then the Pause).
// Those empty sessions show nothing and are used by nobody, so they are closed while the player's real session is up. expo-audio
// closes them itself, once more, when such a player takes the lock screen; a second release does nothing.
//
// Media3 keeps its open sessions in one private static map (MediaSession, 1.9.0) and has no public list of them. It is found
// by its type. Should it ever be missing, everything stays as expo-audio made it. Main thread only.
@OptIn(UnstableApi::class)
internal object IdleSessions {
  private const val TAG = "SangatTrackButtons"
  private const val EMPTY = "ExpoAudioBasicMediaSession_" // expo-audio's AudioUtils.kt, buildBasicMediaSession

  private val open: Map<*, *>? by lazy {
    try {
      MediaSession::class.java.declaredFields
        .first { Modifier.isStatic(it.modifiers) && Map::class.java.isAssignableFrom(it.type) }
        .apply { isAccessible = true }
        .get(null) as Map<*, *>
    } catch (e: Exception) {
      Log.w(TAG, "The app's open media sessions could not be read", e)
      null
    }
  }

  fun close() {
    try {
      open?.values?.toList()?.filterIsInstance<MediaSession>()?.filter { it.id.startsWith(EMPTY) }?.forEach { it.release() }
    } catch (e: Exception) {
      Log.w(TAG, "An empty media session stayed open", e)
    }
  }
}
