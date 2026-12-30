// One sound of the harmonium (a key, a drone string, a metronome click). On a phone it is expo-audio's player. In a browser
// it is ./notePlayer.web.ts, because a browser's own player leaves a short silence each time a loop starts again.
import { createAudioPlayer } from 'expo-audio';

export type NotePlayer = {
  volume: number; loop: boolean;
  play: () => void; pause: () => void; seekTo: (seconds: number) => Promise<void>;
  remove: () => void; release?: () => void;
};
export const notePlayer = (source: number): NotePlayer => createAudioPlayer(source);
