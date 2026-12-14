// Objects: onboarding pictures, empty states and Learn.
import React from 'react';
import { Circle, G, Path, Rect } from 'react-native-svg';
import { archPath, Art, ArtProps, Chhatri, Lamp, Lotus, Stars, useArt, Water } from './kit';

// A jharokha: the overhanging stone window, with the morning beyond it.
function Jharokha({ x, y, children }: { x: number; y: number; children?: React.ReactNode }) {
  const a = useArt();
  return (
    <G transform={`translate(${x} ${y})`}>
      <Path d="M-58 0V-96H58V0Z" fill={a.paper} stroke={a.line} />
      <Path d={archPath(0, 0, 40, 46)} fill={a.sky} stroke={a.line} />
      {children}
      <Path d={archPath(0, 0, 46, 48)} fill="none" stroke={a.line} />
      <Path d="M-66 -96H66L56 -108H-56Z" fill={a.fill} stroke={a.line} />
      <Path d="M-40 -108C-34 -132 -12 -136 0 -146C12 -136 34 -132 40 -108Z" fill={a.deep} stroke={a.line} />
      <Path d="M0 -146v-10" stroke={a.line} />
      <Path d="M-66 0H66V8H-66ZM-52 8L-40 24H40L52 8M-22 24L0 38L22 24" fill={a.fill} stroke={a.line} />
    </G>
  );
}

export function OnboardWelcome(p: ArtProps) {
  const a = useArt();
  return (
    <Art w={320} h={240} {...p}>
      <Chhatri x={50} y={196} w={16} />
      <Chhatri x={270} y={196} w={16} />
      <Jharokha x={160} y={172}>
        <Path d="M-26 0a26 26 0 0 1 52 0Z" fill={a.deep} stroke={a.line} />
        <Path d="M-32 -22h18M14 -22h18" stroke={a.line} />
      </Jharokha>
      <Water x={160} y={216} w={288} />
    </Art>
  );
}

// Reading: first light through an arched window onto an empty rehal (folding reading stand) with a folded rumal laid
// over it, and a lamp. No book or text is drawn: the reading itself is never decoration.
export function OnboardRead(p: ArtProps) {
  const a = useArt();
  return (
    <Art w={320} h={240} {...p}>
      <Path d={archPath(160, 208, 130, 60)} fill={a.sky} stroke={a.line} />
      <Path d={archPath(160, 136, 34, 30)} fill={a.paper} stroke={a.line} />
      <Path d="M160 136V58M126 106H194" stroke={a.line} />
      <Path d="M128 136a32 32 0 0 1 64 0Z" fill={a.fill} stroke="none" />
      {/* rehal: two boards crossing in an X */}
      <Path d="M112 208L172 160M208 208L148 160" stroke={a.line} />
      <Path d="M106 176L160 150L214 176L208 184L160 160L112 184Z" fill={a.deep} stroke={a.line} />
      {/* folded rumal draped over the stand */}
      <Path d="M122 170L160 152L198 170L196 186Q178 180 160 188Q142 180 124 186Z" fill={a.fill} stroke={a.line} />
      <Path d="M140 170L160 160L180 170" fill="none" stroke={a.line} />
      <Lamp x={256} y={196} s={0.7} />
      <Path d="M30 208H290" stroke={a.line} />
    </Art>
  );
}

function RababShape() {
  const a = useArt();
  return (
    <G>
      <Path d="M0 0C-26 0 -36 -18 -30 -34C-26 -44 -16 -44 -16 -52C-16 -60 -22 -62 -18 -72C-14 -80 -8 -80 -7 -88H7C8 -80 14 -80 18 -72C22 -62 16 -60 16 -52C16 -44 26 -44 30 -34C36 -18 26 0 0 0Z" fill={a.fill} stroke={a.line} />
      <Path d="M-7 -88V-150H7V-88" fill={a.deep} stroke={a.line} />
      <Path d="M-7 -150C-8 -166 4 -172 14 -166C10 -164 7 -158 7 -150Z" fill={a.fill} stroke={a.line} />
      <Path d="M-7 -140h-9M-7 -128h-9M7 -134h9" stroke={a.line} />
      <Path d="M-27 -30C-27 -42 -14 -46 0 -46S27 -42 27 -30C27 -14 16 -5 0 -5S-27 -14 -27 -30Z" fill={a.card} stroke={a.line} />
      <Path d="M-8 -22H8" stroke={a.line} />
      <Path d="M-3 -150L-4 -22M0 -150V-22M3 -150L4 -22" stroke={a.line} />
    </G>
  );
}

