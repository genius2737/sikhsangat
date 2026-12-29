// One approved picture (feat_pictures) in a quiet frame, with who made it, when and its licence under it. Only a part of a
// sheet with several paintings is shown by laying the whole sheet behind a window: no file is cut and no face is changed.
import React, { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { radius, typo, useTheme } from '@/ui';
import { API_URL } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { GURU_FRAME, fitIn, pictureSrc, said, sheetBehind, type Picture as Row } from './logic';

export function Picture({ row, width, title = true }: { row: Row; width: number; title?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const [failed, setFailed] = useState(false);
  const name = said(row.title, lang), c = row.crop;
  const height = Math.round(width / (c ? c.ratio : row.guru ? 0.8 : 1.4));
  const source = { uri: pictureSrc(API_URL, row.file) };
  const sorry = ct('This picture could not be loaded just now.');
  return (
    <View style={{ width, maxWidth: '100%' }}>
      <View style={{ width: '100%', height, borderRadius: radius.card, overflow: 'hidden', backgroundColor: t.sunk, borderWidth: 1, borderColor: t.line, justifyContent: 'center' }}>
        {failed ? <Text style={[typo('small', sorry), { color: t.sub, textAlign: 'center', padding: 16 }]}>{sorry}</Text>
          : c ? <Image source={source} onError={() => setFailed(true)} accessibilityLabel={name} resizeMode="stretch"
              style={{ position: 'absolute', ...sheetBehind(c, width, height) }} />
            : <Image source={source} onError={() => setFailed(true)} accessibilityLabel={name} resizeMode={row.guru ? 'contain' : 'cover'} style={{ width: '100%', height: '100%' }} />}
      </View>
      {title ? <Text style={[typo('label', name), { color: t.ink, marginTop: 8 }]}>{name}</Text> : null}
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

/**
 * A Guru's painting in the one frame all ten share: the whole painting on a paper mat, nothing cut, nothing over it. The
 * frame is drawn only once the painting is there. Until then its room is kept and `instead` stands in it, so nothing jumps
 * and no empty frame is ever seen; when it cannot be had, `instead` stays (or, with none, the parts of the page around it
 * go too: `onFailed`). `large`: the full picture is laid over the small one the list has already fetched.
 */
export function GuruFrame({ row, width, large, instead, under, onFailed }: { row: Row; width: number; large?: boolean; instead?: React.ReactNode; under?: React.ReactNode; onFailed?: () => void }) {
  const t = useTheme();
  const lang = useChromeLang();
  const sizes = large ? [true, false] : [true]; // small first
  const [state, setState] = useState<Record<string, 'here' | 'failed'>>({});
  const shown = Object.values(state).includes('here');
  const height = Math.round(width / GURU_FRAME.ratio), mat = large ? 10 : 4;
  const inner = { width: width - 2 * mat - 2, height: height - 2 * mat - 2 }; // the frame's own line is 1 px on each side
  const box = row.crop ? fitIn(row.crop.ratio, inner.width, inner.height) : inner;
  const set = (key: string, v: 'here' | 'failed') => setState((s) => ({ ...s, [key]: v }));
  const failed = !shown && Object.keys(state).length === sizes.length;
  useEffect(() => { if (failed) onFailed?.(); }, [failed]);
  return (
    <View style={{ width, minHeight: height }}>
      {shown ? null : instead}
      <View style={[{ width, height, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }, shown ? null : { position: 'absolute', opacity: 0 }]}>
        <View style={{ ...box, overflow: 'hidden', borderRadius: radius.field }}>
          {sizes.map((small) => {
            const key = small ? 'small' : 'full';
            return <Image key={key} testID="guru-picture" source={{ uri: pictureSrc(API_URL, row.file, small) }} onLoad={() => set(key, 'here')} onError={() => set(key, 'failed')}
              accessible={!!large && !small} accessibilityLabel={large && !small ? said(row.title, lang) : undefined} resizeMode={row.crop ? 'stretch' : 'contain'}
              style={[{ position: 'absolute' }, row.crop ? sheetBehind(row.crop, box.width, box.height) : { ...box, left: 0, top: 0 }, state[key] === 'failed' ? { display: 'none' } : null]} />;
          })}
        </View>
      </View>
      {shown ? under : null}
    </View>
  );
}
