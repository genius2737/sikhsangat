package expo.modules.sangatbgvoice

import java.io.File
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

// The completely silent voice: the same steps as src/silent/shift.ts, where they are explained. Kotlin alone, nothing of Android, so
// that scripts/phone/shift-check.mjs can compare the two on a computer. A recording that is made silent while it plays: ShiftLive.kt.
object Shift {
  const val OUT_RATE = 48000
  internal const val BASE = 18500.0
  internal const val MID = 1650.0
  internal const val HALF = 1350.0
  internal const val PEAK = 0.25
  internal const val EVEN_S = 0.02
  internal const val AHEAD_S = 0.03
  internal const val FADE_S = 0.02
  internal const val BARS = 12

  internal fun lowpass(rate: Int): Array<DoubleArray> {
    val w = 2 * PI * HALF / rate
    val c = cos(w)
    return Array(4) { n ->
      val al = sin(w) * cos((2 * n + 1) * PI / 16)
      val a0 = 1 + al
      doubleArrayOf((1 - c) / 2 / a0, (1 - c) / a0, (1 - c) / 2 / a0, -2 * c / a0, (1 - al) / a0)
    }
  }

  internal fun cubic(h: DoubleArray, t: Double): Double {
    val a = h[1]
    val b = (h[2] - h[0]) / 2
    val c = h[0] - 2.5 * h[1] + 2 * h[2] - h[3] / 2
    val d = (h[3] - h[0]) / 2 + 1.5 * (h[1] - h[2])
    return a + t * (b + t * (c + t * d))
  }

  // One pass. Without `write` it answers the highest point; with it, every finished sample is handed over in order.
  private fun pass(x: ShortArray, count: Int, rate: Int, level: Double, peak: Double, total: Int, write: ((Short) -> Unit)?): Double {
    val f = lowpass(rate)
    val keep = 1 - Math.exp(-1 / (EVEN_S * rate))
    val least = level * level * 0.02
    val down = 2 * PI * MID / rate
    val up = 2 * PI * (BASE + MID) / OUT_RATE
    val step = rate.toDouble() / OUT_RATE
    val fade = (FADE_S * OUT_RATE).roundToInt()
    val zi = DoubleArray(8); val zq = DoubleArray(8); val hi = DoubleArray(4); val hq = DoubleArray(4)
    val wait = (AHEAD_S * rate).roundToInt()
    val ri = DoubleArray(wait); val rq = DoubleArray(wait); val rp = DoubleArray(wait)
    var power = 0.0; var top = 0.0; var o = 0
    for (i in 0 until count + 4 + wait) {
      val s = if (i < count) x[i] / 32768.0 else 0.0
      val a = down * i
      var vi = s * cos(a)
      var vq = -s * sin(a)
      for (k in 0 until 4) {
        val g = f[k]; val j = k * 2
        var y = g[0] * vi + zi[j]; zi[j] = g[1] * vi - g[3] * y + zi[j + 1]; zi[j + 1] = g[2] * vi - g[4] * y; vi = y
        y = g[0] * vq + zq[j]; zq[j] = g[1] * vq - g[3] * y + zq[j + 1]; zq[j + 1] = g[2] * vq - g[4] * y; vq = y
      }
      power += keep * (vi * vi + vq * vq - power)
      val r = i % wait
      val even = 1 / sqrt(max(power, rp[r]) + least)
      val bi = ri[r]; val bq = rq[r]
      ri[r] = vi; rq[r] = vq; rp[r] = power
      vi = bi * even; vq = bq * even
      if (write == null) { val m = vi * vi + vq * vq; if (m > top) top = m; continue }
      hi[0] = hi[1]; hi[1] = hi[2]; hi[2] = hi[3]; hi[3] = vi
      hq[0] = hq[1]; hq[1] = hq[2]; hq[2] = hq[3]; hq[3] = vq
      while (o < total) {
        val t = o * step - (i - wait - 2)
        if (t >= 1) break
        val b = (up * o) % (2 * PI)
        val edge = min(1.0, min((o + 1.0) / fade, (total - o).toDouble() / fade))
        write((32767 * max(-1.0, min(1.0, peak * edge * (cubic(hi, t) * cos(b) - cubic(hq, t) * sin(b))))).roundToInt().toShort())
        o++
      }
    }
    return top
  }

  fun strengths(x: ShortArray, count: Int, rate: Int): String {
    val n = Math.ceil(count.toDouble() / rate * BARS).toInt()
    val each = rate.toDouble() / BARS
    val rms = DoubleArray(n) { k ->
      val a = floor(k * each).toInt()
      val b = min(count, floor((k + 1) * each).toInt())
      var sum = 0.0
      for (i in a until b) { val v = x[i] / 32768.0; sum += v * v }
      sqrt(sum / max(1, b - a))
    }
    val top = max(1e-6, rms.maxOrNull() ?: 0.0)
    return rms.joinToString("") { min(9, (9 * sqrt(it / top)).roundToInt()).toString() }
  }

  // The whole recording (one channel) as a finished WAV file. It is written beside its name first: a half file is never taken for a whole.
  fun toWav(x: ShortArray, count: Int, rate: Int, to: File) {
    var sum = 0.0
    for (i in 0 until count) { val v = x[i] / 32768.0; sum += v * v }
    val level = sqrt(sum / max(1, count)).let { if (it > 0) it else 1.0 }
    val total = floor(count.toDouble() / rate * OUT_RATE).toInt()
    val top = pass(x, count, rate, level, 0.0, 0, null)
    val part = File(to.path + ".part")
    RandomAccessFile(part, "rw").use { f ->
      f.setLength(0)
      val head = ByteBuffer.allocate(44).order(ByteOrder.LITTLE_ENDIAN)
      head.put("RIFF".toByteArray()).putInt(36 + total * 2).put("WAVEfmt ".toByteArray()).putInt(16).putShort(1).putShort(1)
        .putInt(OUT_RATE).putInt(OUT_RATE * 2).putShort(2).putShort(16).put("data".toByteArray()).putInt(total * 2)
      f.write(head.array())
      val buf = ByteBuffer.allocate(1 shl 16).order(ByteOrder.LITTLE_ENDIAN)
      pass(x, count, rate, level, PEAK / sqrt(if (top > 0) top else 1.0), total) { v ->
        buf.putShort(v)
        if (!buf.hasRemaining()) { f.write(buf.array()); buf.clear() }
      }
      f.write(buf.array(), 0, buf.position())
    }
    if (!part.renameTo(to)) { part.delete(); throw java.io.IOException("the silent file could not be kept") }
  }
}
