// React Native's Text and TextInput at the App text size (Settings > Display). babel/appText.js points app/ and src/
// here, so screens keep importing from 'react-native'.
import React, { createContext, useContext } from 'react';
import { StyleSheet, Text as NativeText, TextInput as NativeTextInput, type TextInputInstance, type TextInputProps, type TextInstance, type TextProps } from 'react-native';
import { DisplayContext, useDisplay } from './context';
import { gurmukhiLine, scaledText } from './logic';
import { GURMUKHI_LINE_RATIO } from '@/theme';

const Nested = createContext(false);
const Fixed = createContext(false);

// Text with its own size control (Gurbani lines follow the Gurbani size, not the App text size).
export const FixedText = ({ children }: { children: React.ReactNode }) => <Fixed.Provider value>{children}</Fixed.Provider>;

// Words in a strip of fixed height (the mini player over a bani): they follow the App text size up to `max`.
export function CapText({ max, children }: { max: number; children: React.ReactNode }) {
  const d = useDisplay();
  return <DisplayContext.Provider value={d.appText > max ? { ...d, appText: max } : d}>{children}</DisplayContext.Provider>;
}

function useScale() {
  const { appText } = useDisplay();
  return useContext(Fixed) ? 1 : appText;
}

export function Text(props: TextProps & { ref?: React.Ref<TextInstance> }) {
  const k = useScale();
  const nested = useContext(Nested);
  const flat = StyleSheet.flatten(props.style) ?? {};
  const scaled = k === 1 || props.allowFontScaling === false ? null : scaledText(flat, k, nested);
  // Every Gurmukhi line gets room for its vowel signs, whatever label style it was given.
  const line = gurmukhiLine({ ...flat, ...scaled }, props.children, GURMUKHI_LINE_RATIO);
  if (!scaled && line === null) return <NativeText {...props} />;
  const text = <NativeText {...props} style={[props.style, scaled, line === null ? null : { lineHeight: line }]} />;
  return scaled ? <Nested.Provider value>{text}</Nested.Provider> : text;
}

function ScaledTextInput(props: TextInputProps & { ref?: React.Ref<TextInputInstance> }) {
  const k = useScale();
  if (k === 1 || props.allowFontScaling === false) return <NativeTextInput {...props} />;
  return <NativeTextInput {...props} style={[props.style, scaledText(StyleSheet.flatten(props.style) ?? {}, k, false)]} />;
}
export const TextInput = Object.assign(ScaledTextInput, { State: NativeTextInput.State });