function HarmoniumShape() {
  const a = useArt();
  return (
    <G>
      <Path d="M-70 -48L-62 -72H62L70 -48" fill={a.deep} stroke={a.line} />
      <Path d="M-46 -72L-50 -48M-28 -72L-31 -48M-10 -72L-11 -48M8 -72L9 -48M26 -72L29 -48M44 -72L49 -48" stroke={a.line} />
      <Rect x={-74} y={-48} width={148} height={48} rx={4} fill={a.fill} stroke={a.line} />
      <Rect x={-62} y={-36} width={124} height={22} fill={a.card} stroke={a.line} />
      {Array.from({ length: 13 }, (_, i) => -52.46 + i * 9.54).map((x) => <Path key={x} d={`M${x} -36V-14`} stroke={a.line} />)}
      {[-50, -30, -10, 10, 30, 50].map((x) => <Circle key={x} cx={x} cy={-42} r={2.6} fill={a.deep} stroke={a.line} />)}
    </G>
  );
}

export function OnboardListen(p: ArtProps) {
  const a = useArt();
  return (
    <Art w={320} h={240} {...p}>
      <Path d={archPath(160, 208, 140, 50)} fill={a.sky} stroke="none" />
      <G transform="translate(76 208) rotate(-9)"><RababShape /></G>
      <G transform="translate(204 208)"><HarmoniumShape /></G>
      <Path d="M168 96q16-14 32 0t32 0M184 78q12-10 24 0t24 0" fill="none" stroke={a.line} />
      <Path d="M24 208H296" stroke={a.line} />
    </Art>
  );
}

// The streak is a lamp, never a score: lit once today's paath or mala is done, resting (not red, not broken) otherwise.
export function Diya({ lit, ...p }: ArtProps & { lit: boolean }) {
  return (
    <Art w={84} h={84} {...p}>
      <Lamp x={42} y={62} lit={lit} />
    </Art>
  );
}

// Empty states. Small, quiet, one object each.
export function EmptySaved(p: ArtProps) {
  return (
    <Art w={200} h={130} {...p}>
      <Lotus x={100} y={86} s={1.5} />
      <Water x={100} y={100} w={180} />
    </Art>
  );
}
export function EmptySearch(p: ArtProps) {
  return (
    <Art w={200} h={200} {...p}>
      <G transform="translate(0 2)">
        <Jharokha x={100} y={156}>
          <Stars at={[[-14, -46], [16, -34], [4, -66]]} />
        </Jharokha>
      </G>
    </Art>
  );
}
export function EmptyOffline(p: ArtProps) {
  const a = useArt();
  return (
    <Art w={200} h={130} {...p}>
      <Lamp x={100} y={88} s={1.4} lit={false} />
      <Path d="M100 62c-8-8 8-14 0-24s4-14 2-22" fill="none" stroke={a.line} strokeDasharray="3 6" />
      <Path d="M24 116H176" stroke={a.line} />
    </Art>
  );
}
export function EmptyListen(p: ArtProps) {
  const a = useArt();
  return (
    <Art w={200} h={190} {...p}>
      <G transform="translate(100 176)"><RababShape /></G>
      <Path d="M30 176H170" stroke={a.line} />
    </Art>
  );
}

// Learn: the wooden writing board (phatti) and reed pen. The ruled lines stay empty.
export function LearnPhatti(p: ArtProps) {
  const a = useArt();
  return (
    <Art w={320} h={200} {...p}>
      <Path d="M30 180C30 90 90 30 160 24C230 30 290 90 290 180Z" fill={a.sky} stroke="none" />
      <Path d="M100 180V66Q100 54 112 54H144V40Q144 24 160 24T176 40V54H208Q220 54 220 66V180Z" fill={a.fill} stroke={a.line} />
      <Circle cx={160} cy={40} r={5} fill={a.paper} stroke={a.line} />
      <Path d="M114 84H206M114 108H206M114 132H206M114 156H206" stroke={a.line} />
      <G transform="translate(262 178) rotate(24)">
        <Path d="M-5 0V-112L0 -128L5 -112V0Z" fill={a.deep} stroke={a.line} />
        <Path d="M0 -128V-112M-5 -22H5" stroke={a.line} />
      </G>
      <Path d="M44 180q-6-30 14-30t14 30ZM48 150h20" fill={a.deep} stroke={a.line} />
      <Path d="M24 180H296" stroke={a.line} />
    </Art>
  );
}
