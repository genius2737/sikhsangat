// The painting of a Guru on the Gurus page and at the top of his own page (owner, 29 December 2026): one of the ten old
// public-domain paintings of the Pictures list (src/data/seed/pictures.json), and only one the owner has approved by eye in
// the Review queue (feat_pictures). With no approved picture, or one that cannot be fetched, the pages are as they were
// without it, and a sacred symbol is never a stand-in. Nothing is ever drawn on or over the picture.
import React, { useCallback, useMemo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { P, typo } from '@/ui';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { FLAG } from '@/review/logic';
import { GURU_FRAME, pictureOfGuru, toPictures, type Picture } from '@/discover/logic';
import { GuruFrame } from '@/discover/Picture';
import { WIDE_MIN_WIDTH } from '@/layout';

/** The approved painting of each Guru, or nothing. */
export function useGuruPictures(): (id: string) => Picture | undefined {
  const { on, content } = useContent();
  const list = useMemo(() => toPictures(content.pictures), [content.pictures]);
  return useCallback((id: string) => (on(FLAG.pictures) ? pictureOfGuru(list, id) : undefined), [on, list]);
}

/** In the list: his painting with his number under it, or the number alone as it always stood there. */
export function GuruSeat({ picture, number, under }: { picture?: Picture; number: React.ReactNode; under: React.ReactNode }) {
  const wide = useWindowDimensions().width >= WIDE_MIN_WIDTH;
  if (!picture) return <>{number}</>;
  return <GuruFrame key={picture.id} row={picture} width={wide ? GURU_FRAME.listWide : GURU_FRAME.list} instead={<View style={{ alignItems: 'center' }}>{number}</View>} under={under} />;
}

/** At the top of his page: the painting, larger, where it comes from, and that nobody painted the Gurus from life. */
export function GuruPortrait({ id }: { id: string }) {
  const row = useGuruPictures()(id);
  return row ? <Portrait key={row.id} row={row} /> : null;
}

function Portrait({ row }: { row: Picture }) {
  const ct = useChrome();
  const [gone, setGone] = useState(false);
  if (gone) return null;
  const lines = [[row.date, row.maker, row.licence].filter(Boolean).map((x) => ct(x)).join(' · '), ct('Nobody painted the Gurus from life. These are how painters of long ago pictured them.')];
  return (
    <View style={{ alignItems: 'center', marginBottom: 20 }}>
      <GuruFrame row={row} width={GURU_FRAME.page} large onFailed={() => setGone(true)} />
      {lines.map((x, i) => <P key={i} muted style={{ ...typo('small', x), textAlign: 'center', marginTop: i ? 2 : 10 }}>{x}</P>)}
    </View>
  );
}
