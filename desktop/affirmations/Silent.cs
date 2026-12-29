// The voice of the Windows program (Affirmations.ps1 loads this file with Add-Type; C# 5 only, which every Windows 10 and 11 has).
// SSShift: the completely silent voice, the same steps and figures as src/silent/shift.ts, where they are explained and measured.
// SSVoice: reads a line with the computer's own voice on a thread of its own, as loud as chosen, and says how strong it is, for the bars.
// SSBars: the moving bars. Nothing is recorded, kept or sent.
using System;
using System.Drawing;
using System.IO;
using System.Media;
using System.Text;
using System.Threading;
using System.Windows.Forms;

public static class SSShift {
  public const int OUT_RATE = 48000;
  const double BASE = 18500, MID = 1650, HALF = 1350, PEAK = 0.25, EVEN_S = 0.02, AHEAD_S = 0.03, FADE_S = 0.02;
  public const int BARS = 12;
  static double Round(double v) { return Math.Floor(v + 0.5); }
  static double Cubic(double[] h, double t) {
    double a = h[1], b = (h[2] - h[0]) / 2, c = h[0] - 2.5 * h[1] + 2 * h[2] - h[3] / 2, d = (h[3] - h[0]) / 2 + 1.5 * (h[1] - h[2]);
    return a + t * (b + t * (c + t * d));
  }
  static double Pass(short[] x, int rate, double level, double peak, short[] output) {
    double w = 2 * Math.PI * HALF / rate, cw = Math.Cos(w);
    var f = new double[4][];
    for (int n = 0; n < 4; n++) { double al = Math.Sin(w) * Math.Cos((2 * n + 1) * Math.PI / 16), a0 = 1 + al; f[n] = new double[] { (1 - cw) / 2 / a0, (1 - cw) / a0, (1 - cw) / 2 / a0, -2 * cw / a0, (1 - al) / a0 }; }
    double keep = 1 - Math.Exp(-1 / (EVEN_S * rate)), least = level * level * 0.02, down = 2 * Math.PI * MID / rate, up = 2 * Math.PI * (BASE + MID) / OUT_RATE, step = (double)rate / OUT_RATE, power = 0, top = 0;
    int fade = (int)Round(FADE_S * OUT_RATE), wait = (int)Round(AHEAD_S * rate), total = output == null ? 0 : output.Length, o = 0;
    double[] zi = new double[8], zq = new double[8], hi = new double[4], hq = new double[4], ri = new double[wait], rq = new double[wait], rp = new double[wait];
    for (int i = 0; i < x.Length + 4 + wait; i++) {
      double s = i < x.Length ? x[i] / 32768.0 : 0, a = down * i, vi = s * Math.Cos(a), vq = -s * Math.Sin(a);
      for (int k = 0; k < 4; k++) {
        double[] g = f[k]; int j = k * 2;
        double y = g[0] * vi + zi[j]; zi[j] = g[1] * vi - g[3] * y + zi[j + 1]; zi[j + 1] = g[2] * vi - g[4] * y; vi = y;
        y = g[0] * vq + zq[j]; zq[j] = g[1] * vq - g[3] * y + zq[j + 1]; zq[j + 1] = g[2] * vq - g[4] * y; vq = y;
      }
      power += keep * (vi * vi + vq * vq - power);
      int r = i % wait;
      double bi = ri[r], bq = rq[r], even = 1 / Math.Sqrt(Math.Max(power, rp[r]) + least);
      ri[r] = vi; rq[r] = vq; rp[r] = power; vi = bi * even; vq = bq * even;
      if (output == null) { double m = vi * vi + vq * vq; if (m > top) top = m; continue; }
      hi[0] = hi[1]; hi[1] = hi[2]; hi[2] = hi[3]; hi[3] = vi; hq[0] = hq[1]; hq[1] = hq[2]; hq[2] = hq[3]; hq[3] = vq;
      for (; o < total; o++) {
        double t = o * step - (i - wait - 2);
        if (t >= 1) break;
        double b = (up * o) % (2 * Math.PI), edge = Math.Min(1, Math.Min((o + 1.0) / fade, (double)(total - o) / fade));
        output[o] = (short)Round(32767 * Math.Max(-1, Math.Min(1, peak * edge * (Cubic(hi, t) * Math.Cos(b) - Cubic(hq, t) * Math.Sin(b)))));
      }
    }
    return top;
  }
  public static short[] Silent(short[] x, int rate) {
    double sum = 0; foreach (short v in x) sum += (v / 32768.0) * (v / 32768.0);
    double level = Math.Sqrt(sum / Math.Max(1, x.Length)); if (!(level > 0)) level = 1;
    var output = new short[(int)Math.Floor((double)x.Length / rate * OUT_RATE)];
    double top = Pass(x, rate, level, 0, null);
    Pass(x, rate, level, PEAK / Math.Sqrt(top > 0 ? top : 1), output);
    return output;
  }
  // One figure 0 to 9 for every twelfth of a second.
  public static string Strengths(short[] x, int rate) {
    int n = (int)Math.Ceiling((double)x.Length / rate * BARS); double each = (double)rate / BARS, top = 1e-6; var rms = new double[n];
    for (int k = 0; k < n; k++) {
      int a = (int)Math.Floor(k * each), b = Math.Min(x.Length, (int)Math.Floor((k + 1) * each)); double sum = 0;
      for (int i = a; i < b; i++) sum += (x[i] / 32768.0) * (x[i] / 32768.0);
      rms[k] = Math.Sqrt(sum / Math.Max(1, b - a)); if (rms[k] > top) top = rms[k];
    }
    var s = new StringBuilder(); foreach (double v in rms) s.Append((int)Math.Min(9, Round(9 * Math.Sqrt(v / top)))); return s.ToString();
  }
  public static MemoryStream Wav(short[] pcm, int rate) {
    var m = new MemoryStream(44 + pcm.Length * 2); var w = new BinaryWriter(m);
    w.Write(Encoding.ASCII.GetBytes("RIFF")); w.Write(36 + pcm.Length * 2); w.Write(Encoding.ASCII.GetBytes("WAVEfmt ")); w.Write(16); w.Write((short)1); w.Write((short)1);
    w.Write(rate); w.Write(rate * 2); w.Write((short)2); w.Write((short)16); w.Write(Encoding.ASCII.GetBytes("data")); w.Write(pcm.Length * 2);
    foreach (short v in pcm) w.Write(v);
    w.Flush(); m.Position = 0; return m;
  }
}

