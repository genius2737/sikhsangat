// Page headers: Home in the morning, and Nitnem at the four times of day.
import React from 'react';
import { Circle, G, Path } from 'react-native-svg';
import { archPath, Art, ArtProps, Skyline, Stars, useArt, Water } from './kit';

// Home: first light behind the gurdwara, mirrored in the sarovar.
export function HomeMorning(p: ArtProps) {
  const a = useArt();
  return (
    <Art w={360} h={168} {...p}>
      <Path d={archPath(180, 138, 164, 4)} transform="translate(0 138) scale(1 0.62) translate(0 -138)" fill={a.sky} stroke="none" />
      <Circle cx={180} cy={78} r={52} fill={a.fill} stroke="none" />
      <Path d="M36 62h34M52 70h30M290 62h34M278 70h30" stroke={a.line} />
      <Skyline x={180} y={138} />
      <Water x={180} y={141} w={324} />
    </Art>
  );
}

function Day({ children, sky, lit, ...p }: ArtProps & { children: React.ReactNode; sky: string; lit?: boolean }) {
  const a = useArt();
  return (
    <Art w={360} h={112} {...p}>
      <Path d="M20 96V60C20 28 92 10 180 10S340 28 340 60V96Z" fill={sky} stroke="none" />
      {children}
      <Skyline x={180} y={96} s={0.62} lit={lit} />
      <Water x={180} y={98} w={300} />
    </Art>
  );
}

export function NitnemDawn(p: ArtProps) {
  const a = useArt();
  return (
    <Day sky={a.sky} {...p}>
      <Path d="M64 96a36 36 0 0 1 72 0Z" fill={a.fill} stroke={a.line} />
      <Stars at={[[272, 36], [306, 56]]} />
    </Day>
  );
}
export function NitnemNoon(p: ArtProps) {
  const a = useArt();
  return (
    <Day sky={a.sky} {...p}>
      <Circle cx={84} cy={44} r={17} fill={a.deep} stroke={a.line} />
      <Circle cx={84} cy={44} r={25} fill="none" stroke={a.line} strokeDasharray="1 7" />
    </Day>
  );
}
export function NitnemDusk(p: ArtProps) {
  const a = useArt();
  return (
    <Day sky={a.fill} {...p}>
      <Path d="M246 96a30 30 0 0 1 60 0Z" fill={a.deep} stroke={a.line} />
      <Path d="M56 42q6-6 11 0q5-6 11 0M88 30q4-4 8 0q4-4 8 0M70 58q4-4 8 0q4-4 8 0" fill="none" stroke={a.line} />
    </Day>
  );
}
export function NitnemNight(p: ArtProps) {
  const a = useArt();
  return (
    <Day sky={a.sky} lit {...p}>
      <G>
        <Path d="M96 30a18 18 0 1 0 14 29a20 20 0 0 1-14-29Z" fill={a.fill} stroke={a.line} />
      </G>
      <Stars at={[[52, 40], [132, 30], [240, 32], [282, 50], [314, 34]]} />
    </Day>
  );
}
