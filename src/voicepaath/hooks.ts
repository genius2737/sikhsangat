// Voice Paath (feat_voice_paath): one reading-aloud session for the open text. Listens through the recogniser (when this phone
// has one: src/voicepaath/recognizer.ts), hands what it hears to the matcher (./match) and keeps the line the person
// reached, so Resume goes on from there and Start again goes back to the first line.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getRecognizer } from './recognizer';
import { clearVoicePlace, loadVoicePlace, saveVoicePlace } from './store';
import { hear, heardWords, restartLine as restartLineOf, resumeAt, startAt, trackLines, type Tracker } from './match';

export type VoiceError = 'denied' | 'unavailable' | 'failed';

export function useVoicePaath(id: string, verses: { gurmukhi: string }[] | null, enabled: boolean) {
  const lines = useMemo(() => trackLines(verses ?? []), [verses]);
  const engine = useMemo(() => (enabled ? getRecognizer() : null), [enabled]);
  const [tracker, setTracker] = useState<Tracker>(() => startAt([], 0));
  const [listening, setListening] = useState(false);
  const [started, setStarted] = useState(false); // a session is under way (listening or paused)
  const [error, setError] = useState<VoiceError | null>(null);
  const linesRef = useRef(lines);
  linesRef.current = lines;
  const trackerRef = useRef(tracker);
  trackerRef.current = tracker;

  // A different text, or the same one loaded again: nothing carries over.
  useEffect(() => {
    engine?.stop();
    setListening(false); setStarted(false); setError(null);
    setTracker(startAt(lines, 0));
  }, [engine, id, lines]);
  useEffect(() => () => { engine?.stop(); }, [engine]);

  const listen = useCallback(async () => {
    if (!engine) return;
    setError(null);
    setListening(true);
    try {
      await engine.start({
        onResult: (r) => setTracker((cur) => hear(linesRef.current, cur, r.transcript, r.final)),
        onError: (reason) => { setError(reason); setListening(false); },
        onEnd: () => setListening(false),
      });
    } catch { setError('failed'); setListening(false); }
  }, [engine]);

  // Start: from the line the person left unfinished last time (saved on this phone), else the first. Resume: from where this session paused.
  const start = useCallback(async () => {
    if (!engine || !lines.length) return;
    if (!started) {
      const place = await loadVoicePlace(id, lines.length);
      setTracker(resumeAt(lines, place?.line));
      setStarted(true);
    }
    await listen();
  }, [engine, lines, started, id, listen]);

  const pause = useCallback(() => {
    engine?.stop();
    setListening(false);
    saveVoicePlace(id, trackerRef.current.line);
  }, [engine, id]);

  // Start again: the first line, nothing lit, the saved place forgotten. Keeps listening if it was listening.
  const restart = useCallback(() => {
    clearVoicePlace(id);
    setTracker(startAt(linesRef.current, 0));
  }, [id]);
  // This line again: its words go dark, the person reads it once more.
  const restartLine = useCallback(() => setTracker((cur) => restartLineOf(linesRef.current, cur)), []);

  // The place is kept as the person moves from line to line, so closing the app loses nothing.
  useEffect(() => { if (started && !tracker.finished) saveVoicePlace(id, tracker.line); }, [started, tracker.line, tracker.finished, id]);
  // The last line done: stop listening; the next start begins again.
  useEffect(() => {
    if (!tracker.finished) return;
    engine?.stop();
    setListening(false); setStarted(false);
    clearVoicePlace(id);
  }, [tracker.finished, engine, id]);

  const lit = useMemo(() => heardWords(lines, tracker), [lines, tracker]);
  return { available: !!engine && !!lines.length, listening, started, line: tracker.line, lit, lost: tracker.lost && listening, finished: tracker.finished, error, start, pause, restart, restartLine };
}
export type VoicePaath = ReturnType<typeof useVoicePaath>;
