// The sangat. Rules (DESIGN.md): no faces, heads always covered, seated cross-legged with feet never drawn, nobody
// holds or touches a page of Guru Granth Sahib Ji, and no Guru or historical person is ever drawn.
import React from 'react';
import { Circle, G, Path } from 'react-native-svg';
import { archPath, Art, ArtProps, useArt } from './kit';

// A person seen from behind, sitting on the floor. `cover`: dastar (turban) or chunni (head scarf).
function Seated({ x, y, s = 1, cover, tone }: { x: number; y: number; s?: number; cover: 'dastar' | 'chunni'; tone: 'fill' | 'deep' | 'paper' }) {
  const a = useArt();
  const f = a[tone];
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M-34 0C-36 -8 -29 -12 -23 -15C-22 -31 -14 -40 0 -40S22 -31 23 -15C29 -12 36 -8 34 0Z" fill={f} stroke={a.line} />
      {/* the head and its covering as one soft shape, no face or features */}
      {cover === 'dastar' ? (
        <G>
          <Path d="M-5 -39V-45H5V-39" fill={f} stroke={a.line} />
          <Path d="M-13 -44C-15 -56 -10 -66 0 -67C10 -66 15 -56 13 -44C6 -47 -6 -47 -13 -44Z" fill={a.deep} stroke={a.line} />
          <Path d="M-12 -52Q-2 -62 12 -58M-13 -46Q2 -56 13 -50" fill="none" stroke={a.line} />
        </G>
      ) : (
        <G>
          <Path d="M-24 -16C-20 -30 -15 -40 -13 -50C-12 -60 -7 -65 0 -65S12 -60 13 -50C15 -40 20 -30 24 -16C10 -24 -10 -24 -24 -16Z" fill={tone === 'deep' ? a.fill : a.deep} stroke={a.line} />
          <Path d="M-9 -52C-6 -46 6 -46 9 -52" fill="none" stroke={a.line} />
        </G>
      )}
    </G>
  );
}

// Sitting together, facing the light of an arched doorway.
export function OnboardSangat(p: ArtProps) {
  const a = useArt();
  return (
    <Art w={320} h={240} {...p}>
      <Path d={archPath(160, 150, 56, 50)} fill={a.sky} stroke={a.line} />
      <Path d={archPath(160, 150, 66, 52)} fill="none" stroke={a.line} />
      <Path d="M24 150H296" stroke={a.line} />
      <Seated x={96} y={178} s={0.72} cover="chunni" tone="fill" />
      <Seated x={160} y={174} s={0.68} cover="dastar" tone="paper" />
      <Seated x={224} y={178} s={0.72} cover="dastar" tone="fill" />
      <Seated x={62} y={226} cover="dastar" tone="deep" />
      <Seated x={128} y={230} cover="chunni" tone="fill" />
      <Seated x={194} y={230} cover="dastar" tone="paper" />
      <Seated x={260} y={226} cover="chunni" tone="deep" />
    </Art>
  );
}

// Seen from the front, without faces: kirtan on harmonium and tabla. The instruments cover the folded legs.
function Singer({ x, y, cover }: { x: number; y: number; cover: 'dastar' | 'chunni' }) {
  const a = useArt();
  return (
    <G transform={`translate(${x} ${y})`}>
      <Path d="M-38 0C-40 -14 -26 -16 -22 -20C-22 -50 -14 -58 0 -58S22 -50 22 -20C26 -16 40 -14 38 0Z" fill={a.fill} stroke={a.line} />
      <Path d="M-6 -58V-63H6V-58" fill={a.fill} stroke={a.line} />
      {cover === 'chunni' ? (
        <Path d="M-24 -22C-20 -40 -14 -50 -12 -68C-11 -80 -6 -86 0 -86S11 -80 12 -68C14 -50 20 -40 24 -22C10 -32 -10 -32 -24 -22Z" fill={a.deep} stroke={a.line} />
      ) : (
        <G>
          <Path d="M-10 -63C-11 -70 -9 -74 -9 -74H9C9 -74 11 -70 10 -63C5 -60 -5 -60 -10 -63Z" fill={a.fill} stroke={a.line} />
          <Path d="M-13 -73C-16 -90 -5 -94 0 -94S16 -90 13 -73C5 -78 -5 -78 -13 -73Z" fill={a.deep} stroke={a.line} />
          <Path d="M-12 -80L0 -88L12 -80" fill="none" stroke={a.line} />
        </G>
      )}
    </G>
  );
}

export function SangatKirtan(p: ArtProps) {
  const a = useArt();
  return (
    <Art w={320} h={200} {...p}>
      <Path d={archPath(160, 182, 138, 34)} transform="translate(0 182) scale(1 0.8) translate(0 -182)" fill={a.sky} stroke="none" />
      <Singer x={106} y={168} cover="dastar" />
      <Singer x={222} y={168} cover="chunni" />
      {/* harmonium */}
      <Path d="M58 140H154V182H58ZM58 150H154M66 140L70 128H142L146 140" fill={a.paper} stroke={a.line} />
      {Array.from({ length: 9 }, (_, i) => 68 + i * 9.5).map((x) => <Path key={x} d={`M${x} 150v14`} stroke={a.line} />)}
      <Path d="M58 164H154" stroke={a.line} />
      {/* tabla pair */}
      <Path d="M192 146C186 160 188 174 194 182H218C224 174 226 160 220 146Z" fill={a.fill} stroke={a.line} />
      <Path d="M192 146a14 4 0 1 0 28 0a14 4 0 1 0-28 0ZM200 146a6 2 0 1 0 12 0a6 2 0 1 0-12 0ZM194 150l8 30M218 150l-8 30" fill={a.card} stroke={a.line} />
      <Path d="M226 156C224 170 232 182 242 182S260 170 258 156Z" fill={a.deep} stroke={a.line} />
      <Path d="M226 156a16 4.5 0 1 0 32 0a16 4.5 0 1 0-32 0Z" fill={a.card} stroke={a.line} />
      <Path d="M24 182H296" stroke={a.line} />
    </Art>
  );
}

// Seva: one stands to serve water to the pangat, seated in a row.
export function SangatSeva(p: ArtProps) {
  const a = useArt();
  return (
    <Art w={320} h={200} {...p}>
      <Path d="M24 120H296" stroke={a.line} />
      <Path d={archPath(66, 120, 22, 30)} fill={a.sky} stroke={a.line} />
      <Path d={archPath(120, 120, 22, 30)} fill={a.sky} stroke={a.line} />
      <Path d={archPath(174, 120, 22, 30)} fill={a.sky} stroke={a.line} />
      <Seated x={52} y={174} cover="dastar" tone="fill" />
      <Seated x={112} y={174} cover="chunni" tone="paper" />
      <Seated x={172} y={174} cover="dastar" tone="deep" />
      {/* standing sevadar, side view, bent to pour; the long kurta reaches the floor */}
      <Path d="M236 174L244 108C246 92 252 82 264 82S280 94 278 112L282 174Z" fill={a.fill} stroke={a.line} />
      <Circle cx={250} cy={76} r={10} fill={a.fill} stroke={a.line} />
      <Path d="M240 76C236 60 248 55 256 57S266 68 262 76C256 68 248 68 240 76Z" fill={a.deep} stroke={a.line} />
      <Path d="M256 96C244 108 232 116 220 118" fill="none" stroke={a.line} />
      <Path d="M206 118H226L222 138H210ZM208 118q8-14 16 0" fill={a.deep} stroke={a.line} />
      <Path d="M24 174H296" stroke={a.line} />
    </Art>
  );
}
