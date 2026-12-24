// Export a practice take with the app's branding inside the file (brief 12, C-5).
//
//  - Phone: the recorder's own m4a, tagged (title, artist, album, tool, date, comment) with the app's image as cover
//    art, then the share sheet. The harmonium cannot be mixed in on the phone: the app has no audio encoder there.
//  - Browser: the take is decoded, mixed with the harmonium keys played along when asked (rendered from the app's own
//    harmonium sounds, the same envelope as the instrument), and written as a WAV with INFO tags (WAV has no cover).
//  - Never mixed in: the kirtan recording. It is the artist's, streamed under its own licence; an exported copy would
//    hand it on. Blocked until the owner holds written permission for copies (docs/KARAOKE-PRACTICE.md, C-5).
import { Platform } from 'react-native';
import { Asset } from 'expo-asset';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { BELLOWS_IN, BELLOWS_OUT, NOTE_FILES } from '@/harmonium/sounds';
import { noteFile, reedSoundOn } from '@/harmonium/audio';
import { BELLOWS_IN_SHARE, BELLOWS_OUT_SHARE, REED_ATTACK_MS, REED_RELEASE_MS, shapedLevel, shouldPuff } from '@/harmonium/envelope';
import { notesOf, type AlongEvent } from './alongLog';
import { tagM4a, takeTags, wavWithInfo } from './exportTag';
import { takeFileName } from './singing';

const COVER = require('../../assets/splash-icon.png');
const ATTACK_S = 0.03, RELEASE_S = 0.16, VOICE_GAIN = 0.6; // as src/harmonium/audio.ts
const RATE = 44100;

async function assetBytes(mod: number): Promise<Uint8Array> {
  const a = Asset.fromModule(mod);
  if (Platform.OS === 'web') return new Uint8Array(await (await fetch(a.uri)).arrayBuffer());
  await a.downloadAsync();
  return new File(a.localUri || a.uri).bytes();
}

