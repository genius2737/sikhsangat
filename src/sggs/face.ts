import { Platform } from 'react-native';
import { fonts } from '@/ui';
import { bothScripts } from './ang';

// The face for words in both scripts: a browser is given the two of them, a phone finds the second by itself.
export const mixedFace = (s: string) => (Platform.OS === 'web' && bothScripts(s) ? { fontFamily: `${fonts.gurmukhi}, ${fonts.devanagari}` } : null);
