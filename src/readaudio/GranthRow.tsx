// One recording of a Vaar, a page of Dasam Bani or a work of Bhai Nand Lal Ji (./granth.ts): its name in the reader's own language, who
// reads it, how long it is, and what must be known first (sung, not read; only a part). Pressing it plays it from its own source.
import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Pill } from '@/ui';
import { SourceRow } from '@/paath/components';
import { tr, type Lang } from '@/paath/logic';
import { granthNotes, granthTitle, readParams, type GranthItem } from './granth';
import { rat } from './text';

const NAMES = { vaar: 'vaar', vaars: 'vaars', pages: 'pageSpan' } as const;
export const granthName = (x: GranthItem, lang: Lang) => granthTitle(x.title, (k, v) => rat(NAMES[k], lang, v));

export function GranthRow({ item, lang, read }: { item: GranthItem; lang: Lang; read?: boolean }) {
  const title = granthName(item, lang);
  const artist = item.artist === 'Reciter not named' ? rat('noName', lang) : item.artist; // how the starter rows say it
  const notes = [item.length, ...granthNotes(item).map((k) => rat(k, lang))].filter(Boolean).join(' · ');
  return (
    <View>
      <SourceRow item={{ ...item, title, artist }} lang={lang} notes={notes} />
      {read ? (
        <View style={{ alignSelf: 'flex-start', paddingBottom: 6 }}>
          <Pill label={tr('read', lang)} icon="book-outline" accessibilityLabel={`${tr('read', lang)}: ${title}`} onPress={() => router.push(readParams(item) as any)} />
        </View>
      ) : null}
    </View>
  );
}
