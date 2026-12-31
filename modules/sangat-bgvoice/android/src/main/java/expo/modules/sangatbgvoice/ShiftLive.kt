package expo.modules.sangatbgvoice

import java.nio.ByteBuffer
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

// The steps of Shift.kt for a recording that is made silent while it plays, piece by piece (SilentProcessor.kt). Two things differ, for
// the whole of it is not known beforehand: how loud the recording is comes from what was heard so far, and the strength is a fixed one
// with a limit. The limit stands before the move up and eases in and out: else it could bring something back to where people hear.
// Kotlin alone, nothing of Android: scripts/phone/shift-check.mjs runs it on a computer.
class ShiftLive(val rate: Int) {
  private companion object {
    const val TOP = 3.6 // the evened voice seldom goes higher (measured: shift-check.mjs); what does is held there
    const val EASE_S = 0.005 // and the holding comes and goes gently: done at once it would itself make sound where people hear
    const val SLOW_S = 20.0
    const val START = 0.0025 // a middling recording (-26 dB), until one second of it is heard
    const val QUIET = 0.00003 // under -45 dB it is the hiss of a pause, which stays a pause
  }
  private class Turns(hz: Int, rate: Int) { // one round of cos and sin, exact for ever: a growing angle would not be
    val n: Int
    val c: DoubleArray
    val s: DoubleArray
    init {
      var a = hz; var b = rate
      while (b != 0) { val r = a % b; a = b; b = r }
      n = rate / a
      c = DoubleArray(n) { cos(2 * PI * ((it.toLong() * hz) % rate) / rate) }
      s = DoubleArray(n) { sin(2 * PI * ((it.toLong() * hz) % rate) / rate) }
    }
  }
  private val f = Shift.lowpass(rate)
  private val down = Turns(Shift.MID.toInt(), rate)
  private val up = Turns((Shift.BASE + Shift.MID).toInt(), Shift.OUT_RATE)
  private val keep = 1 - exp(-1 / (Shift.EVEN_S * rate))
  private val step = rate.toDouble() / Shift.OUT_RATE
  private val fade = (Shift.FADE_S * Shift.OUT_RATE).roundToInt()
  private val wait = (Shift.AHEAD_S * rate).roundToInt()
  private val zi = DoubleArray(8); private val zq = DoubleArray(8)
  private val hi = DoubleArray(4); private val hq = DoubleArray(4)
  private val ri = DoubleArray(wait); private val rq = DoubleArray(wait); private val rp = DoubleArray(wait)
  // The limit, one step behind the evening: of the last `ease` samples the least room is found, and the last `ease` of those are averaged.
  private val ease = max(2, (EASE_S * rate).roundToInt())
  private val ei = DoubleArray(ease); private val eq = DoubleArray(ease)
  private val room = DoubleArray(ease) { 1.0 }; private val least = DoubleArray(ease) { 1.0 }
  private var now = 1.0 // the least of `room`
  private var sum = ease.toDouble() // of `least`
  private val behind = wait + ease - 1
  private var i = 0L // samples taken
  private var o = 0L // samples given
  private var total = Long.MAX_VALUE // known only at the end
  private var power = 0.0
  private var heard = 0L
  // How loud the recording is, as a mean square. It stays over a jump, so that what follows is no louder or softer than before.
  var loud = START
    private set

  fun most(frames: Int) = (frames.toLong() * Shift.OUT_RATE / rate).toInt() + 2
  val mostAtEnd get() = most(behind + 4)

  // Before a jump, or another recording.
  fun clear() {
    for (a in arrayOf(zi, zq, hi, hq, ri, rq, rp)) a.fill(0.0)
    ei.fill(0.0); eq.fill(0.0); room.fill(1.0); least.fill(1.0); now = 1.0; sum = ease.toDouble()
    i = 0; o = 0; total = Long.MAX_VALUE; power = 0.0
  }

  // One sample, from -1 to 1; what is ready is written, 16 bits each.
  fun put(s: Double, out: ByteBuffer) {
    loud += (s * s - loud) * max(1.0 / (heard + rate), 1 / (SLOW_S * rate))
    if (heard < Int.MAX_VALUE) heard++
    move(s, out)
  }

  // The recording is over: what is still inside, as long in time as what came in.
  fun end(out: ByteBuffer) {
    total = i * Shift.OUT_RATE / rate
    for (k in 0 until behind + 4) move(0.0, out)
  }

