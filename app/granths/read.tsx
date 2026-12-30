// The reader for Granths and Banis: the same Reader as the Guru Granth Sahib (Gurmukhi font, larivaar, text size,
// auto-scroll, place remembered, Save), with the reading aids BaniDB returned for this text, Follow along, a bani's
// versions and sections, and previous / next within the source.
//   /granths/read?kind=page&src=D&n=39 · kind=shabad&src=N&n=30001 · kind=bani&n=13&len=s · kind=keertan&n=816 · &focus=<verse id>
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Reader } from '@/Reader';
import { Button, GText, Pill, typo, useTheme, column } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { savePosition } from '@/readerState';
import { baniText, getBani, getKeertanShabad, getPage, getShabad, setLast } from '@/sources/api';
import {
  KABIT, KABITS, PAGES, SHABAD_RUNS, SOURCES, inPages, isKabit, parseTarget, readerKey, sectionsOf, targetParams,
  type BaniLength, type Section, type SourceId, type SourceVerse, type Target,
} from '@/sources/logic';
import { useReaderExtras, useStrings } from '@/sources/components';
import { unitName } from '@/sources/strings';
import { BadLink } from '@/sources/BadLink';
import { useRegroup } from '@/structure/tree';
import { ScrollRow } from '@/ScrollRow';
import { baniTitle } from '@/paath/logic';
import { baniIn } from '@/nitnem/baniIn';
import { NextBani } from '@/nitnem/NextBani';
import { DEBUG } from '@/debug';
import { HomeButton } from '@/page/WayOn';
import { useGutka } from '@/readaudio/useGutka';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { useChrome } from '@/chrome/useChrome';
import { ownBani } from '@/words/own';

type Info = { title: string; head?: string; sub: string;source: SourceId | null; prev: Target | null; next: Target | null; choices: BaniLength[]; fromCache: boolean; sections: Section[] };
const EMPTY: Info = { title: '', sub: '', source: null, prev: null, next: null, choices: [], fromCache: false, sections: [] };

const shabadList = (src: 'N' | 'R') => SHABAD_RUNS[src].flatMap((r) => r.ids);

