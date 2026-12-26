import React from 'react';
const host = (n: string) => (p: any) => React.createElement('Svg' + n, p);
export const Svg = host('Svg'), Path = host('Path'), Circle = host('Circle'), Ellipse = host('Ellipse'), Rect = host('Rect'), Line = host('Line'), G = host('G'), Polygon = host('Polygon'), Polyline = host('Polyline'), Defs = host('Defs'), ClipPath = host('ClipPath'), Mask = host('Mask'), Use = host('Use');
export const LinearGradient = () => null, RadialGradient = () => null, Stop = () => null, SvgXml = () => null, Pattern = () => null, Symbol = () => null;
export const Text = host('Text'), TSpan = host('TSpan');
export default Svg;
