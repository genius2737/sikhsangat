import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from './store';
import { Button, Pill, fonts, type, useTheme } from './ui';
import type { Verse } from './api/banidb';

// `header` renders above the first verse and scrolls with the text (e.g. the Hukamnama date and Ang).
export function Reader({ id, load, header }: { id: string; load: () => Promise<Verse[]>; header?: React.ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { state, setSetting, setProgress, markRead, toggleFav, isFav } = useApp();
  const s = state.settings;
  const [verses, setVerses] = useState<Verse[] | null>(null);
  const [err, setErr] = useState('');
  const [auto, setAuto] = useState(false);
  const ref = useRef<ScrollView>(null);
  const y = useRef(0);
  const saved = isFav(id);

  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    setVerses(null); setErr('');
    load().then((v) => alive && setVerses(v)).catch(() => alive && setErr('Could not load. Check your connection and try again.'));
    return () => { alive = false; };
  }, [id, attempt]);

  useEffect(() => {
    if (verses?.length) markRead(id);
    if (verses && state.progress[id]) setTimeout(() => ref.current?.scrollTo({ y: state.progress[id], animated: false }), 50);
  }, [verses]);

  useEffect(() => {
    if (!auto) return;
    const h = setInterval(() => { y.current += 1.2; ref.current?.scrollTo({ y: y.current, animated: false }); }, 40);
    return () => clearInterval(h);
  }, [auto]);

  const sub = Math.max(14, s.fontSize * 0.6);

  return (
    <View style={{ flex: 1, backgroundColor: t.reader }}>
      <View style={{ borderBottomWidth: 1, borderBottomColor: t.line, backgroundColor: t.bg }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 10 }}>
          <Pill label="A−" accessibilityLabel="Smaller text" onPress={() => setSetting('fontSize', Math.max(16, s.fontSize - 2))} />
          <Pill label="A+" accessibilityLabel="Larger text" onPress={() => setSetting('fontSize', Math.min(48, s.fontSize + 2))} />
          <Pill label="English" active={s.english} onPress={() => setSetting('english', !s.english)} />
          <Pill label="Roman" active={s.translit} onPress={() => setSetting('translit', !s.translit)} />
          <Pill label="Larivaar" active={s.larivaar} onPress={() => setSetting('larivaar', !s.larivaar)} />
        </ScrollView>
      </View>
      {err ? <View style={{ padding: 20 }}><Text style={[type.body, { color: t.ink, marginBottom: 12 }]}>{err}</Text><Button title="Retry" onPress={() => setAttempt((n) => n + 1)} /></View> : null}
      {!verses && !err ? <ActivityIndicator style={{ marginTop: 40 }} color={t.icon} /> : null}
      <ScrollView
        ref={ref}
        scrollEventThrottle={200}
        onScroll={(e) => { y.current = e.nativeEvent.contentOffset.y; }}
        onScrollEndDrag={() => setProgress(id, y.current)}
        onMomentumScrollEnd={() => setProgress(id, y.current)}
        contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 20, paddingBottom: 40 }}
      >
        {verses && header ? header : null}
        {verses?.length === 0 ? <Text style={[type.body, { color: t.sub }]}>No text returned.</Text> : null}
        {verses?.map((v) => (
          <Pressable key={v.id} style={{ marginBottom: 24 }}>
            <Text style={{ color: t.ink, fontFamily: fonts.gurmukhiBold, fontSize: s.fontSize, lineHeight: Math.round(s.fontSize * 1.75) }}>
              {s.larivaar ? v.gurmukhi.replace(/\s+/g, '') : v.gurmukhi}
            </Text>
            {s.translit && v.translit ? <Text style={{ color: t.sub, fontFamily: fonts.medium, fontSize: sub, lineHeight: Math.round(sub * 1.5), marginTop: 6 }}>{v.translit}</Text> : null}
            {s.english && v.english ? <Text style={{ color: t.sub, fontFamily: fonts.body, fontSize: sub, lineHeight: Math.round(sub * 1.55), marginTop: 6 }}>{v.english}</Text> : null}
          </Pressable>
        ))}
        {verses?.length ? <Text style={[type.small, { color: t.sub, marginTop: 20 }]}>Text courtesy of BaniDB (banidb.com).</Text> : null}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 10), borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg }}>
        <BarButton icon={auto ? 'pause' : 'play'} label={auto ? 'Stop scroll' : 'Auto-scroll'} active={auto} onPress={() => setAuto(!auto)} />
        <BarButton icon={saved ? 'bookmark' : 'bookmark-outline'} label={saved ? 'Saved' : 'Save'} active={saved} onPress={() => toggleFav(id)} />
      </View>
    </View>
  );
}

function BarButton({ icon, label, active, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; active: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => ({ flex: 1, minHeight: 48, borderRadius: 999, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: active ? t.accent : t.card, borderWidth: 1, borderColor: active ? t.accent : t.line, opacity: pressed ? 0.85 : 1 })}
    >
      <Ionicons name={icon} size={18} color={active ? t.onAccent : t.icon} />
      <Text style={[type.label, { color: active ? t.onAccent : t.ink }]}>{label}</Text>
    </Pressable>
  );
}
