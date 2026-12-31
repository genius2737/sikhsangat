// Job 209: the player docked under the page. It takes its own room (the list above stays scrollable and searchable),
// shows the provider's official player for one row, and goes away on Close, on Back, on Escape, when another screen
// opens, or when any other sound of the app starts (./store.ts), so two sounds never play together.
import React, { useEffect } from 'react';
import { BackHandler, Platform, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { usePathname } from 'expo-router';
import { MIN_TOUCH, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { useAppLang } from '@/onboarding/store';
import { SaveButton } from '@/favourites/FavSheet';
import { saveLink } from '@/favourites/recordings';
import { EmbedView } from '@/links/EmbedView';
import { closeLabel, notAffiliated, rowPlay, sheetHeight } from './logic';
import { closeInPage } from './store';
import { useInPage } from './hooks';

export default function InPageSheet() {
  const t = useTheme();
  const lang = useAppLang();
  const { height } = useWindowDimensions();
  const now = useInPage();
  const path = usePathname();
  const open = !!now;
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
    <View testID="inpage-sheet" style={{ height: sheetHeight(height), borderTopWidth: 1, borderColor: t.line, backgroundColor: t.card }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 16, paddingRight: 4 }}>
        <View style={{ flex: 1, paddingVertical: 6 }}>
          <Text accessibilityRole="header" numberOfLines={2} style={[typo('label', now.title, 16), { color: t.ink }]}>{now.title}</Text>
          <Text numberOfLines={2} style={[typo('small', notAffiliated(e.provider, lang)), { color: t.sub }]}>{[now.source && now.source !== e.provider ? `${e.provider} · ${now.source}` : e.provider, notAffiliated(e.provider, lang)].join('. ')}</Text>
        </View>
        <SaveButton item={now.save ?? saveLink(now.url, now.title, now.source || e.provider)} />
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
