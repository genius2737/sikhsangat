// Job 209: the player docked under the page. A video is as wide as the page and starts on the press that opened it (owner, 31
// Dec 2026); it stays in sight, whole, while the page above scrolls. It takes its own room (the list above stays scrollable and searchable),
// shows the provider's official player for one row, and goes away on Close, on Back, on Escape, when another screen
// opens, or when any other sound of the app starts (./store.ts), so two sounds never play together.
import React, { useEffect } from 'react';
import { BackHandler, Platform, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChrome } from '@/chrome/useChrome';
import { MIN_TOUCH, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { useAppLang } from '@/onboarding/store';
import { SaveButton } from '@/favourites/FavSheet';
import { saveLink } from '@/favourites/recordings';
import { EmbedView } from '@/links/EmbedView';
import { closeLabel, notAffiliated, rowPlay, sheetHeight, videoRoom } from './logic';
import { closeInPage } from './store';
import { useInPage } from './hooks';

export default function InPageSheet() {
  const t = useTheme();
  const ct = useChrome();
  const lang = useAppLang();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const now = useInPage();
  const path = usePathname();
  const open = !!now;
  useEffect(() => { closeInPage(); }, [path]);
  useEffect(() => {
    if (!open) return;
    if (Platform.OS === 'web') {
      // With a box over the page (the folders of Save), Escape closes that box, and the video plays on.
      const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('[aria-modal="true"]')) closeInPage(); };
      window.addEventListener('keydown', key);
      return () => window.removeEventListener('keydown', key);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { closeInPage(); return true; });
    return () => sub.remove();
  }, [open]);

  const e = now ? rowPlay(now.url) : null;
  if (!now || !e) return null;
  const video = e.kind === 'video';
  const title = now.title || ct('Video');
  // A video: the channel's name and nothing more. Where the videos come from is said on Credits and in the Privacy policy.
  const under = video ? now.source : [now.source && now.source !== e.provider ? `${e.provider} · ${now.source}` : e.provider, notAffiliated(e.provider, lang)].join('. ');
  return (
    <View testID="inpage-sheet" style={{ ...(video ? { maxHeight: height - 56, paddingBottom: insets.bottom } : { height: sheetHeight(height) }), borderTopWidth: 1, borderColor: t.line, backgroundColor: t.card }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 16, paddingRight: 4 }}>
        <View style={{ flex: 1, paddingVertical: 6 }}>
          <Text accessibilityRole="header" numberOfLines={2} style={[typo('label', title, 16), { color: t.ink }]}>{title}</Text>
          {under ? <Text testID="inpage-credit" numberOfLines={2} style={[typo('small', under), { color: t.sub }]}>{under}</Text> : null}
        </View>
        <SaveButton name={title} item={now.save ?? saveLink(now.url, now.kept || title, now.source || (video ? '' : e.provider))} />
        <Pressable onPress={closeInPage} accessibilityRole="button" accessibilityLabel={closeLabel(lang)}
          style={({ pressed }) => ({ minWidth: MIN_TOUCH, height: MIN_TOUCH, paddingHorizontal: 8, flexDirection: 'row', gap: 4, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
          <Icon name="close" size={22} color={t.ink} />
          <Text style={[typo('label', ct('Close')), { color: t.ink }]}>{ct('Close')}</Text>
        </Pressable>
      </View>
      {/* A new address is a new frame: the one before is removed, which stops it. */}
      <EmbedView key={now.url} url={now.url} title={title} playNow={video} next={now.next} {...(video ? { room: videoRoom(height) } : {})} />
    </View>
  );
}