  private fun move(s: Double, out: ByteBuffer) {
    val a = (i % down.n).toInt()
    var vi = s * down.c[a]
    var vq = -s * down.s[a]
    for (k in 0 until 4) {
      val g = f[k]; val j = k * 2
      var y = g[0] * vi + zi[j]; zi[j] = g[1] * vi - g[3] * y + zi[j + 1]; zi[j + 1] = g[2] * vi - g[4] * y; vi = y
      y = g[0] * vq + zq[j]; zq[j] = g[1] * vq - g[3] * y + zq[j + 1]; zq[j + 1] = g[2] * vq - g[4] * y; vq = y
    }
    power += keep * (vi * vi + vq * vq - power)
    val r = (i % wait).toInt()
    val even = 1 / sqrt(max(power, rp[r]) + max(loud, QUIET) * 0.02)
    val bi = ri[r]; val bq = rq[r]
    ri[r] = vi; rq[r] = vq; rp[r] = power
    vi = bi * even; vq = bq * even
    val m = sqrt(vi * vi + vq * vq)
    val e = (i % ease).toInt()
    val gone = room[e]
    room[e] = if (m > TOP) TOP / m else 1.0
    if (room[e] <= now) now = room[e] else if (gone <= now) { now = 1.0; for (v in room) if (v < now) now = v }
    sum += now - least[e]; least[e] = now
    ei[e] = vi; eq[e] = vq
    val was = (e + 1) % ease // the oldest: ease - 1 samples ago
    val hold = min(1.0, sum / ease)
    vi = ei[was] * hold; vq = eq[was] * hold
    hi[0] = hi[1]; hi[1] = hi[2]; hi[2] = hi[3]; hi[3] = vi
    hq[0] = hq[1]; hq[1] = hq[2]; hq[2] = hq[3]; hq[3] = vq
    val from = i - behind - 2
    while (o < total) {
      val t = o * step - from
      if (t >= 1) break
      val b = (o % up.n).toInt()
      val edge = min(1.0, min((o + 1.0) / fade, (total - o).toDouble() / fade))
      out.putShort((32767 * max(-1.0, min(1.0, Shift.PEAK / TOP * edge * (Shift.cubic(hi, t) * up.c[b] - Shift.cubic(hq, t) * up.s[b])))).roundToInt().toShort())
      o++
    }
    i++
  }
}

// How strong the voice is, twelve times a second, by the place in the recording: for the moving bars. The sound is worked out a moment
// before it is heard, so the last minute is kept, and the page asks for what is heard now. Two threads: one writes, one asks.
class LiveBars {
  private val size = Shift.BARS * 60
  private val level = ByteArray(size)
  private val which = LongArray(size) { -1 }
  private var bar = -1L
  private var left = 0
  private var n = 0
  private var sum = 0.0
  private var at = 0.0
  private var rate = 48000

  @Synchronized fun begin(seconds: Double, rate: Int) { this.rate = rate; at = max(0.0, seconds); n = 0; sum = 0.0; bar = floor(at * Shift.BARS + 1e-6).toLong(); next() }
  private fun next() {
    left = max(1, (((bar + 1.0) / Shift.BARS - at) * rate).roundToInt())
  }
  fun add(s: Double, loud: Double) {
    sum += s * s; n++
    if (--left > 0) return
    keep(loud)
  }
  @Synchronized private fun keep(loud: Double) {
    val k = (bar % size).toInt()
    which[k] = bar
    level[k] = min(9, (9 * sqrt(sqrt(sum / n) / (3 * sqrt(max(loud, 1e-7))))).roundToInt()).toByte()
    at += n.toDouble() / rate; n = 0; sum = 0.0; bar++; next()
  }
  @Synchronized fun wipe() { which.fill(-1) }
  // The newest `count` at that moment, as figures 0 to 9; the newest last, 0 where nothing is known.
  @Synchronized fun at(seconds: Double, count: Int): String {
    val last = floor(seconds * Shift.BARS).toLong()
    return String(CharArray(count) { c -> val b = last - count + 1 + c; val k = (b % size).toInt(); if (b >= 0 && which[k] == b) '0' + level[k].toInt() else '0' })
  }
}

// For the check on an emulator, which has no sound to listen to: how strong the made sound is where people hear (under 15,000 Hz) and
// where it should be (over 18,000 Hz), in dB under the most a file can hold.
class LiveMeasure {
  private val low = stages(15000.0, false)
  private val high = stages(18000.0, true)
  private val zl = DoubleArray(16); private val zh = DoubleArray(16)
  private var n = 0L; private var l = 0.0; private var h = 0.0; private var top = 0
  private fun stages(cut: Double, over: Boolean): Array<DoubleArray> {
    val w = 2 * PI * cut / Shift.OUT_RATE; val c = cos(w)
    return Array(8) { k ->
      val al = sin(w) * cos((2 * (k % 4) + 1) * PI / 16); val a0 = 1 + al
      val b = if (over) (1 + c) / 2 / a0 else (1 - c) / 2 / a0
      doubleArrayOf(b, if (over) -2 * b else 2 * b, b, -2 * c / a0, (1 - al) / a0)
    }
  }
  private fun run(f: Array<DoubleArray>, z: DoubleArray, x: Double): Double {
    var v = x
    for (k in f.indices) { val g = f[k]; val j = k * 2; val y = g[0] * v + z[j]; z[j] = g[1] * v - g[3] * y + z[j + 1]; z[j + 1] = g[2] * v - g[4] * y; v = y }
    return v
  }
  fun add(b: ByteBuffer) {
    for (p in b.position() until b.limit() - 1 step 2) {
      val s = b.getShort(p).toInt()
      top = max(top, kotlin.math.abs(s))
      val v = s / 32768.0; val a = run(low, zl, v); val c = run(high, zh, v)
      l += a * a; h += c * c; n++
    }
  }
  val seconds get() = n.toDouble() / Shift.OUT_RATE
  private fun db(x: Double) = (100 * 10 * kotlin.math.log10(x / max(1, n) + 1e-14)).roundToInt() / 100.0
  // Told, and begun again.
  fun tell(): String { val r = "under15k=${db(l)} over18k=${db(h)} peak=$top seconds=${(seconds * 100).roundToInt() / 100.0}"; n = 0; l = 0.0; h = 0.0; top = 0; return r }
}
