// Simran: a lamp under a dawn sky that slowly brightens with the count. The one place anything "breathes", and only
// when the screen asks for it and the device does not ask for less motion.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { Circle, G, Path } from 'react-native-svg';
import { motion } from '@/theme';
import { useReducedMotion } from '@/simran/hooks';
import { Art, ArtProps, Lamp, Stars, useArt, Water } from './kit';

export function SimranSky({ progress = 0, breathe = false, style, label }: ArtProps & { progress?: number; breathe?: boolean }) {
  const a = useArt();
  const p = Math.max(0, Math.min(1, progress || 0));
  const still = useReducedMotion();
  const breath = useRef(new Animated.Value(0)).current;
  const moving = breathe && !still;
  useEffect(() => {
    if (!moving) { breath.setValue(0); return; }
    const step = (toValue: number) => Animated.timing(breath, { toValue, duration: motion.breathe / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' });
    const loop = Animated.loop(Animated.sequence([step(1), step(0)]));
    loop.start();
    return () => loop.stop();
  }, [moving, breath]);
  return (
    <View style={style}>
      <Art w={320} h={220} label={label}>
        <Path d="M30 180V120C30 55 90 18 160 10C230 18 290 55 290 120V180Z" fill={a.sky} stroke={a.line} />
        {/* the sky warms from the horizon up */}
        <Path d="M30 180a130 112 0 0 1 260 0Z" fill={a.fill} opacity={0.25 + p * 0.75} stroke="none" />
        <Circle cx={160} cy={180} r={30 + p * 58} fill={a.deep} opacity={0.25 + p * 0.35} stroke="none" />
        <G opacity={1 - p}>
          <Stars at={[[76, 92], [112, 56], [208, 56], [244, 92], [160, 40]]} />
        </G>
        <Water x={160} y={182} w={280} />
        <Lamp x={160} y={160} />
      </Art>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: breath.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }), transform: [{ scale: breath.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1.03] }) }] }]}>
        {moving ? (
          <Art w={320} h={220}>
            <Circle cx={160} cy={124} r={34} fill="none" stroke={a.line} />
            <Circle cx={160} cy={124} r={46} fill="none" stroke={a.line} strokeDasharray="1 8" />
          </Art>
        ) : null}
      </Animated.View>
    </View>
  );
}
