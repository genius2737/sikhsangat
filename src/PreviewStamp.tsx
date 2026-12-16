// "Built ..., commit ..." at the foot of the screen, so the owner can see that a refresh brought the new preview.
// feat_preview_stamp (off by default); the server sends the line only from the PC's preview (PREVIEW_BUILD_INFO).
import React from 'react';
import { Text } from 'react-native';
import { useContent } from '@/content';
import { type, useTheme } from '@/ui';
import { DEBUG } from '@/debug';

export function PreviewStamp() {
  const { content } = useContent();
  const t = useTheme();
  const line = content.config.preview_build;
  if (!DEBUG || !line || content.config.feat_preview_stamp !== 'on') return null;
  return <Text style={[type.small, { color: t.sub, backgroundColor: t.bg, textAlign: 'center', paddingVertical: 2 }]}>{line}</Text>;
}
