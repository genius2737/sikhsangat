// React Native's Text and TextInput at the App text size (Settings > Display). babel/appText.js points app/ and src/
// here, so screens keep importing from 'react-native'.
import React, { createContext, useContext } from 'react';
import { StyleSheet, Text as NativeText, TextInput as NativeTextInput, type TextInputProps, type TextProps } from 'react-native';
import { useDisplay } from './context';
import { scaledText } from './logic';

const Nested = createContext(false);
const Fixed = createContext(false);

// Text with its own size control (Gurbani lines follow the Gurbani size, not the App text size).
export const FixedText = ({ children }: { children: React.ReactNode }) => <Fixed.Provider value>{children}</Fixed.Provider>;

function useScale() {
  const { appText } = useDisplay();
  return useContext(Fixed) ? 1 : appText;
}

export function Text(props: TextProps & { ref?: React.Ref<NativeText> }) {
  const k = useScale();
  const nested = useContext(Nested);
  if (k === 1 || props.allowFontScaling === false) return <NativeText {...props} />;
  return (
    <Nested.Provider value>
      <NativeText {...props} style={[props.style, scaledText(StyleSheet.flatten(props.style) ?? {}, k, nested)]} />
    </Nested.Provider>
  );
}

function ScaledTextInput(props: TextInputProps & { ref?: React.Ref<NativeTextInput> }) {
  const k = useScale();
  if (k === 1 || props.allowFontScaling === false) return <NativeTextInput {...props} />;
  return <NativeTextInput {...props} style={[props.style, scaledText(StyleSheet.flatten(props.style) ?? {}, k, false)]} />;
}
export const TextInput = Object.assign(ScaledTextInput, { State: NativeTextInput.State });
