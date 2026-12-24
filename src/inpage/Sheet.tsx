// Job 209: the player docked under the page. It takes its own room (the list above stays scrollable and searchable),
// shows the provider's official player for one row, and goes away on Close, on Back, on Escape, when another screen
// opens, or when the app's own player starts, so two sounds never play together.
import React, { useEffect, useRef } from 'react';
import { BackHandler, Platform, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { usePathname } from 'expo-router';
import { MIN_TOUCH, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { useListen } from '@/listen/PlayerProvider';
import { useAppLang } from '@/onboarding/store';
import { EmbedView } from '@/links/EmbedView';
import { closeLabel, notAffiliated, rowPlay } from './logic';
import { closeInPage } from './store';
import { useInPage } from './hooks';

export default function InPageSheet() {
  const t = useTheme();
  const lang = useAppLang();
  const { height } = useWindowDimensions();
  const now = useInPage();
  const { item, phase, pause } = useListen();
  const path = usePathname();
  const open = !!now;
  const url = now?.url;

  // Opening a row's player pauses ours; ours starting again closes the row's player.
  useEffect(() => { if (url) pause(); }, [url]); // eslint-disable-line react-hooks/exhaustive-deps
  const started = useRef('');
  useEffect(() => {
    const k = phase === 'playing' || phase === 'loading' ? `${item?.key}` : '';
    if (k && k !== started.current) closeInPage();
    started.current = k;
  }, [item?.key, phase]);
  useEffect(() => { closeInPage(); }, [path]);
  useEffect(() => {
    if (!open) return;
    if (Platform.OS === 'web') {
      const key = (e: KeyboardEvent) => { if (e.key === 'Escape') closeInPage(); };
      window.addEventListener('keydown', key);
      return () => window.removeEventListener('keydown', key);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { closeInPage(); return true; });
    return () => sub.remove();
  }, [open]);

  const e = now ? rowPlay(now.url) : null;
  if (!now || !e) return null;
  return (
    <View testID="inpage-sheet" style={{ height: Math.min(520, Math.round(height * 0.6)), borderTopWidth: 1, borderColor: t.line, backgroundColor: t.card }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 4 }}>
        <View style={{ flex: 1, paddingVertical: 6 }}>
          <Text accessibilityRole="header" numberOfLines={2} style={[typo('label', now.title), { color: t.ink, fontSize: 16 }]}>{now.title}</Text>
          <Text numberOfLines={2} style={[typo('small', notAffiliated(e.provider, lang)), { color: t.sub }]}>{[now.source && now.source !== e.provider ? `${e.provider} · ${now.source}` : e.provider, notAffiliated(e.provider, lang)].join('. ')}</Text>
        </View>
        <Pressable onPress={closeInPage} accessibilityRole="button" accessibilityLabel={closeLabel(lang)}
          style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="close" size={22} color={t.ink} />
        </Pressable>
      </View>
      {/* A new address is a new frame: the one before is removed, which stops it. */}
      <EmbedView key={now.url} url={now.url} title={now.title} />
    </View>
  );
}
