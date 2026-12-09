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
      <Path d="M-27 0C-30 -6 -24 -9 -21 -12C-21 -34 -13 -42 0 -42S21 -34 21 -12C24 -9 30 -6 27 0Z" fill={f} stroke={a.line} />
      {cover === 'dastar' ? (
        <G>
          <Circle cx={0} cy={-49} r={9} fill={a.card} stroke={a.line} />
          <Path d="M-11 -51C-13 -66 -4 -69 0 -69S13 -66 11 -51C4 -55 -4 -55 -11 -51Z" fill={a.deep} stroke={a.line} />
          <Path d="M-10 -58Q0 -66 10 -60" fill="none" stroke={a.line} />
        </G>
      ) : (
        <G>
          <Path d="M-17 -20C-12 -34 -14 -64 0 -64S12 -34 17 -20C6 -26 -6 -26 -17 -20Z" fill={a.card} stroke={a.line} />
          <Path d="M0 -64C-5 -50 -6 -36 -5 -24" fill="none" stroke={a.line} />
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
      {cover === 'chunni' ? <Path d="M-24 -22C-14 -44 -18 -90 0 -90S14 -44 24 -22C10 -34 -10 -34 -24 -22Z" fill={a.deep} stroke={a.line} /> : null}
      <Path d="M-10 -70a10 11 0 0 0 20 0v-6h-20Z" fill={a.card} stroke={a.line} />
      {cover === 'dastar' ? (
        <G>
          <Path d="M-13 -73C-16 -90 -5 -94 0 -94S16 -90 13 -73C5 -80 -5 -80 -13 -73Z" fill={a.deep} stroke={a.line} />
          <Path d="M-12 -80L0 -88L12 -80" fill="none" stroke={a.line} />
          <Path d="M-10 -68C-12 -54 -5 -46 0 -46S12 -54 10 -68C5 -62 -5 -62 -10 -68Z" fill={a.paper} stroke={a.line} />
        </G>
      ) : null}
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
      <Circle cx={250} cy={76} r={10} fill={a.card} stroke={a.line} />
      <Path d="M240 76C236 60 248 55 256 57S266 68 262 76C256 68 248 68 240 76Z" fill={a.deep} stroke={a.line} />
      <Path d="M256 96C244 108 232 116 220 118" fill="none" stroke={a.line} />
      <Path d="M206 118H226L222 138H210ZM208 118q8-14 16 0" fill={a.deep} stroke={a.line} />
      <Path d="M24 174H296" stroke={a.line} />
    </Art>
  );
}
