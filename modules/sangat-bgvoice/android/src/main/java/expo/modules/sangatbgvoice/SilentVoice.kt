package expo.modules.sangatbgvoice

import android.content.Context
import android.media.AudioFormat
import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import java.io.File
import java.nio.ByteOrder
import java.security.MessageDigest
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

// Completely silent, on the phone itself: a recording that is on the phone, or a line read by the phone's own voice, is made into the
// silent sound of Shift.kt once and kept in the app's cache. Nothing is sent anywhere. One at a time, never on the app's own threads.
object SilentVoice {
  val work = Executors.newSingleThreadExecutor()
  private const val MOST_SECONDS = 20 * 60
  private const val KEEP_BYTES = 150L * 1024 * 1024

  private fun place(c: Context) = File(c.cacheDir, "silent").apply { mkdirs() }
  private fun name(key: String) = MessageDigest.getInstance("SHA-1").digest(key.toByteArray()).joinToString("") { "%02x".format(it) }

  // `make` puts the ordinary sound of `key` on the phone and answers where it is.
  private fun kept(c: Context, key: String, make: () -> File): Map<String, Any> {
    val wav = File(place(c), name("2|$key") + ".wav")
    val bars = File(wav.path + ".txt")
    if (!wav.exists() || !bars.exists()) {
      val (pcm, count, rate) = decode(make())
      if (count < rate / 20) throw IllegalStateException("the recording is empty")
      bars.writeText(Shift.strengths(pcm, count, rate))
      Shift.toWav(pcm, count, rate, wav)
      tidy(c, wav)
    }
    wav.setLastModified(System.currentTimeMillis())
    return mapOf("uri" to android.net.Uri.fromFile(wav).toString(), "levels" to bars.readText(), "seconds" to (wav.length() - 44) / 2.0 / Shift.OUT_RATE)
  }

  // The oldest go when there is too much; never the newest one.
  private fun tidy(c: Context, newest: File) {
    val all = place(c).listFiles { f -> f.name.endsWith(".wav") }?.sortedByDescending { it.lastModified() } ?: return
    var sum = 0L
    for (f in all) { sum += f.length(); if (sum > KEEP_BYTES && f != newest) { f.delete(); File(f.path + ".txt").delete() } }
  }

  fun ofFile(c: Context, path: String): Map<String, Any> {
    val f = File(path)
    return kept(c, "file|${f.name}|${f.length()}") { f }
  }

  fun ofLine(c: Context, text: String, voice: String, rate: Double): Map<String, Any> =
    kept(c, "line|$voice|$rate|$text") { say(c, text, voice, rate.toFloat()) }

  // ---------- the phone's own voice, into a file ----------
  private var tts: TextToSpeech? = null
  private fun reader(c: Context): TextToSpeech {
    tts?.let { return it }
    val ready = CountDownLatch(1)
    var ok = false
    val t = TextToSpeech(c.applicationContext) { status -> ok = status == TextToSpeech.SUCCESS; ready.countDown() }
    if (!ready.await(20, TimeUnit.SECONDS) || !ok) { t.shutdown(); throw IllegalStateException("the phone has no voice") }
    tts = t
    return t
  }
  private fun say(c: Context, text: String, voice: String, rate: Float): File {
    val t = reader(c)
    val v = if (voice.isEmpty()) t.defaultVoice else t.voices?.firstOrNull { it.name == voice } ?: t.defaultVoice
    if (v != null) t.voice = v
    t.setSpeechRate(rate)
    val to = File(place(c), "line.tmp.wav").apply { delete() }
    val done = CountDownLatch(1)
    var ok = false
    t.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
      override fun onStart(id: String?) {}
      override fun onDone(id: String?) { ok = true; done.countDown() }
      @Deprecated("Deprecated in Java")
      override fun onError(id: String?) { done.countDown() }
      override fun onError(id: String?, code: Int) { done.countDown() }
    })
    val asked = t.synthesizeToFile(text, Bundle(), to, "silent-line")
    if (asked != TextToSpeech.SUCCESS || !done.await(30, TimeUnit.SECONDS) || !ok) {
      try { t.shutdown() } catch (_: Exception) {}
      tts = null // asked anew the next time: the phone may have ended its voice service
      throw IllegalStateException("the phone's voice did not answer")
    }
    return to
  }

  // ---------- any recording the phone can play, as one channel ----------
  private class Samples(var a: ShortArray, var n: Int) {
    fun add(v: Int) { if (n == a.size) a = a.copyOf(a.size * 2); a[n++] = v.toShort() }
  }
  private fun decode(f: File): Triple<ShortArray, Int, Int> {
    val ex = MediaExtractor()
    var codec: MediaCodec? = null
    try {
      ex.setDataSource(f.path)
      val track = (0 until ex.trackCount).firstOrNull { ex.getTrackFormat(it).getString(MediaFormat.KEY_MIME)?.startsWith("audio/") == true } ?: throw IllegalStateException("no sound in the file")
      ex.selectTrack(track)
      val format = ex.getTrackFormat(track)
      var rate = format.getInteger(MediaFormat.KEY_SAMPLE_RATE)
      var channels = format.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
      var float = false
      val out = Samples(ShortArray(rate * 30), 0)
      val c = MediaCodec.createDecoderByType(format.getString(MediaFormat.KEY_MIME)!!)
      codec = c
      c.configure(format, null, null, 0)
      c.start()
      val info = MediaCodec.BufferInfo()
      var fed = false
      var idle = 0
      while (true) {
        if (!fed) {
          val i = c.dequeueInputBuffer(10000)
          if (i >= 0) {
            val n = ex.readSampleData(c.getInputBuffer(i)!!, 0)
            if (n < 0) { c.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); fed = true }
            else { c.queueInputBuffer(i, 0, n, ex.sampleTime, 0); ex.advance() }
          }
        }
        val o = c.dequeueOutputBuffer(info, 10000)
        if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
          val g = c.outputFormat
          rate = g.getInteger(MediaFormat.KEY_SAMPLE_RATE)
          channels = g.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
          float = g.containsKey(MediaFormat.KEY_PCM_ENCODING) && g.getInteger(MediaFormat.KEY_PCM_ENCODING) == AudioFormat.ENCODING_PCM_FLOAT
        } else if (o >= 0) {
          idle = 0
          val b = c.getOutputBuffer(o)!!.order(ByteOrder.LITTLE_ENDIAN)
          b.position(info.offset); b.limit(info.offset + info.size)
          val frames = info.size / (channels * if (float) 4 else 2)
          for (k in 0 until frames) {
            var sum = 0f
            for (ch in 0 until channels) sum += if (float) b.float * 32767f else b.short.toFloat()
            out.add((sum / channels).toInt().coerceIn(-32768, 32767))
          }
          c.releaseOutputBuffer(o, false)
          if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) break
          if (out.n > rate * MOST_SECONDS) throw IllegalStateException("the recording is too long")
        } else if (++idle > 1000) throw IllegalStateException("the phone could not read the recording")
      }
      return Triple(out.a, out.n, rate)
    } finally {
      try { codec?.stop() } catch (_: Exception) {}
      codec?.release()
      ex.release()
    }
  }
}