export default function Read() {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const { on } = useContent();
  const { L, lang } = useStrings();
  const ct = useChrome();
  const regroup = useRegroup();
  const params = useLocalSearchParams<{ kind?: string; src?: string; n?: string; len?: string; focus?: string }>();
  const target = parseTarget(params);
  const [verses, setVerses] = useState<SourceVerse[] | null>(null);
  const [info, setInfo] = useState<Info>(EMPTY);
  const extras = useReaderExtras();
  const gutka = useGutka(target?.kind === 'bani' ? target.n : null); // opened from a list of banis: the recordings play on

  if (!on('sources') || !target) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20 }]}>
        <Stack.Screen options={{ title: L.title }} />
        {on('sources') ? <BadLink /> : <StateNote art={EmptySaved} body={L.notOn}><HomeButton /></StateNote>}
      </ScrollView>
    );
  }
  const key = readerKey(target);
  const srcName = (s: SourceId) => (s === 'D' && lang !== 'pa' ? L.dasam : SOURCES[s][lang]);

  const load = async (): Promise<SourceVerse[]> => {
    let out: SourceVerse[] = [];
    let next: Info = EMPTY;
    if (target.kind === 'page') {
      const u = await getPage(target.src, target.n);
      const pages = PAGES[target.src]!;
      const unitLabel = (n: number) => (target.src === 'G' ? ct('Ang {n}', { n }) : unitName(pages.unit, n, L));
      out = u.verses;
      next = {
        ...EMPTY, title: srcName(target.src), sub: unitLabel(target.n), source: target.src, fromCache: u.fromCache,
        prev: inPages(target.src, target.n - 1) ? { ...target, n: target.n - 1 } : null,
        next: target.n < pages.last ? { ...target, n: target.n + 1 } : null,
        sections: sectionsOf(out, target.src),
      };
      setLast(target.src, unitLabel(target.n), { target });
    } else if (target.kind === 'shabad' && target.src === 'B') {
      // A Kabit, found by searching: the ones beside it follow by number. It is no Vaar, so it is not where the Vaaran go on.
      const u = await getShabad(target.n, 'B');
      out = u.verses;
      if (!isKabit({ source: 'B', ang: out[0]?.ang })) throw Object.assign(new Error('Not a Kabit'), { status: 404 });
      const [by, work] = KABIT[lang].split(', ');
      next = { ...EMPTY, title: by, sub: work, fromCache: u.fromCache, prev: target.n > KABITS.first ? { ...target, n: target.n - 1 } : null, next: target.n < KABITS.last ? { ...target, n: target.n + 1 } : null };
    } else if (target.kind === 'shabad') {
      const u = await getShabad(target.n, target.src);
      const ids = shabadList(target.src as 'N' | 'R');
      const i = ids.indexOf(target.n);
      out = u.verses;
      next = {
        ...EMPTY, title: srcName(target.src), sub: [i >= 0 ? L.sectionN(i + 1) : '', ct(u.writer ?? '')].filter(Boolean).join(' · '), source: target.src, fromCache: u.fromCache,
        prev: i > 0 ? { ...target, n: ids[i - 1] } : null,
        next: i >= 0 && i < ids.length - 1 ? { ...target, n: ids[i + 1] } : null,
      };
      setLast(target.src, i >= 0 ? L.sectionN(i + 1) : String(target.n), { target });
    } else if (target.kind === 'bani') {
      const b = await getBani(target.n);
      const len = b.choices.includes(target.len) ? target.len : b.choices[0] ?? 's';
      out = baniText(b.items, len);
      // The header carries our clean name, the line under the Gurmukhi heading only the source: the name once each.
      const clean = baniIn(lang, target.n, baniTitle(target.n, b.translit));
      next = { ...EMPTY, title: ownBani('pa', target.n) || b.name || ct('Bani {n}', { n: target.n }), head: clean, sub: b.source ? srcName(b.source) : clean, source: b.source, fromCache: b.fromCache, choices: b.choices, sections: sectionsOf(out) };
      setLast('banis', b.name || String(target.n), { target });
    } else {
      const u = await getKeertanShabad(target.n);
      out = u.verses;
      next = { ...EMPTY, title: L.keertan, sub: u.source ? srcName(u.source) : '', source: u.source, fromCache: u.fromCache };
      setLast('A', out[0]?.gurmukhi.slice(0, 40) ?? String(target.n), { target });
    }
    // A search result opens at its own line: the place is saved first, and the Reader resumes there.
    const at = params.focus ? out.findIndex((v) => v.id === params.focus) : -1;
    if (at >= 0) savePosition(key, { verse: at, ratio: 0, y: 0, of: out.length, seen: '' });
    setVerses(out);
    setInfo(next);
    return out;
  };

  const go = (to: Target | null) => { if (to) router.setParams({ ...targetParams(to), focus: '' }); };
  const len = target.kind === 'bani' ? target.len : null;
  const pothi = target.kind === 'keertan' && info.source === 'G' && on('pothi');
  const shabadId = verses?.find((v) => v.shabadId)?.shabadId;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: info.head || info.sub || info.title || L.title }} />
      <Reader
        id={key}
        load={load}
        baniId={target.kind === 'bani' ? target.n : undefined}
        place={target.kind === 'page' ? { granth: target.src, ang: target.n } : target.kind === 'shabad' ? { granth: target.src, shabad: target.n } : target.kind === 'keertan' && info.source ? { granth: info.source } : undefined}
        gutka={gutka}
        follow={extras.follow}
        sections={info.sections}
        text={extras.text}
        errorOf={extras.errorOf}
        errorExtra={
          <View style={[column, { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, paddingHorizontal: 20 }]}>
            <Pill label={srcName('G')} icon="book-outline" onPress={() => router.push('/sggs')} />
            <Pill label={regroup ? ({ pa: 'ਗ੍ਰੰਥ', hi: 'ग्रंथ', en: 'Granths' })[lang] : L.title} icon="albums-outline" onPress={() => router.push('/granths')} />
          </View>
        }
        footer={gutka ? <NextBani gutka={gutka} /> : info.prev || info.next ? (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 16 }}>
            <Button title={L.prev} tone="ghost" icon="chevron-back" style={{ flex: 1 }} disabled={!info.prev} onPress={() => go(info.prev)} />
            <Button title={L.next} tone="accent" icon="chevron-forward" style={{ flex: 1 }} disabled={!info.next} onPress={() => go(info.next)} />
          </View>
        ) : null}
        header={
          <View style={{ marginBottom: 24 }}>
            <GText size={26} bold>{info.title}</GText>
            <Text style={[typo('small', info.fromCache ? L.offlineCopy : ''), { color: t.sub, marginTop: 2 }]}>
              {[info.source && ((DEBUG && !hideDev) || srcName(info.source) !== info.title) ? `${(DEBUG && !hideDev) ? `${info.source} · ` : ''}${srcName(info.source)}` : '', info.fromCache ? L.offlineCopy : ''].filter(Boolean).join('  ·  ')}
            </Text>
            {info.choices.length > 1 && len ? (
              <View style={{ marginTop: 12 }}>
                <Text style={[typo('label', L.version), { color: t.sub, marginBottom: 6 }]}>{L.version}</Text>
                <ScrollRow contentContainerStyle={{ gap: 8 }}>
                  {info.choices.map((c) => <Pill key={c} label={L.lengths[c]} active={c === len} icon={c === len ? 'checkmark' : undefined} onPress={() => router.setParams({ len: c })} />)}
                </ScrollRow>
              </View>
            ) : null}
            {pothi && shabadId ? (
              <Pill label={L.readAlongPothi} icon="musical-notes" onPress={() => router.push({ pathname: '/pothi/shabad', params: { id: String(shabadId) } })} />
            ) : null}
          </View>
        }
      />
    </View>
  );
}