// how: "heard" (at `volume`, 5 to 60 of 100), "soft" (30 dB lower than full), "whisper" (40 dB lower), "silent". read(line) answers the
// voice as 16-bit samples at RATE; it is handed in, so that this file needs no speech library of its own.
public class SSVoice {
  public const int RATE = 22050;
  public string Levels = ""; public DateTime Started = DateTime.MinValue; public string Problem = "";
  readonly SoundPlayer player = new SoundPlayer(); int turn; readonly object gate = new object();
  public static short[] Samples(byte[] pcm) { var x = new short[pcm.Length / 2]; Buffer.BlockCopy(pcm, 0, x, 0, x.Length * 2); return x; }
  public static short[] Louder(short[] x, double by) { var y = new short[x.Length]; for (int i = 0; i < x.Length; i++) y[i] = (short)(x[i] * by); return y; }
  public static double Gain(string how, double volume) { return how == "whisper" ? 0.01 : how == "soft" ? 0.03 : Math.Max(5, Math.Min(60, volume)) / 100.0; }
  public void Say(Func<string, byte[]> read, string line, string how, double volume) {
    int my = Interlocked.Increment(ref turn);
    ThreadPool.QueueUserWorkItem(delegate {
      try {
        short[] x; lock (gate) { if (my != turn) return; x = Samples(read(line)); }
        if (my != turn || x.Length < RATE / 20) return;
        string levels = SSShift.Strengths(x, RATE);
        MemoryStream wav = how == "silent" ? SSShift.Wav(SSShift.Silent(x, RATE), SSShift.OUT_RATE) : SSShift.Wav(Louder(x, Gain(how, volume)), RATE);
        lock (gate) { if (my != turn) return; player.Stream = wav; player.Load(); player.Play(); Levels = levels; Started = DateTime.UtcNow; Problem = ""; }
      } catch (Exception e) { Problem = e.Message; }
    });
  }
  public void Stop() { Interlocked.Increment(ref turn); try { player.Stop(); } catch { } Levels = ""; }
  public double At() { double s = (DateTime.UtcNow - Started).TotalSeconds; return Levels.Length > 0 && s >= 0 && s * SSShift.BARS <= Levels.Length ? s : -1; }
}

public class SSBars : Control {
  public SSVoice Voice; public Color Bar = Color.FromArgb(242, 177, 52); const int COUNT = 40;
  readonly System.Windows.Forms.Timer clock = new System.Windows.Forms.Timer();
  public SSBars() { SetStyle(ControlStyles.OptimizedDoubleBuffer | ControlStyles.AllPaintingInWmPaint | ControlStyles.UserPaint, true); clock.Interval = 80; clock.Tick += delegate { if (Visible) Invalidate(); }; clock.Start(); AccessibleRole = AccessibleRole.Graphic; }
  protected override void OnPaint(PaintEventArgs e) {
    double at = Voice == null ? -1 : Voice.At(); string l = at < 0 ? "" : Voice.Levels; int end = (int)Math.Floor(at * SSShift.BARS); float wide = (float)Width / COUNT;
    using (var b = new SolidBrush(Bar)) for (int i = 0; i < COUNT; i++) {
      int k = end - COUNT + 1 + i, v = k >= 0 && k < l.Length ? l[k] - '0' : 0; float h = 4 + (Height - 4) * v / 9f;
      e.Graphics.FillRectangle(b, i * wide + 1, (Height - h) / 2, Math.Max(1, wide - 3), h);
    }
  }
}
