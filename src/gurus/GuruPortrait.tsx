// The top of a Guru page: the painting of that Guru the owner has approved by eye in the Review queue (feat_pictures, with
// who made it and its licence). With no approved picture nothing is shown: the page starts with the Guru's name (M43,
// 24 December 2026), and a sacred symbol is never a stand-in. Nothing is ever drawn on or over the picture.
import React from 'react';
import { View } from 'react-native';
import { useContent } from '@/content';
import { FLAG } from '@/review/logic';
import { pictureOfGuru, toPictures } from '@/discover/logic';
import { Picture } from '@/discover/Picture';

export function GuruPortrait({ id }: { name: string; id: string }) {
  const { on, content } = useContent();
  const row = on(FLAG.pictures) ? pictureOfGuru(toPictures(content.pictures), id) : undefined;
  if (!row) return null;
  return <View style={{ alignItems: 'center', marginBottom: 20 }}><Picture row={row} width={220} title={false} /></View>;
}
