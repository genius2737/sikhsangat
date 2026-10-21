import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Href, router } from 'expo-router';
import { useApp } from './store';

export const light = {
  bg: '#F7F1E5',
  card: '#FFFFFF',
  ink: '#1B2A2B',
  sub: '#5E6B6C',
  line: '#E6DCC8',
  primary: '#0F3D3E',
  accent: '#E08A1E',
  onPrimary: '#FFFFFF',
};
export const dark: typeof light = {
  bg: '#0C1718',
  card: '#13262A',
  ink: '#F2EBDD',
  sub: '#9DB0B1',
  line: '#22393D',
  primary: '#E08A1E',
  accent: '#F2B45E',
  onPrimary: '#0C1718',
};
export type Palette = typeof light;

export function useTheme(): Palette {
  const { state } = useApp();
  return state.settings.dark ? dark : light;
}

export function Screen({ children, padded = true }: { children: React.ReactNode; padded?: boolean }) {
  const t = useTheme();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={padded ? { padding: 16, paddingBottom: 48 } : undefined}>
      {children}
    </ScrollView>
  );
}

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void }) {
  const t = useTheme();
  const body = (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line }, style]}>{children}</View>
  );
  return onPress ? <Pressable onPress={onPress}>{body}</Pressable> : body;
}

export function H({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={[styles.h, { color: t.ink }]}>{children}</Text>;
}

export function P({ children, muted, style }: { children: React.ReactNode; muted?: boolean; style?: object }) {
  const t = useTheme();
  return <Text style={[{ color: muted ? t.sub : t.ink, fontSize: 15, lineHeight: 22 }, style]}>{children}</Text>;
}

export function Tile({ icon, label, href, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; href?: Href; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress ?? (() => href && router.push(href))}
      style={[styles.tile, { backgroundColor: t.card, borderColor: t.line }]}
    >
      <Ionicons name={icon} size={26} color={t.accent} />
      <Text style={{ color: t.ink, marginTop: 8, fontWeight: '600', textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

export function Button({ title, onPress, tone = 'primary' }: { title: string; onPress: () => void; tone?: 'primary' | 'ghost' }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.btn,
        tone === 'primary' ? { backgroundColor: t.primary } : { borderWidth: 1, borderColor: t.line },
      ]}
    >
      <Text style={{ color: tone === 'primary' ? t.onPrimary : t.ink, fontWeight: '700' }}>{title}</Text>
    </Pressable>
  );
}

export function Pill({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.pill, { backgroundColor: active ? t.primary : t.card, borderColor: t.line }]}
    >
      <Text style={{ color: active ? t.onPrimary : t.ink, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{children}</View>;
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  h: { fontSize: 20, fontWeight: '800', marginBottom: 10, marginTop: 6 },
  tile: { width: '31%', aspectRatio: 1, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center', padding: 6 },
  btn: { paddingVertical: 12, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center' },
  pill: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1 },
});
