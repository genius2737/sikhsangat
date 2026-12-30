// What the games, the levels and the quick checks speak with: the owner's approved recording of a letter, word or sign when there
// is one, else the phone's Punjabi voice. Before, only the lessons' own pages played the recordings.
import { useSpeech } from '@/learn/hooks';
import { useSound } from './useSound';
import { joinSpeech } from './joinSpeech';

export function useLessonSpeech(rate = 1) {
  const speech = useSpeech(rate), sound = useSound();
  return joinSpeech(speech, sound, rate);
}
