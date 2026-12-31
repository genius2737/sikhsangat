// The day's two recordings on the Hukamnama page (feat_daily_hukamnama): Play (the Hukamnama Audio) and Katha (the Katha
// Audio), both streamed from SGPC's own links by the shared player with SGPC named; nothing is downloaded. Lines light in
// time when the day has grade A or B line timings and its audio plays here. While the audio plays without timings, the
// line moves with it, estimated from how far it has played (src/library/roughFollow.ts). If the audio fails, the text stays.
import { useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { useListen } from '@/listen/PlayerProvider';
import { kirtanAt, parseKirtanLines } from '@/library/kirtansync';
import { lineStarts, roughLine } from '@/library/roughFollow';
import { pageLocale } from '@/chrome/dates';
import { ASK_AGAIN_MS, fileReady, type Ready } from './audioReady';
import { indiaDate, karaokeMode, lineIndex, recordingTitle, timingsId, type HukamDay, type Lang, type Mode } from './logic';

export type Kind = 'hukamnama' | 'katha';
export type DayAudio = {
  play: (kind: Kind) => void; sounding: (kind: Kind) => boolean; // that recording is playing now
  mine: boolean; // one of the two is in the player
  busy: boolean; failed: boolean; kathaReady: boolean; kathaNo: boolean; mode: Mode;
  lead: { id: string; lit: boolean } | null; // the line the recording has reached, by its BaniDB id
};

export function useDayAudio(day: HukamDay | null, lang: Lang): DayAudio {
  const listen = useListen();
  const keyOf = (kind: Kind) => `daily-hukamnama:${kind}:${day?.date}`;
  const playing = (kind: Kind) => !!day && listen.item?.key === keyOf(kind);
  const play = (kind: Kind) => {
    if (!day) return;
    const url = kind === 'hukamnama' ? day.audio.hukamnama : day.audio.katha;
    if (!url) return;
    if (playing(kind)) return listen.toggle();
    listen.play({
      key: keyOf(kind), id: `${kind}:${day.date}`, kind: 'hukamnama', home: `/hukamnama?date=${day.date}`, url, license: day.credit.audio, credit: day.credit.audio, page: day.credit.page,
      title: recordingTitle(kind, day, lang, pageLocale(lang)),
      artist: 'SGPC, Sri Harmandir Sahib', theme: '', note: '',
    });
  };
  // Katha is not offered while its file is known to be missing: SGPC's page names it hours before the katha is there. Today's is asked
  // again every few minutes while the page is open.
  const kathaUrl = day?.audio.katha ?? null;
  const [katha, setKatha] = useState<{ url: string; ready: Ready } | null>(null);
  const kathaDay = day?.date;
  useEffect(() => {
    if (!kathaUrl) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const ask = async () => {
      const ready = await fileReady(kathaUrl, Platform.OS === 'web' ? { newAudio: () => new window.Audio() } : { fetchFn: fetch });
      if (!live) return;
      setKatha({ url: kathaUrl, ready });
      if (ready === 'no' && kathaDay === indiaDate()) timer = setTimeout(ask, ASK_AGAIN_MS);
    };
    ask();
    return () => { live = false; clearTimeout(timer); };
  }, [kathaUrl, kathaDay]);
  const kathaReady = !!kathaUrl && (playing('katha') || (katha?.url === kathaUrl && katha.ready !== 'no'));
  const kathaNo = kathaUrl ? !kathaReady && katha?.url === kathaUrl : !!day?.audio.hukamnama && kathaDay === indiaDate();
  const mine = playing('hukamnama') || playing('katha');
  const failed = mine && listen.phase === 'error';

  const timings = useMemo(() => (day && day.timings ? parseKirtanLines(day.timings, timingsId(day.date)) : null), [day]);
  const index = useMemo(() => (day ? lineIndex(day.lines) : new Map<number, number>()), [day]);
  const mode = karaokeMode(!!timings, playing('hukamnama') && !failed, listen.duration);
  // Without timings, every line (the heading too, which is read aloud) gets its share of the recording by its letters.
  const starts = useMemo(() => (day ? lineStarts(day.lines.map((l) => l.gurmukhi)) : null), [day]);
  let active = -1, lit = false;
  if (mode === 'timed' && timings) {
    const v = kirtanAt(timings, listen.currentTime);
    const occ = v.current >= 0 ? timings.sequence[v.current] : null;
    active = occ ? index.get(occ.lineId) ?? -1 : -1;
    lit = v.lit;
  } else if (mode === 'rough' && starts) {
    active = roughLine(starts, listen.currentTime, listen.duration); // an estimate: a wash, never the gold "being read" edge
  }
  const line = active >= 0 ? day?.lines[active] : undefined;
  const id = line ? String(line.id) : '';
  const lead = useMemo(() => (id ? { id, lit } : null), [id, lit]);
  return {
    play, sounding: (kind) => playing(kind) && listen.phase === 'playing', busy: mine && (listen.phase === 'loading' || listen.phase === 'buffering'),
    mine, failed: failed && listen.silent.step !== 'failed', kathaReady, kathaNo, mode, lead,
  };
}
