import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useApp } from './store';
import { Button, Pill, useTheme } from './ui';
import type { Verse } from './api/banidb';

export function Reader({ id, load }: { id: string; load: () => Promise<Verse[]> }) {
  const t = useTheme();
  const { state, setSetting, setProgress, toggleFav, isFav } = useApp();
  const s = state.settings;
  const [verses, setVerses] = useState<Verse[] | null>(null);
  const [err, setErr] = useState('');
  const [auto, setAuto] = useState(false);
  const ref = useRef<ScrollView>(null);
  const y = useRef(0);

  useEffect(() => {
    let alive = true;
    setVerses(null); setErr('');
    load().then((v) => alive && setVerses(v)).catch(() => alive && setErr('Could not load. Check your connection and try again.'));
    return () => { alive = false; };
  }, [id]);

  useEffect(() => {
    if (verses && state.progress[id]) setTimeout(() => ref.current?.scrollTo({ y: state.progress[id], animated: false }), 50);
  }, [verses]);

  useEffect(() => {
    if (!auto) return;
    const h = setInterval(() => { y.current += 1.2; ref.current?.scrollTo({ y: y.current, animated: false }); }, 40);
    return () => clearInterval(h);
  }, [auto]);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 10 }}>
        <Pill label="A−" onPress={() => setSetting('fontSize', Math.max(16, s.fontSize - 2))} />
        <Pill label="A+" onPress={() => setSetting('fontSize', Math.min(48, s.fontSize + 2))} />
        <Pill label="English" active={s.english} onPress={() => setSetting('english', !s.english)} />
        <Pill label="Roman" active={s.translit} onPress={() => setSetting('translit', !s.translit)} />
        <Pill label="Larivaar" active={s.larivaar} onPress={() => setSetting('larivaar', !s.larivaar)} />
        <Pill label={auto ? 'Stop scroll' : 'Auto-scroll'} active={auto} onPress={() => setAuto(!auto)} />
        <Pill label={isFav(id) ? '★ Saved' : '☆ Save'} active={isFav(id)} onPress={() => toggleFav(id)} />
      </View>
      {err ? <View style={{ padding: 16 }}><Text style={{ color: t.ink, marginBottom: 12 }}>{err}</Text><Button title="Retry" onPress={() => load().then(setVerses).catch(() => {})} /></View> : null}
      {!verses && !err ? <ActivityIndicator style={{ marginTop: 40 }} color={t.accent} /> : null}
      <ScrollView
        ref={ref}
        scrollEventThrottle={200}
        onScroll={(e) => { y.current = e.nativeEvent.contentOffset.y; }}
        onScrollEndDrag={() => setProgress(id, y.current)}
        onMomentumScrollEnd={() => setProgress(id, y.current)}
        contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
      >
        {verses?.length === 0 ? <Text style={{ color: t.sub }}>No text returned.</Text> : null}
        {verses?.map((v) => (
          <Pressable key={v.id} style={{ marginBottom: 18 }}>
            <Text style={{ color: t.ink, fontSize: s.fontSize, lineHeight: s.fontSize * 1.6, fontWeight: '600' }}>
              {s.larivaar ? v.gurmukhi.replace(/\s+/g, '') : v.gurmukhi}
            </Text>
            {s.translit && v.translit ? <Text style={{ color: t.sub, fontSize: Math.max(14, s.fontSize * 0.6), marginTop: 4 }}>{v.translit}</Text> : null}
            {s.english && v.english ? <Text style={{ color: t.sub, fontSize: Math.max(14, s.fontSize * 0.6), marginTop: 4 }}>{v.english}</Text> : null}
          </Pressable>
        ))}
        {verses?.length ? <Text style={{ color: t.sub, fontSize: 12, marginTop: 20 }}>Text courtesy of BaniDB (banidb.com).</Text> : null}
      </ScrollView>
    </View>
  );
}
