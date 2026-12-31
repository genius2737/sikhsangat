// Run by shift-check.mjs: the Kotlin of the silent sound (Shift.kt, ShiftLive.kt) on a computer, on samples from a file.
import expo.modules.sangatbgvoice.*
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder

fun main(a: Array<String>) {
  val rate = a[1].toInt()
  val b = ByteBuffer.wrap(File(a[0]).readBytes()).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer()
  val x = ShortArray(b.remaining()).also { b.get(it) }
  Shift.toWav(x, x.size, rate, File(a[2] + ".whole.wav"))
  // As the player hands it over: in pieces of any size, here all odd ones; and once more after a jump.
  val s = ShiftLive(rate); val bars = LiveBars(); val measure = LiveMeasure()
  fun play(from: Int, cuts: IntArray, to: String): Long {
    s.clear(); bars.begin(from.toDouble() / rate, rate)
    val began = System.nanoTime()
    File(to).outputStream().use { f ->
      var i = from; var c = 0
      fun give(o: ByteBuffer) { o.flip(); measure.add(o); f.write(o.array(), 0, o.limit()) }
      while (i < x.size) {
        val n = minOf(cuts[c++ % cuts.size], x.size - i)
        val o = ByteBuffer.allocate(s.most(n) * 2).order(ByteOrder.LITTLE_ENDIAN) // overflows, and fails, when `most` is too few
        for (k in 0 until n) { val v = x[i++] / 32768.0; s.put(v, o); bars.add(v, s.loud) }
        give(o)
      }
      val o = ByteBuffer.allocate(s.mostAtEnd * 2).order(ByteOrder.LITTLE_ENDIAN)
      s.end(o); give(o)
    }
    return (System.nanoTime() - began) / 1000000
  }
  println("ms " + play(0, intArrayOf(1, 577, 3, 1152, 41, 4607), a[2] + ".live"))
  println("measured " + measure.tell())
  println("bars " + bars.at(x.size.toDouble() / rate - 0.01, 60))
  play(rate * 2, intArrayOf(999), a[2] + ".jump")
  println("bars2 " + bars.at(x.size.toDouble() / rate - 0.01, 60))
}
