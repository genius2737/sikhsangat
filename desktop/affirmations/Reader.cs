// The computer's own voice into memory, for SSVoice (Silent.cs). System.Speech is part of Windows.
using System;
using System.Collections.Generic;
using System.IO;
using System.Speech.AudioFormat;
using System.Speech.Synthesis;

public static class SSReader {
  public static string Name = ""; // empty: the voice chosen in Windows
  public static string[] Names() {
    var all = new List<string>();
    try { using (var s = new SpeechSynthesizer()) foreach (var v in s.GetInstalledVoices()) if (v.Enabled) all.Add(v.VoiceInfo.Name); } catch { }
    return all.ToArray();
  }
  static byte[] Read(string line) {
    using (var s = new SpeechSynthesizer()) using (var m = new MemoryStream()) {
      if (Name.Length > 0) try { s.SelectVoice(Name); } catch { }
      s.SetOutputToAudioStream(m, new SpeechAudioFormatInfo(SSVoice.RATE, AudioBitsPerSample.Sixteen, AudioChannel.Mono));
      s.Speak(line); s.SetOutputToNull();
      return m.ToArray();
    }
  }
  public static Func<string, byte[]> Reads() { return Read; }
}
