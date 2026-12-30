// Pure, so Node can test it (src/gurmukhi/sound.test.mjs).
import type { Source, Speed } from './sound';

export type LessonSpeech = { available: boolean; speak: (text: string) => void; can?: (text: string) => boolean; failed?: string | null };
type Phone = { available: boolean; speak: (text: string) => void };
type Recorded = { source: (text: string) => Source; play: (text: string, speed?: Speed, scale?: number) => unknown; failed: { text: string; voice: boolean } | null };

/** `can`: whether this text can be heard. `failed`: the text whose recording did not open while no voice could say it instead. */
export function joinSpeech<P extends Phone>(phone: P, sound: Recorded, rate: number): P & Required<LessonSpeech> {
  const recorded = (text: string) => sound.source(text).kind === 'recording';
  return {
    ...phone,
    can: (text) => phone.available || recorded(text),
    speak: (text) => { if (recorded(text)) sound.play(text, 'normal', rate); else phone.speak(text); },
    failed: sound.failed && !sound.failed.voice ? sound.failed.text : null,
  };
}
