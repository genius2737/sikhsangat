// A line in Hindi letters. BaniDB keeps ੴ in it as the Gurmukhi sign, which the Hindi font does not have (an empty box where the
// device has no Gurmukhi font of its own): that one sign is drawn with the Gurmukhi font, the words stay as they come.
import React from 'react';
import { Text } from 'react-native';
import { fonts } from '@/ui';

export const hindiLine = (s: string): React.ReactNode => (s.includes('ੴ')
  ? s.split('ੴ').map((x, i) => <React.Fragment key={i}>{i ? <Text style={{ fontFamily: fonts.gurmukhi }}>ੴ</Text> : null}{x}</React.Fragment>) : s);
