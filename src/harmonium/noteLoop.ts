// A steady loop made ready for a browser: the same sound three times over, so the browser repeats the middle one. It turns a
// file into its own rate when it opens it, and that spoils the first and last few moments; in the middle nothing is spoilt.
// Pure, tested in players.test.mjs.
const word = (v: DataView, at: number) => String.fromCharCode(v.getUint8(at), v.getUint8(at + 1), v.getUint8(at + 2), v.getUint8(at + 3));

// The WAV file three times as long, and how long one round is. null when it is not a plain WAV file.
export function threeRounds(file: ArrayBuffer): { file: ArrayBuffer; seconds: number } | null {
  const v = new DataView(file);
  if (v.byteLength < 44 || word(v, 0) !== 'RIFF' || word(v, 8) !== 'WAVE') return null;
  let perSecond = 0;
  for (let at = 12; at + 8 <= v.byteLength;) {
    const kind = word(v, at), size = v.getUint32(at + 4, true);
    if (kind === 'fmt ') perSecond = v.getUint32(at + 16, true);
    if (kind === 'data') {
      const from = at + 8, sound = new Uint8Array(file, from, Math.min(size, v.byteLength - from));
      if (!perSecond || !sound.length) return null;
      const out = new Uint8Array(from + sound.length * 3);
      out.set(new Uint8Array(file, 0, from));
      for (let i = 0; i < 3; i++) out.set(sound, from + i * sound.length);
      const head = new DataView(out.buffer);
      head.setUint32(4, out.length - 8, true);
      head.setUint32(at + 4, sound.length * 3, true);
      return { file: out.buffer, seconds: sound.length / perSecond };
    }
    at += 8 + size + (size % 2);
  }
  return null;
}
