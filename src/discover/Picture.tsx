// One approved picture (feat_pictures) in a quiet frame, with who made it, when and its licence under it. Only a part of a
// sheet with several paintings is shown by laying the whole sheet behind a window: no file is cut and no face is changed.
import React, { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { radius, typo, useTheme } from '@/ui';
import { API_URL } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { pictureCredit, pictureSrc, said, type Picture as Row } from './logic';

export function Picture({ row, width, title = true }: { row: Row; width: number; title?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const [failed, setFailed] = useState(false);
  const name = said(row.title, lang), c = row.crop;
  const height = Math.round(width / (c ? c.ratio : row.guru ? 0.8 : 1.4));
  const source = { uri: pictureSrc(API_URL, row.id) };
  const credit = pictureCredit(row);
  const sorry = ct('This picture could not be loaded just now.');
  return (
    <View style={{ width, maxWidth: '100%' }}>
      <View style={{ width: '100%', height, borderRadius: radius.card, overflow: 'hidden', backgroundColor: t.sunk, borderWidth: 1, borderColor: t.line, justifyContent: 'center' }}>
        {failed ? <Text style={[typo('small', sorry), { color: t.sub, textAlign: 'center', padding: 16 }]}>{sorry}</Text>
          : c ? <Image source={source} onError={() => setFailed(true)} accessibilityLabel={name} resizeMode="stretch"
              style={{ position: 'absolute', width: width / c.w, height: height / c.h, left: -(c.x / c.w) * width, top: -(c.y / c.h) * height }} />
            : <Image source={source} onError={() => setFailed(true)} accessibilityLabel={name} resizeMode={row.guru ? 'contain' : 'cover'} style={{ width: '100%', height: '100%' }} />}
      </View>
      {title ? <Text style={[typo('label', name), { color: t.ink, marginTop: 8 }]}>{name}</Text> : null}
      <Text style={[typo('small', credit), { color: t.sub, marginTop: title ? 2 : 6 }]}>{credit}</Text>
    </View>
  );
}

/** The same picture as a small square in a list, with no words of its own: the row beside it names it, and its page has the credit. */
export function Thumb({ row, size }: { row: Row; size: number }) {
  const t = useTheme();
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return <Image source={{ uri: pictureSrc(API_URL, row.id) }} onError={() => setFailed(true)} accessible={false} resizeMode="cover" style={{ width: size, height: size, borderRadius: radius.card, backgroundColor: t.sunk }} />;
}
