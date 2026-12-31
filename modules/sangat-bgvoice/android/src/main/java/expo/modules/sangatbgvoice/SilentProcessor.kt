package expo.modules.sangatbgvoice

import android.content.Context
import android.util.Log
import androidx.media3.common.C
import androidx.media3.common.Format
import androidx.media3.common.MimeTypes
import androidx.media3.common.audio.AudioProcessor
import androidx.media3.common.audio.BaseAudioProcessor
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.DefaultRenderersFactory
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.audio.AudioOffloadSupport
import androidx.media3.exoplayer.audio.AudioSink
import androidx.media3.exoplayer.audio.DefaultAudioSink
import androidx.media3.exoplayer.audio.ForwardingAudioSink
import java.nio.ByteBuffer
import java.util.WeakHashMap

// Silent while it plays, for a recording of any length (docs/SILENT-SOUND.md): the phone's player (Media3, in expo-audio) hands the
// decoded sound through here, before its step for slower speeds, and what comes out is the sound of ShiftLive.kt. The recording itself
// stays loaded, so its place, its length and the lock screen are its own. While `on` is false the player leaves this step out
// altogether: the normal sound is not touched.
@UnstableApi
internal class SilentProcessor : BaseAudioProcessor() {
  // Set on the app's main thread, read on the player's own when it sets up the sound of a recording.
  @Volatile var on = false
  // Where in the recording the sound that is handed in now belongs (the player's own thread).
  var atUs = 0L
  val bars = LiveBars()
  private var shift: ShiftLive? = null
  private var begun = false
  private var measure: LiveMeasure? = null

  override fun onConfigure(inputAudioFormat: AudioProcessor.AudioFormat): AudioProcessor.AudioFormat {
    if (!on) return AudioProcessor.AudioFormat.NOT_SET
    if (inputAudioFormat.encoding != C.ENCODING_PCM_16BIT || inputAudioFormat.sampleRate < 8000) throw AudioProcessor.UnhandledAudioFormatException(inputAudioFormat)
    return AudioProcessor.AudioFormat(Shift.OUT_RATE, 1, C.ENCODING_PCM_16BIT)
  }

  // Also after a jump, a pause at another speed, and for every new recording.
  override fun onFlush(streamMetadata: AudioProcessor.StreamMetadata) {
    begun = false
    val rate = inputAudioFormat.sampleRate
    if (outputAudioFormat == AudioProcessor.AudioFormat.NOT_SET) return
    if (shift?.rate == rate) shift?.clear() else shift = ShiftLive(rate)
    // Only for scripts/phone/silent-long.mjs: adb shell setprop log.tag.SangatSilent DEBUG
    measure = if (Log.isLoggable(TAG, Log.DEBUG)) LiveMeasure() else null
  }

  override fun queueInput(inputBuffer: ByteBuffer) {
    val s = shift
    val channels = inputAudioFormat.channelCount
    val frames = inputBuffer.remaining() / (2 * channels)
    if (s == null || frames == 0) return
    if (!begun) { begun = true; bars.begin(atUs / 1e6, s.rate) }
    val out = replaceOutputBuffer(s.most(frames) * 2)
    var p = inputBuffer.position()
    for (k in 0 until frames) {
      var sum = 0
      for (c in 0 until channels) { sum += inputBuffer.getShort(p); p += 2 }
      val v = sum / (32768.0 * channels)
      s.put(v, out)
      bars.add(v, s.loud)
    }
    inputBuffer.position(inputBuffer.limit())
    out.flip()
    tell(out)
  }

  override fun onQueueEndOfStream() {
    val s = shift ?: return
    if (!begun) return
    val out = replaceOutputBuffer(s.mostAtEnd * 2)
    s.end(out)
    out.flip()
    tell(out)
  }

  override fun onReset() { shift = null; begun = false; measure = null; bars.wipe() }

  private fun tell(out: ByteBuffer) {
    val m = measure ?: return
    m.add(out)
    if (m.seconds >= 2) Log.d(TAG, "at=${atUs / 1000} from=${inputAudioFormat.sampleRate}/${inputAudioFormat.channelCount} ${m.tell()}")
  }

  private companion object { const val TAG = "SangatSilent" }
}

// The player's way out to the speaker, with the step above in it. While Silent is on, nothing may go to the speaker undecoded: that
// would pass the step by.
@UnstableApi
private class SilentSink(sink: AudioSink, private val p: SilentProcessor) : ForwardingAudioSink(sink) {
  private var offsetUs = 0L
  private fun passesBy(f: Format) = p.on && f.sampleMimeType != MimeTypes.AUDIO_RAW

  override fun supportsFormat(format: Format) = !passesBy(format) && super.supportsFormat(format)
  override fun getFormatSupport(format: Format): Int = if (passesBy(format)) AudioSink.SINK_FORMAT_UNSUPPORTED else super.getFormatSupport(format)
  override fun getFormatOffloadSupport(format: Format): AudioOffloadSupport =
    if (p.on) AudioOffloadSupport.DEFAULT_UNSUPPORTED else super.getFormatOffloadSupport(format)
  override fun configure(inputFormat: Format, specifiedBufferSize: Int, outputChannels: IntArray?) {
    if (passesBy(inputFormat)) throw AudioSink.ConfigurationException("not decoded, so it cannot be silent", inputFormat)
    super.configure(inputFormat, specifiedBufferSize, outputChannels)
  }
  override fun setOutputStreamOffsetUs(outputStreamOffsetUs: Long) { offsetUs = outputStreamOffsetUs; super.setOutputStreamOffsetUs(outputStreamOffsetUs) }
  override fun handleBuffer(buffer: ByteBuffer, presentationTimeUs: Long, encodedAccessUnitCount: Int): Boolean {
    p.atUs = presentationTimeUs - offsetUs
    return super.handleBuffer(buffer, presentationTimeUs, encodedAccessUnitCount)
  }
}

// Every player of expo-audio is built here (plugins/withSilentProcessor.js puts the call into its AudioPlayer.kt). Only the one that is
// asked to be silent is.
@UnstableApi
object SilentPlayers {
  private val all = WeakHashMap<ExoPlayer, SilentProcessor>()
  private fun of(player: Any?) = synchronized(all) { all[player] }

  @JvmStatic
  fun build(context: Context, builder: ExoPlayer.Builder): ExoPlayer {
    val p = SilentProcessor()
    val renderers = object : DefaultRenderersFactory(context) {
      override fun buildAudioSink(context: Context, enableFloatOutput: Boolean, enableAudioOutputPlaybackParams: Boolean): AudioSink =
        SilentSink(DefaultAudioSink.Builder(context).setEnableFloatOutput(enableFloatOutput).setEnableAudioOutputPlaybackParameters(enableAudioOutputPlaybackParams)
          .setAudioProcessors(arrayOf<AudioProcessor>(p)).build(), p)
    }
    return builder.setRenderersFactory(renderers).build().also { synchronized(all) { all[it] = p } }
  }

  // On the main thread. What was loaded is stopped, so that nothing of it goes on in the other sound: the app loads the recording
  // next, and the player then sets up its sound anew. True: from now on this player is as asked.
  fun set(player: Any?, on: Boolean): Boolean {
    val p = of(player) ?: return !on
    if (p.on != on) { p.on = on; (player as ExoPlayer).stop() }
    return true
  }
  fun bars(player: Any?, seconds: Double, count: Int) = of(player)?.bars?.at(seconds, count) ?: ""
}
