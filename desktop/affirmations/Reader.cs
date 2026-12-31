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
  // The language of a line, by its letters: "pa", "hi", or "" for the rest (read by the chosen voice, as before).
  public static string Lang(string line) {
    foreach (char c in line) { if (c >= 0x0A05 && c <= 0x0A74) return "pa"; if (c >= 0x0904 && c <= 0x0939) return "hi"; }
    return "";
  }
  // A Punjabi or Hindi line is read only by a voice of that language: another voice says nonsense or nothing.
  // The chosen one if it is of that language, else the first there is; null = none on this computer.
  public static string VoiceFor(string lang) {
    string first = null;
    try {
      using (var s = new SpeechSynthesizer()) foreach (var v in s.GetInstalledVoices()) {
        if (!v.Enabled || v.VoiceInfo.Culture == null || v.VoiceInfo.Culture.TwoLetterISOLanguageName != lang) continue;
        if (v.VoiceInfo.Name == Name) return Name;
        if (first == null) first = v.VoiceInfo.Name;
      }
    } catch { }
    return first;
  }
  static byte[] Read(string line) {
    string lang = Lang(line), by = lang.Length > 0 ? VoiceFor(lang) : Name;
    if (by == null) throw new InvalidOperationException("no voice: " + lang);
    using (var s = new SpeechSynthesizer()) using (var m = new MemoryStream()) {
      if (by.Length > 0) try { s.SelectVoice(by); } catch { if (lang.Length > 0) throw; }
      s.SetOutputToAudioStream(m, new SpeechAudioFormatInfo(SSVoice.RATE, AudioBitsPerSample.Sixteen, AudioChannel.Mono));
      s.Speak(line); s.SetOutputToNull();
      return m.ToArray();
    }
  }
  public static Func<string, byte[]> Reads() { return Read; }
}
