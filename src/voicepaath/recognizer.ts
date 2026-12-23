// The speech recogniser behind Voice Paath (feat_voice_paath). Voice Paath needs text from what the person says, in Punjabi,
// on the phone. NO package installed in this app does that: expo-audio records and plays sound, expo-speech only SPEAKS text,
// and modules/sangat-bgvoice is a playback service. So getRecognizer() is null here and the reader shows no Read aloud
// button; nothing is faked. To turn it on, add an on-device recogniser (see WORKER-REPORT.md for what is needed) and return
// an object of this shape from getRecognizer(); everything else (matching, lighting, resume, restart) is already built.
export type RecognizerResult = { transcript: string; final: boolean };
export type RecognizerHandlers = {
  onResult: (r: RecognizerResult) => void;
  onError: (reason: 'denied' | 'unavailable' | 'failed') => void;
  onEnd: () => void;
};
export type Recognizer = {
  // Starts listening in Punjabi (pa-IN) and keeps going across pauses until stop(). Results are the running text of one
  // utterance (partial, growing) and then the same utterance as final.
  start(h: RecognizerHandlers): Promise<void>;
  stop(): void;
};

export function getRecognizer(): Recognizer | null {
  return null;
}
