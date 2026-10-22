import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View, ViewStyle } from 'react-native';
import { useTheme } from '@/ui';

const IN_MS = 4000; // slow breath: about 4 s in, 4 s out
const OUT_MS = 4000;

// The soft ring behind the counter. When `breathing` is on it slowly grows and shrinks; otherwise it stays still.
// The caller turns `breathing` off when the OS asks for reduced motion.
export function BreathRing({ size, breathing, children }: { size: number; breathing: boolean; children: React.ReactNode }) {
  const t = useTheme();
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!breathing) {
      v.stopAnimation();
      v.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: IN_MS, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: OUT_MS, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [breathing, v]);

  const ring: ViewStyle = { position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: t.accent + '1A', borderWidth: 1, borderColor: t.accent + '47' };
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View pointerEvents="none" style={[ring, breathing ? { transform: [{ scale }], opacity } : null]} />
      {children}
    </View>
  );
}