// Browser only: the take (and the harmonium) as mono samples at RATE.
async function renderWeb(uri: string, events: AlongEvent[] | null, voiceLag: number): Promise<Float32Array> {
  const AC = (window as unknown as { OfflineAudioContext: typeof OfflineAudioContext }).OfflineAudioContext;
  const raw = await (await fetch(uri)).arrayBuffer();
  const probe = new AC(1, 1, RATE);
  const voice = await probe.decodeAudioData(raw);
  // The voice-in-step setting is applied to the file too: the take starts that much later into its own recording.
  const len = Math.max(1, Math.ceil((voice.duration - voiceLag) * RATE));
  const ctx = new AC(1, len, RATE);
  const v = ctx.createBufferSource();
  v.buffer = voice;
  v.connect(ctx.destination);
  v.start(0, Math.min(voiceLag, Math.max(0, voice.duration - 0.01)));
  if (events && events.length) {
    const notes = notesOf(events, voice.duration * 1000);
    const decode = async (mod: number) => {
      const bytes = await assetBytes(mod);
      return probe.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
    };
    // The sound set the keys used (feat_harm_reed_sound): the reed loops, curved fades and bellows one-shots, as heard.
    const reed = reedSoundOn();
    const buffers = new Map<number, AudioBuffer>();
    for (const n of notes) {
      if (!NOTE_FILES[n.midi] || buffers.has(n.midi)) continue;
      buffers.set(n.midi, await decode(noteFile(n.midi)));
    }
    const puffs = reed ? { in: await decode(BELLOWS_IN), out: await decode(BELLOWS_OUT) } : null;
    const lastPuff = { in: -Infinity, out: -Infinity };
    const puff = (k: 'in' | 'out', at: number, level: number) => {
      if (!puffs || level <= 0 || at < 0 || !shouldPuff(at * 1000, lastPuff[k])) return;
      lastPuff[k] = at * 1000;
      const p = ctx.createBufferSource(), pg = ctx.createGain();
      p.buffer = puffs[k];
      pg.gain.setValueAtTime(level, at);
      p.connect(pg); pg.connect(ctx.destination);
      p.start(at);
    };
    // The gain values of a fade along the reed curve (envelope.ts) from `from` to `to`, for setValueCurveAtTime.
    const curve = (from: number, to: number, steps = 24) => Float32Array.from({ length: steps + 1 }, (_, i) => shapedLevel(from, to, i / steps));
    const attackS = reed ? REED_ATTACK_MS / 1000 : ATTACK_S, releaseS = reed ? REED_RELEASE_MS / 1000 : RELEASE_S;
    for (const n of [...notes].sort((a, b) => a.start - b.start)) { // in time order, so keys pressed together share one rush of air
      const b = buffers.get(n.midi);
      if (!b) continue;
      const s = ctx.createBufferSource();
      s.buffer = b; s.loop = true;
      const g = ctx.createGain();
      const t0 = n.start / 1000 - voiceLag, t1 = n.end / 1000 - voiceLag, peak = Math.max(0, Math.min(1, n.level)) * VOICE_GAIN;
      if (t1 <= 0) continue;
      const at = Math.max(0, t0);
      const off = Math.max(at + attackS, t1);
      if (reed) {
        g.gain.setValueCurveAtTime(curve(0, peak), at, attackS); // holds at peak after the curve
        g.gain.setValueCurveAtTime(curve(peak, 0), off, releaseS);
        puff('in', at, peak * BELLOWS_IN_SHARE);
      } else {
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(peak, at + ATTACK_S);
        g.gain.setValueAtTime(peak, off);
        g.gain.linearRampToValueAtTime(0, off + RELEASE_S);
      }
      s.connect(g); g.connect(ctx.destination);
      s.start(at); s.stop(off + releaseS + 0.02);
    }
    // Let-go sounds in time order (keys let go together share one), as the instrument plays them.
    if (reed) {
      const ends = notes.map((n) => ({ at: Math.max(Math.max(0, n.start / 1000 - voiceLag) + attackS, n.end / 1000 - voiceLag), level: Math.max(0, Math.min(1, n.level)) * VOICE_GAIN }))
        .filter((e) => e.at > 0).sort((a, b) => a.at - b.at);
      for (const e of ends) puff('out', e.at, e.level * BELLOWS_OUT_SHARE);
    }
  }
  const out = (await ctx.startRendering()).getChannelData(0);
  // Leave headroom: a chord over the voice must not clip.
  let peak = 0;
  for (let i = 0; i < out.length; i++) peak = Math.max(peak, Math.abs(out[i]));
  if (peak > 0.98) for (let i = 0; i < out.length; i++) out[i] = (out[i] / peak) * 0.98;
  return out;
}

export type ExportChoice = 'voice' | 'voice+harmonium';
export const canMixHarmonium = () => Platform.OS === 'web';

// Returns the file name written (browser) or shared (phone), and whether the branding tags are inside it.
export async function exportTake(o: { uri: string; title: string; at: Date; choice: ExportChoice; events: AlongEvent[]; voiceLag: number; shareTitle?: string }): Promise<{ name: string; tagged: boolean }> {
  const withHarm = o.choice === 'voice+harmonium' && canMixHarmonium() && o.events.length > 0;
  const tags = takeTags(o.title, o.at, withHarm);
  if (Platform.OS === 'web') {
    const samples = await renderWeb(o.uri, withHarm ? o.events : null, o.voiceLag);
    const name = takeFileName(o.title, o.at, 'wav');
    const bytes = wavWithInfo(samples, RATE, tags);
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'audio/wav' }));
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return { name, tagged: true };
  }
  const name = takeFileName(o.title, o.at, 'm4a');
  const f = new File(Paths.cache, name);
  if (f.exists) f.delete();
  let bytes: Uint8Array = await new File(o.uri).bytes();
  // A file the tagger does not know is shared as recorded, and the screen says it has no tags.
  let tagged = false;
  let cover: Uint8Array | undefined;
  try { cover = await assetBytes(COVER); } catch { cover = undefined; } // tagged without a cover
  try { bytes = tagM4a(bytes, tags, cover); tagged = true; } catch {}
  f.create();
  f.write(bytes);
  if (!(await Sharing.isAvailableAsync())) throw new Error('no share');
  await Sharing.shareAsync(f.uri, { mimeType: 'audio/mp4', UTI: 'public.mpeg-4-audio', dialogTitle: o.shareTitle ?? 'Share your practice from Sangat Saathi' });
  return { name, tagged };
}
