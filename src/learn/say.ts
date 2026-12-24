// The one door to the computer voice for Punjabi in Learn, Alphabet and sounds and the Voice Tutor. Nothing in those
// screens calls Speech.speak itself (src/learn/sacred.test.mjs checks the files), so the guard cannot be walked round:
// Gurbani and sacred names are refused here in every script, whatever a screen, a lesson or the dashboard passes in.
import * as Speech from 'expo-speech';
import { mayVoice } from './sacred';

// `of`: the Gurmukhi the words were made from, when they were rewritten for another voice (the Hindi one).
// Returns false, and says nothing, when a computer voice must not read this.
export function sayAloud(text: string, options: Parameters<typeof Speech.speak>[1], of?: string): boolean {
  if (!text || !mayVoice(text) || (of != null && !mayVoice(of))) return false;
  Speech.speak(text, options);
  return true;
}
