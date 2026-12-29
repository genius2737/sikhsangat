// "Test voice" at Completely silent (app/affirmations/voice.tsx): the test line itself, made silent, with its bars. Nobody hears it, so
// the background voice need not keep quiet on that page for it, as it does on pages with a player of their own (H16).
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudioPlayer } from 'expo-audio';
import { silentAt, type SilentNow } from '@/affirmations/bgvoiceStore';
import { silentLine } from './make';

export function useSilentTest() {
  const player = useAudioPlayer(null);
  const [line, setLine] = useState<SilentNow | null>(null);
  const over = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (over.current) clearTimeout(over.current); }, []);
  const say = useCallback((text: string, voice: string, rate: number, done: () => void) => {
    silentLine(text, voice, rate).then((s) => {
      player.replace({ uri: s.uri }); player.volume = 1; player.play();
      setLine({ levels: s.levels, startedAt: Date.now(), seconds: s.seconds });
      over.current = setTimeout(done, s.seconds * 1000);
    }).catch(done);
  }, [player]);
  return { say, levels: line?.levels ?? '', at: () => silentAt(line) };
}
